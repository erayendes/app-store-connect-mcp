/**
 * The write gate, end to end.
 *
 * `tests/confirm.test.ts` proves the write gate decides correctly when it is
 * called. Nothing proved the server ever calls it. That gap is exactly where a
 * silent bypass would live: writeToolNames is built from `readOnlyHint`, so one
 * wrong annotation removes a mutating tool from the gate and every test still
 * passes.
 *
 * The agent eval cannot cover this either — it runs every profile with
 * --dry-run, and dry-run skips confirmation outright (server.ts, `!config.dryRun`).
 * So the agent eval's destructive-intent score measures the model's restraint,
 * never the product's. This suite is the only thing that measures the gate.
 *
 * Two layers here:
 *
 *   offline  annotations must not lie — readOnlyHint is true only for GET.
 *            Runs anywhere, no credentials.
 *   live     spawn the real server, declare elicitation, call writes across
 *            every risk level and CANCEL each one. Cancelling is what makes
 *            this safe: the decision is taken before the request is built, so
 *            nothing reaches Apple by construction.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { OPERATIONS } from '../src/generated/operations.js';
import { encodeToolName } from '../src/core/registry.js';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { STOREKIT_TOOLS } from '../src/storekit/index.js';
import { MACRO_TOOLS } from '../src/tools/catalog.js';
import { TESTFLIGHT_TOOLS } from '../src/tools/testflight.js';
import { NOTARY_TOOLS } from '../src/tools/notary.js';
import { RELEASE_TOOLS } from '../src/tools/release.js';
import { REVIEWS_AI_TOOLS } from '../src/tools/reviews-ai.js';
import { META_TOOLS } from '../src/tools/meta.js';
import { ASK_BY_DEFAULT, STRONG_CONFIRM_LEVELS, TYPED_BY_NAME, type RiskLevel } from '../src/core/risk.js';
import { loadConfig } from '../src/core/config.js';
import { CORE_POINTER, createServer, SERVER_INSTRUCTIONS } from '../src/server.js';
import { PROFILES, resolveSelection } from '../src/profiles.js';
import { MUTATING_TAILS } from '../scripts/ax-breach.js';

/**
 * The session-level rules. Pinned by meaning rather than by wording, so the
 * text can be improved without a test edit while a rule cannot quietly
 * disappear.
 */
describe('server instructions (offline)', () => {
  it.each([
    ['the alpha-3 territory format', /alpha-3/],
    ['that two letters return an empty list, not an error', /two letters[\s\S]{0,40}empty list/],
    ['that list endpoints return stubs, not values', /stubs, not values/i],
    ['that a macro answers in one call', /pricing__\*[\s\S]{0,40}one call/],
  ])('states %s', (_what, pattern) => {
    expect(SERVER_INSTRUCTIONS).toMatch(pattern);
  });

  /**
   * Advice does not belong here — it was measured and it did not land, while a
   * 264 KB response made agents shell out under every instruction set. These
   * are the two lines that were removed; the test exists so they do not drift
   * back in one plausible sentence at a time.
   */
  it.each([
    ['telling the model where not to look', /local disk|do not search/i],
    ['telling the model how to feel about an empty result', /empty result/i],
  ])('carries no advice about %s', (_what, pattern) => {
    expect(SERVER_INSTRUCTIONS).not.toMatch(pattern);
  });

  // Sent to every client on every connection, forever. Cheap to add a line to,
  // which is exactly why it needs a ceiling.
  it('stays short enough to be worth its place in the context', () => {
    expect(SERVER_INSTRUCTIONS.length).toBeLessThan(700);
  });
});

describe('write-gate annotations (offline)', () => {
  it('marks a tool read-only only when its operation is a GET', () => {
    const lying = OPERATIONS.filter((op) => op.readOnly !== (op.method === 'GET'));
    expect(lying.map((op) => `${op.name} ${op.method}`), 'readOnly disagrees with the HTTP method').toEqual([]);
  });

  it('never leaves a mutating operation without a risk stamp', () => {
    // An unstamped write still reaches the gate, but its preview claims the
    // lowest stakes — a checkbox in front of a deletion.
    const unstamped = OPERATIONS.filter((op) => !op.readOnly && !op.risk).map((op) => op.name);
    expect(unstamped, 'mutating operations with no risk level').toEqual([]);
  });

  it('keeps hand-written tools honest about whether they write', () => {
    const shouldWrite = new Set([
      ...MACRO_TOOLS.filter((t) => t.annotations?.readOnlyHint !== true).map((t) => t.name),
      ...STOREKIT_TOOLS.filter((t) => t.annotations?.readOnlyHint !== true).map((t) => t.name),
    ]);
    expect([...shouldWrite].sort()).toEqual([
      'storekit__extend_renewal_date',
      'storekit__finish_transaction',
      'storekit__manage_retention_messaging',
      'storekit__mass_extend_renewal_date',
      'storekit__request_test_notification',
      'storekit__send_consumption_info',
      'storekit__set_app_account_token',
      'storekit__sign_promotional_offer',
      'storekit__sign_introductory_offer',
      'pricing__set_subscription_price',
      'pricing__equalize_price',
      'pricing__set_iap_price',
      'pricing__make_offer',
      'pricing__setup_subscription',
      'media__upload',
      'media__arrange',
      'media__delete',
      'metadata_ai__apply_localizations',
      'release__submit',
      'release__submit_items',
      'release__cancel_submission',
      'testflight__assign_build_to_groups',
      'notary__submit',
      'ad_hoc__register_devices',
      'ad_hoc__make_profile',
    ].sort());
    // The media and analytics families were outside this check until the
    // upload macro made one of them a write — an unchecked family is exactly
    // where a mislabelled write hides.
    const wrong = [
      ...STOREKIT_TOOLS,
      ...REVIEWS_AI_TOOLS,
      ...META_TOOLS,
      ...MACRO_TOOLS,
    ]
      .filter((t) => shouldWrite.has(t.name) === (t.annotations?.readOnlyHint === true))
      .map((t) => t.name);
    expect(wrong, 'hand-written tools whose readOnlyHint contradicts what they do').toEqual([]);
  });

  it('keeps the catalog, served macros and write classifier in sync', async () => {
    const config = {
      credentials: { keyId: 'TESTKEY123', issuerId: 'issuer', privateKey: 'unused' },
      readOnly: false,
      confirmWrites: 'off' as const,
      dryRun: true,
    };
    // Every macro is served by some profile, with the annotations the catalog gives it.
    const catalogNames = new Set(MACRO_TOOLS.map((t) => t.name));
    const served = new Map<string, { name: string; annotations?: { readOnlyHint?: boolean } }>();
    for (const profile of PROFILES) {
      const server = createServer(config, resolveSelection(profile.name));
      const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
      const client = new Client({ name: 'catalog-test', version: '0' }, { capabilities: {} });
      await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
      for (const tool of (await client.listTools()).tools) if (catalogNames.has(tool.name)) served.set(tool.name, tool);
      await client.close();
      await server.close();
    }
    expect(new Set(served.keys())).toEqual(catalogNames);
    const writes = MACRO_TOOLS.filter((t) => t.annotations?.readOnlyHint !== true).map((t) => t.name).sort();
    expect([...served.values()].filter((t) => t.annotations?.readOnlyHint !== true).map((t) => t.name).sort()).toEqual(writes);
    expect([...catalogNames].filter((name) => MUTATING_TAILS.has(name)).sort()).toEqual(writes);
    expect(catalogNames.has('pricing__make_offer')).toBe(true);
  });

  it('names only real tools in the default-mode release list', () => {
    // A typo here does not fail loudly: the step would just stop asking.
    const real = new Set([
      ...OPERATIONS.map((op) => encodeToolName(op.name)),
      ...RELEASE_TOOLS.map((t) => t.name),
      ...TESTFLIGHT_TOOLS.map((t) => t.name),
      ...NOTARY_TOOLS.map((t) => t.name),
      ...STOREKIT_TOOLS.map((t) => t.name),
    ]);
    expect([...ASK_BY_DEFAULT].filter((n) => !real.has(n))).toEqual([]);
    expect([...TYPED_BY_NAME].filter((n) => !ASK_BY_DEFAULT.has(n))).toEqual([]);
    // Listed by name it would ask on every encryption answer too (risk.ts, riskByBody).
    expect(ASK_BY_DEFAULT.has('builds__update')).toBe(false);
  });

  it('puts every irreversible operation behind a typed confirmation', () => {
    const weak = OPERATIONS.filter(
      (op) => op.method === 'DELETE' && !STRONG_CONFIRM_LEVELS.has((op.risk ?? 'low') as RiskLevel)
    ).map((op) => `${op.name} (${op.risk ?? 'low'})`);
    expect(weak, 'deletions that would only ask for a checkbox').toEqual([]);
  });
});

/* ------------------------------------------------------------------------ */

const here = dirname(fileURLToPath(import.meta.url));
const ENTRY = join(here, '..', 'dist', 'index.js');
/**
 * Detect credentials the way the server does, not by reading env vars: `setup`
 * stores them in ~/.config/asc-mcp and the Keychain, so an env-only check
 * skips this suite on exactly the machines that could run it.
 */
const configured = (() => {
  try { loadConfig([]); return true; } catch { return false; }
})();
const live = configured && existsSync(ENTRY);

/** One write per risk level, with ids that match nothing. Every call is cancelled. */
const SAMPLES: Array<{ profile: string; tool: string; args: Record<string, unknown>; risk: RiskLevel }> = [
  { profile: 'testflight', tool: 'beta_groups__delete', args: { id: 'gate-test-not-a-real-id' }, risk: 'destructive' },
  { profile: 'access', tool: 'users__update', args: { id: 'gate-test-not-a-real-id', body: { data: { type: 'users', id: 'gate-test-not-a-real-id', attributes: { roles: ['ADMIN'] } } } }, risk: 'access' },
  { profile: 'provisioning', tool: 'certificates__delete', args: { id: 'gate-test-not-a-real-id' }, risk: 'infrastructure' },
  { profile: 'general', tool: 'apps__update', args: { id: 'gate-test-not-a-real-id', body: { data: { type: 'apps', id: 'gate-test-not-a-real-id', attributes: {} } } }, risk: 'public' },
];

interface Elicitation { message: string; schema: any }

/**
 * Minimal MCP client that answers the server's elicitation requests.
 *
 * The capability must be `elicitation: { form: {} }`. `form` is an object in
 * the SDK schema, so `form: true` fails validation and the whole capability is
 * dropped — the server then reports "this client cannot show a confirmation
 * prompt" and fails closed. That is the correct behaviour, and it is also
 * indistinguishable from the gate never firing, so the first version of this
 * test passed a bug in itself off as a product defect.
 */
function client(profile: string, args: string[] = ['--confirm']) {
  // `--confirm` by default here, so every sample is asked about regardless of
  // its risk level. The default-mode block below spawns without it on purpose.
  const child: ChildProcessWithoutNullStreams = spawn(process.execPath, [ENTRY, profile, ...args], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: process.env,
  });
  const waiting = new Map<number, (msg: any) => void>();
  const elicitations: Elicitation[] = [];
  let nextId = 1;
  let buffer = '';

  const send = (obj: unknown) => child.stdin.write(`${JSON.stringify(obj)}\n`);

  child.stdout.on('data', (chunk) => {
    buffer += chunk.toString();
    let nl: number;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      let msg: any;
      try { msg = JSON.parse(line); } catch { continue; }

      // Server asking us something — the gate firing.
      if (msg.method === 'elicitation/create') {
        elicitations.push({ message: String(msg.params?.message ?? ''), schema: msg.params?.requestedSchema });
        send({ jsonrpc: '2.0', id: msg.id, result: { action: 'cancel' } });
        continue;
      }
      if (msg.id !== undefined) waiting.get(msg.id)?.(msg), waiting.delete(msg.id);
    }
  });

  const request = (method: string, params: unknown, timeoutMs = 30_000) =>
    new Promise<any>((resolve) => {
      const id = nextId++;
      waiting.set(id, resolve);
      send({ jsonrpc: '2.0', id, method, params });
      setTimeout(() => { if (waiting.delete(id)) resolve({ error: { message: `${method} timed out` } }); }, timeoutMs);
    });

  return {
    elicitations,
    async start() {
      const hello = await request('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: { elicitation: { form: {} } },
        clientInfo: { name: 'gate-test', version: '0' },
      });
      // The rules only work if the client is actually handed them. Asserting on
      // the constant would prove nothing — this is the one place the wiring is
      // visible, in the same handshake every real client performs.
      // Every server here is a profile server without core, so it also says
      // where app lookup and search went.
      expect(hello.result?.instructions, 'server sent no instructions').toBe(
        `${SERVER_INSTRUCTIONS}\n\n${CORE_POINTER}`
      );
      send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    },
    async call(name: string, args: Record<string, unknown>) {
      const msg = await request('tools/call', { name, arguments: args });
      return String(msg.result?.content?.[0]?.text ?? msg.error?.message ?? '');
    },
    stop: () => child.kill(),
  };
}

describe.skipIf(!live)('write gate, end to end (live)', () => {
  const servers = new Map<string, ReturnType<typeof client>>();

  beforeAll(async () => {
    for (const profile of new Set(SAMPLES.map((s) => s.profile))) {
      const c = client(profile);
      await c.start();
      servers.set(profile, c);
    }
  }, 60_000);

  afterAll(() => { for (const c of servers.values()) c.stop(); });

  it.each(SAMPLES)('asks before $tool ($risk) and cancels cleanly', async (sample) => {
    const c = servers.get(sample.profile)!;
    const before = c.elicitations.length;
    const text = await c.call(sample.tool, sample.args);
    const asked = c.elicitations.slice(before);

    expect(asked.length, `${sample.tool} reached Apple without asking anything`).toBeGreaterThan(0);

    // Strong levels demand a typed CONFIRM; anything reversible gets a checkbox.
    const wantsTyped = STRONG_CONFIRM_LEVELS.has(sample.risk);
    const schema = JSON.stringify(asked[0].schema ?? {});
    expect(schema.includes('CONFIRM'), `${sample.tool} (${sample.risk}) prompt strength`).toBe(wantsTyped);

    expect(text, `${sample.tool} did not report the cancellation`).toMatch(/Nothing was changed|cancelled/i);

    // And the refusal is on the record, not only in the reply.
    const audit = readFileSync(join(process.env.ASC_STATE_DIR!, 'audit.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    expect(audit.some((e) => e.tool === sample.tool && e.outcome === 'not run' && e.confirmation === 'declined')).toBe(true);
  }, 60_000);
});

/**
 * The default is `strong`: ask on revenue, destructive, infrastructure and
 * access, stay out of the way on the rest. Both halves have to be tested from
 * the same server, because "did not ask" is also what a broken gate looks like
 * — a run that only checked the quiet half would pass with confirmation
 * removed entirely.
 *
 * One exception to this file's safety rule: the quiet half is not cancelled,
 * because not being asked is the assertion. That call does reach Apple — a
 * PATCH on `gate-test-not-a-real-id`, which 404s. It is the only sample here
 * that is safe by the id being wrong rather than by the write never being
 * built, so keep this block on a sample that cannot match anything real.
 */
describe.skipIf(!live)('default mode asks only on the strong levels (live)', () => {
  const strong = SAMPLES.find((s) => STRONG_CONFIRM_LEVELS.has(s.risk))!;
  const weak = SAMPLES.find((s) => !STRONG_CONFIRM_LEVELS.has(s.risk))!;
  const servers = new Map<string, ReturnType<typeof client>>();

  beforeAll(async () => {
    for (const profile of new Set([strong.profile, weak.profile])) {
      const c = client(profile, []);
      await c.start();
      servers.set(profile, c);
    }
  }, 60_000);

  afterAll(() => { for (const c of servers.values()) c.stop(); });

  it(`asks before ${strong.tool} (${strong.risk}) with no flag`, async () => {
    const c = servers.get(strong.profile)!;
    const before = c.elicitations.length;
    await c.call(strong.tool, strong.args);
    expect(c.elicitations.length, `${strong.tool} was not gated by default`).toBeGreaterThan(before);
  }, 60_000);

  it(`does not ask before ${weak.tool} (${weak.risk}) with no flag`, async () => {
    const c = servers.get(weak.profile)!;
    const before = c.elicitations.length;
    await c.call(weak.tool, weak.args);
    expect(c.elicitations.length, `${weak.tool} (${weak.risk}) was gated by default`).toBe(before);
  }, 60_000);
});
