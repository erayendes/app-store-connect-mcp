/**
 * Usage statistics: what makes them stay silent, what the one request looks
 * like, and that the setup page's one-time token never reaches Google.
 * Nothing here touches the network: fetch is a stand-in, and every instance
 * writes its state into a directory of its own.
 */
import { describe, it, expect } from 'vitest';
import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { createTelemetry, optedOut, SEND_TIMEOUT_MS, type TelemetryOptions } from '../src/telemetry.js';
import { errorTypeOf, durationBucket, mcpClientLabel, clientVersionBucket } from '../src/server.js';
import { AscApiError } from '../src/core/errors.js';
import { pageCsp } from '../src/setup-web.js';
import { setupPage } from '../src/setup-page.js';

interface Sent { url: string; body: any }

/** A telemetry instance on a user's machine: no CI, no checkout, a fetch that records. */
function fixture(extra: Partial<TelemetryOptions> = {}) {
  const sent: Sent[] = [];
  const lines: string[] = [];
  const dir = extra.dir ?? mkdtempSync(join(tmpdir(), 'heimdall-telemetry-'));
  const telemetry = createTelemetry({
    env: {},
    dir,
    checkout: false,
    version: '3.6.1',
    releaseChannel: 'stable',
    installChannel: 'latest',
    stderr: (line) => lines.push(line),
    fetch: (async (url: string, init: { body: string }) => {
      sent.push({ url, body: JSON.parse(init.body) });
      return { json: async () => ({ validationMessages: [] }) };
    }) as unknown as typeof fetch,
    ...extra,
  });
  return { telemetry, sent, lines, dir };
}

describe('telemetry: when it stays silent', () => {
  const cases: [string, Partial<TelemetryOptions>][] = [
    ['HEIMDALL_TELEMETRY=0', { env: { HEIMDALL_TELEMETRY: '0' } }],
    ['DO_NOT_TRACK=1', { env: { DO_NOT_TRACK: '1' } }],
    ['CI is set', { env: { CI: 'true' } }],
    ['it runs under vitest', { env: { VITEST: 'true' } }],
    ['it runs from a git checkout', { checkout: true }],
  ];
  for (const [name, extra] of cases) {
    it(`sends nothing, writes nothing and says nothing when ${name}`, async () => {
      const { telemetry, sent, lines, dir } = fixture(extra);
      telemetry.track('tool_called', { tool: 'x', ok: true });
      await telemetry.flush();
      expect(sent).toEqual([]);
      expect(lines).toEqual([]);
      expect(existsSync(join(dir, 'telemetry.json'))).toBe(false);
      expect(telemetry.pageConfig()).toBeUndefined();
      expect(telemetry.enabled()).toBe(false);
    });
  }

  it('lets the user switch it off even in debug mode', async () => {
    const { telemetry, sent } = fixture({ env: { HEIMDALL_TELEMETRY: '0', HEIMDALL_TELEMETRY_DEBUG: '1' } });
    telemetry.track('tool_called', {});
    await telemetry.flush();
    expect(sent).toEqual([]);
    expect(optedOut({ DO_NOT_TRACK: '1' })).toBe(true);
    expect(optedOut({})).toBe(false);
  });

  it('is on by default on a user machine', async () => {
    const { telemetry, sent } = fixture();
    telemetry.track('server_started', { profile: 'general' });
    await telemetry.flush();
    expect(sent).toHaveLength(1);
  });

  it('this very run is off, through the real switches', () => {
    // The module-level instance every other test file imports: vitest sets VITEST.
    expect(createTelemetry({ checkout: false }).enabled()).toBe(false);
  });
});

describe('telemetry: the request', () => {
  it('posts one event in the Measurement Protocol shape', async () => {
    const { telemetry, sent } = fixture();
    telemetry.setUserProperties({ profile: 'general', write_mode: 'read_only', has_vendor_number: false });
    telemetry.track('tool_called', { tool: 'asc__status', profile: 'general', ok: true, duration_bucket: '<1s' });
    await telemetry.flush();

    const { url, body } = sent[0];
    expect(url).toMatch(/^https:\/\/www\.google-analytics\.com\/mp\/collect\?measurement_id=G-5BZ63T5PDY&api_secret=EwGKFcuKTiWqyq7zo_co_g$/);
    expect(body.client_id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(body.events).toHaveLength(1);
    const [event] = body.events;
    expect(event.name).toBe('tool_called');
    expect(event.params).toMatchObject({
      tool: 'asc__status', profile: 'general', ok: 'true', duration_bucket: '<1s',
      engagement_time_msec: 1, app_version: '3.6.1', release_channel: 'stable', platform: process.platform,
    });
    expect(event.params.session_id).toMatch(/^\d+$/);
    expect(event.params.os_major).toMatch(/^\d+$/);
    expect(body.user_properties).toMatchObject({
      profile: { value: 'general' }, write_mode: { value: 'read_only' }, has_vendor_number: { value: 'false' },
      install_channel: { value: 'latest' }, os: { value: process.platform }, node_major: { value: process.versions.node.split('.')[0] },
    });
  });

  it('keeps one session per process and one client_id per install', async () => {
    const first = fixture();
    first.telemetry.track('a_event');
    first.telemetry.track('b_event');
    await first.telemetry.flush();
    expect(first.sent[0].body.events[0].params.session_id).toBe(first.sent[1].body.events[0].params.session_id);
    expect(first.sent[0].body.client_id).toBe(first.sent[1].body.client_id);

    const again = fixture({ dir: first.dir });
    again.telemetry.track('c_event');
    await again.telemetry.flush();
    expect(again.sent[0].body.client_id).toBe(first.sent[0].body.client_id);
    expect(JSON.parse(readFileSync(join(first.dir, 'telemetry.json'), 'utf8')).clientId).toBe(first.sent[0].body.client_id);
  });

  it('holds to GA4 limits: 25 parameters, 100 characters, snake_case names', async () => {
    const { telemetry, sent } = fixture();
    const many = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`p_${i}`, 'v']));
    telemetry.track('many_params', many);
    telemetry.track('odd_params', { 'bad.name': 'x', BadName: 'x', long_value: 'x'.repeat(300), nothing: undefined, nan: NaN, count: 3 });
    telemetry.track('bad.event');
    telemetry.track('x'.repeat(41));
    telemetry.setUserProperties({ mcp_client: 'x'.repeat(80) });
    telemetry.track('one_more');
    await telemetry.flush();

    expect(sent.map((s) => s.body.events[0].name)).toEqual(['many_params', 'odd_params', 'one_more']);
    // The common parameters (session, version, …) always go out; the caller gets the rest of the 25.
    expect(Object.keys(sent[0].body.events[0].params)).toHaveLength(25);
    expect(sent[0].body.events[0].params.app_version).toBe('3.6.1');
    const odd = sent[1].body.events[0].params;
    expect(odd).not.toHaveProperty('bad.name');
    expect(odd).not.toHaveProperty('BadName');
    expect(odd).not.toHaveProperty('nothing');
    expect(odd).not.toHaveProperty('nan');
    expect(odd.long_value).toHaveLength(100);
    expect(odd.count).toBe(3);
    expect(sent[2].body.user_properties.mcp_client.value).toHaveLength(36);
  });

  it('never lets a caller overwrite the version or the channel', async () => {
    const { telemetry, sent } = fixture();
    telemetry.track('x_event', { app_version: 'evil', release_channel: 'evil', session_id: 'evil' });
    await telemetry.flush();
    const p = sent[0].body.events[0].params;
    expect(p.app_version).toBe('3.6.1');
    expect(p.release_channel).toBe('stable');
    expect(p.session_id).not.toBe('evil');
  });

  it('never throws and does not wait, even when fetch fails or hangs', async () => {
    const failing = fixture({ fetch: (() => { throw new Error('boom'); }) as unknown as typeof fetch });
    expect(() => failing.telemetry.track('x_event')).not.toThrow();
    await expect(failing.telemetry.flush()).resolves.toBeUndefined();

    const hanging = fixture({ fetch: (() => new Promise(() => {})) as unknown as typeof fetch });
    const t0 = Date.now();
    hanging.telemetry.track('x_event');
    expect(Date.now() - t0).toBeLessThan(100);
    await hanging.telemetry.flush(60);
    expect(Date.now() - t0).toBeLessThan(SEND_TIMEOUT_MS);
  });

  it('gives Google at most 1.5 seconds', async () => {
    let signal: AbortSignal | undefined;
    const { telemetry } = fixture({ fetch: (async (_url: string, init: { signal: AbortSignal }) => { signal = init.signal; return { json: async () => ({}) }; }) as unknown as typeof fetch });
    telemetry.track('x_event');
    await telemetry.flush();
    expect(signal).toBeDefined();
    expect(SEND_TIMEOUT_MS).toBe(1500);
  });
});

describe('telemetry: debug mode', () => {
  it('posts to the debug endpoint and prints what Google says', async () => {
    const lines: string[] = [];
    const urls: string[] = [];
    const { telemetry } = fixture({
      env: { HEIMDALL_TELEMETRY_DEBUG: '1' },
      checkout: true,
      stderr: (line) => lines.push(line),
      fetch: (async (url: string) => {
        urls.push(url);
        return { json: async () => ({ validationMessages: [{ fieldPath: 'events[0].name', description: 'Event name is reserved.' }] }) };
      }) as unknown as typeof fetch,
    });
    telemetry.track('x_event');
    await telemetry.flush();
    expect(urls[0]).toContain('https://www.google-analytics.com/debug/mp/collect?');
    expect(lines.some((l) => l.includes('events[0].name') && l.includes('Event name is reserved.'))).toBe(true);
  });
});

describe('telemetry: the first-run notice', () => {
  it('prints once on stderr, then never again for this install', async () => {
    const first = fixture();
    first.telemetry.track('a_event');
    first.telemetry.track('b_event');
    await first.telemetry.flush();
    expect(first.lines).toHaveLength(1);
    expect(first.lines[0]).toContain('anonymous');
    expect(first.lines[0]).toContain('HEIMDALL_TELEMETRY=0');

    const next = fixture({ dir: first.dir });
    next.telemetry.track('c_event');
    await next.telemetry.flush();
    expect(next.lines).toEqual([]);
  });

  it('goes to stderr, never stdout, which carries the MCP protocol', async () => {
    const out: string[] = [];
    const err: string[] = [];
    const realOut = process.stdout.write.bind(process.stdout);
    const realErr = process.stderr.write.bind(process.stderr);
    process.stdout.write = ((chunk: string) => { out.push(String(chunk)); return true; }) as typeof process.stdout.write;
    process.stderr.write = ((chunk: string) => { err.push(String(chunk)); return true; }) as typeof process.stderr.write;
    try {
      // No stderr override: the default writer.
      const { telemetry } = fixture({ stderr: undefined });
      telemetry.track('a_event');
      await telemetry.flush();
    } finally {
      process.stdout.write = realOut;
      process.stderr.write = realErr;
    }
    expect(out.join('')).not.toContain('anonymous');
    expect(err.join('')).toContain('anonymous');
  });
});

describe('telemetry: what the server reports', () => {
  it('maps Apple status to an error type', () => {
    const err = (status: number, errors: AscApiError['errors'] = []) => new AscApiError('x', status, errors);
    expect(errorTypeOf(err(401))).toBe('auth');
    expect(errorTypeOf(err(403))).toBe('forbidden');
    expect(errorTypeOf(err(403, [{ code: 'FORBIDDEN.REQUIRED_AGREEMENTS_MISSING_OR_EXPIRED' }]))).toBe('agreement');
    expect(errorTypeOf(err(409))).toBe('conflict');
    expect(errorTypeOf(err(429))).toBe('rate_limit');
    expect(errorTypeOf(err(404))).toBe('other');
    expect(errorTypeOf(err(500))).toBe('other');
    expect(errorTypeOf(err(0))).toBe('other');
    expect(errorTypeOf(new Error('Unknown tool'))).toBe('other');
    expect(errorTypeOf('nope')).toBe('other');
  });

  it('buckets durations', () => {
    expect(durationBucket(0)).toBe('<1s');
    expect(durationBucket(999)).toBe('<1s');
    expect(durationBucket(1000)).toBe('1-3s');
    expect(durationBucket(2999)).toBe('1-3s');
    expect(durationBucket(3000)).toBe('3-10s');
    expect(durationBucket(10_000)).toBe('10-30s');
    expect(durationBucket(30_000)).toBe('>30s');
  });

  it('reduces the client to a fixed set and a major.minor', () => {
    expect(mcpClientLabel('claude-code')).toBe('claude_code');
    expect(mcpClientLabel('Claude Desktop')).toBe('claude_desktop');
    expect(mcpClientLabel('codex-mcp-client')).toBe('codex');
    expect(mcpClientLabel('Cursor')).toBe('cursor');
    expect(mcpClientLabel('my private tool name')).toBe('other');
    expect(mcpClientLabel(undefined)).toBe('other');
    expect(clientVersionBucket('1.4.2-beta.1')).toBe('1.4');
    expect(clientVersionBucket('v2.0')).toBe('2.0');
    expect(clientVersionBucket('build 7 of someone')).toBe('unknown');
    expect(clientVersionBucket(undefined)).toBe('unknown');
  });
});

describe('telemetry: the setup page', () => {
  const ga = { id: 'G-TEST000000', clientId: '11111111-2222-3333-4444-555555555555', appVersion: '3.6.1', releaseChannel: 'stable', debug: false };
  const TOKEN = 'tok_SECRET_ONE_TIME_abc123';

  /** Runs the page's script up to the end of the analytics block, the way a browser would, with the token in the address. */
  function runPage(html: string) {
    const start = html.indexOf('<script>') + '<script>'.length;
    const end = html.indexOf('// telemetry:end') + '// telemetry:end'.length;
    const script = `${html.slice(start, end)}\n})();`;
    let replaced = false;
    const events: { afterReplace: boolean; json: string }[] = [];
    const sandbox: Record<string, unknown> = {
      location: { search: `?t=${TOKEN}`, href: `http://127.0.0.1:5555/?t=${TOKEN}`, origin: 'http://127.0.0.1:5555', pathname: '/' },
      history: { replaceState: () => { replaced = true; } },
      document: {
        title: 'Heimdall setup',
        head: { appendChild: (el: { src?: string }) => events.push({ afterReplace: replaced, json: JSON.stringify(el.src ?? '') }) },
        createElement: () => ({}),
      },
      dataLayer: { push: (args: ArrayLike<unknown>) => events.push({ afterReplace: replaced, json: JSON.stringify(Array.from(args)) }) },
      URLSearchParams, encodeURIComponent, Date, JSON,
    };
    sandbox.window = sandbox;
    runInNewContext(script, sandbox);
    return { events };
  }

  it('has no analytics at all when telemetry is off', () => {
    const html = setupPage();
    expect(html).not.toMatch(/gtag|googletagmanager|google-analytics|dataLayer/);
    expect(pageCsp(false)).not.toMatch(/google/);
  });

  it('starts gtag only after the token is out of the address bar, and never hands it to Google', () => {
    const html = setupPage(ga);
    expect(html).toContain('G-TEST000000');
    expect(html).toContain(ga.clientId);
    expect(html).not.toContain(TOKEN);
    // In the source: the removal comes first, then analytics.
    expect(html.indexOf("history.replaceState(null, '', '/')")).toBeGreaterThan(-1);
    expect(html.indexOf("history.replaceState(null, '', '/')")).toBeLessThan(html.indexOf("gtag('config'"));
    expect(html.indexOf("history.replaceState(null, '', '/')")).toBeLessThan(html.indexOf('googletagmanager.com/gtag/js'));

    // At run time: the token is in the address when the script starts, and in no analytics call.
    const { events } = runPage(html);
    expect(events.length).toBeGreaterThanOrEqual(3);
    for (const e of events) {
      expect(e.afterReplace).toBe(true);
      expect(e.json).not.toContain(TOKEN);
      expect(e.json).not.toContain('?t=');
    }
    const config = events.find((e) => e.json.includes('"config"'))!;
    const settings = JSON.parse(config.json)[2];
    expect(settings).toMatchObject({
      client_id: ga.clientId, send_page_view: false, page_location: 'http://127.0.0.1:5555/', page_title: 'Heimdall setup',
      app_version: '3.6.1', release_channel: 'stable',
    });
    expect(events.some((e) => e.json.includes('https://www.googletagmanager.com/gtag/js?id=G-TEST000000'))).toBe(true);
  });

  it('sends the setup events through gtag, with no token in them', () => {
    const html = setupPage(ga);
    for (const name of ['setup_step_viewed', 'key_verified', 'setup_completed', 'setup_abandoned']) {
      expect(html).toContain(`track('${name}'`);
    }
    // No analytics call reads the token or the address.
    const calls = html.match(/track\([^;]*;/g) ?? [];
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call).not.toMatch(/token|location|search/);
  });

  it('allows Google in the content policy only when analytics is on', () => {
    const on = pageCsp(true);
    expect(on).toContain('script-src \'unsafe-inline\' https://www.googletagmanager.com');
    expect(on).toContain('https://*.google-analytics.com');
    expect(on).toContain("default-src 'none'");
    expect(pageCsp(false)).toBe("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  });
});
