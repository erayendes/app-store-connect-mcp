/**
 * setup --web: the doors a page on 127.0.0.1 must keep shut, and the dry-run
 * walk through. Dry run never contacts Apple and writes nothing, so this runs
 * anywhere; ASC_CONFIG_DIR points at an empty directory so no saved key on the
 * test machine changes what the page offers.
 */
import { describe, it, expect, beforeEach, afterEach, afterAll } from 'vitest';
import { request } from 'node:http';
import { createServer } from 'node:net';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { runInNewContext, Script } from 'node:vm';
// Listing the AI apps on this machine asks some of them over their CLI, which
// takes seconds; the tests that read the state allow for it.
import type { WebSetupHandle } from '../src/setup-web.js';

const priorHome = process.env.HOME;
const priorProfile = process.env.USERPROFILE;
const priorPath = process.env.PATH;
const isolatedHome = mkdtempSync(join(tmpdir(), 'asc-web-home-'));
process.env.HOME = isolatedHome;
// os.homedir() reads USERPROFILE on Windows, not HOME.
process.env.USERPROFILE = isolatedHome;
process.env.PATH = '/nonexistent';
// No Mogut key from this machine's Keychain may show up on the page.
process.env.MOGUT_NO_KEYCHAIN = '1';
const { startWebSetup, planForPage, planProjectSelection } = await import('../src/setup-web.js');
const { CLIENTS, PACKAGE, readRegistrations } = await import('../src/clients.js');
const { buildRows, planChanges } = await import('../src/setup.js');
const { SETUP_PAGE } = await import('../src/setup-page.js');
const canListen = await new Promise<boolean>((resolve) => {
  const server = createServer();
  server.once('error', () => resolve(false));
  server.listen(0, '127.0.0.1', () => server.close(() => resolve(true)));
});

afterAll(() => {
  process.env.HOME = priorHome;
  if (priorProfile === undefined) delete process.env.USERPROFILE;
  else process.env.USERPROFILE = priorProfile;
  process.env.PATH = priorPath;
  rmSync(isolatedHome, { recursive: true, force: true });
});

let setup: WebSetupHandle;
let base: string;
let token: string;

beforeEach(async () => {
  if (!canListen) return;
  process.env.ASC_CONFIG_DIR = mkdtempSync(join(tmpdir(), 'asc-web-'));
  setup = await startWebSetup({ dryRun: true, open: false });
  const url = new URL(setup.url);
  base = url.origin;
  token = url.searchParams.get('t')!;
});

afterEach(() => {
  setup?.close();
  delete process.env.ASC_CONFIG_DIR;
});

const post = (name: string, body: unknown = {}, headers: Record<string, string> = { 'x-setup-token': token }) =>
  fetch(`${base}/api/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

/** fetch will not send a forged Host header, so this one goes through node:http. */
const withHost = (host: string) =>
  new Promise<number>((resolve, reject) => {
    const u = new URL(base);
    const req = request({ host: u.hostname, port: u.port, path: '/api/state', method: 'POST', headers: { host, 'x-setup-token': token } }, (res) => {
      res.resume();
      resolve(res.statusCode ?? 0);
    });
    req.on('error', reject);
    req.end('{}');
  });

describe.skipIf(!canListen)('setup --web, the doors', () => {
  it('listens on 127.0.0.1 only', () => {
    expect(new URL(setup.url).hostname).toBe('127.0.0.1');
  });

  it('serves a page with no analytics and a shut content policy when telemetry is off', async () => {
    // Off here twice over: a dry run, and vitest itself.
    const res = await fetch(`${base}/?t=${token}`);
    const html = await res.text();
    expect(html).not.toMatch(/gtag|googletagmanager|google-analytics|dataLayer/);
    expect(html).not.toContain(token);
    expect(res.headers.get('content-security-policy')).not.toMatch(/google/);
  });

  it('serves the page only with the token from the terminal', async () => {
    expect((await fetch(`${base}/`)).status).toBe(403);
    expect((await fetch(`${base}/?t=wrong`)).status).toBe(403);
    const page = await fetch(setup.url);
    expect(page.status).toBe(200);
    expect(page.headers.get('referrer-policy')).toBe('no-referrer');
    expect(await page.text()).toContain('Heimdall setup');
  });

  it('answers the API only with the token in a header', async () => {
    expect((await post('state', {}, {})).status).toBe(403);
    expect((await post('state', {}, { 'x-setup-token': 'nope' })).status).toBe(403);
    expect((await post('state')).status).toBe(200);
    // Page events come here instead of to an outside script, under the same token.
    expect((await post('track', { track: ['setup_step_viewed', { step: 's1' }] }, {})).status).toBe(403);
    expect((await post('track', { track: ['setup_step_viewed', { step: 's1' }] })).status).toBe(200);
  }, 30_000);

  it('refuses a request addressed to another host name (DNS rebinding)', async () => {
    expect(await withHost('evil.example:80')).toBe(403);
  });

  it('refuses a cross-site request even if it somehow carried the token', async () => {
    expect((await post('state', {}, { 'x-setup-token': token, origin: 'https://evil.example' })).status).toBe(403);
  });

  it('will not apply new credentials that were never checked', async () => {
    expect((await post('apply', { clients: [], picked: [] })).status).toBe(409);
  });
});

describe.skipIf(!canListen)('setup --web, a dry run', () => {
  it('checks the key, plans and finishes without writing anything', async () => {
    const state = await (await post('state')).json();
    expect(state.dryRun).toBe(true);
    expect(state.existing).toBeNull();
    expect(state.rows.length).toBeGreaterThan(0);
    expect(state.writeModes.map((m: any) => m.mode)).toEqual(['strong', 'all', 'readOnly']);
    expect(state.rows.find((r: any) => r.name === 'marketing').brand).toBe(true);
    expect(state.rows.find((r: any) => r.name === 'analytics').brand).toBe(false);

    expect((await (await post('verify', { keyId: 'x', issuerId: 'y', pem: '' })).json()).verdict).toBe('bad-key-id');
    const ok = await post('verify', {
      keyId: 'DEMO123456',
      issuerId: '57246e4f-1a2b-4c3d-9e8f-0123456789ab',
      pem: '-----BEGIN PRIVATE KEY-----\nnot-a-real-key\n-----END PRIVATE KEY-----',
    });
    expect((await ok.json()).verdict).toBe('skipped');

    expect((await post('plan', { clients: ['other'], picked: [] })).status).toBe(400);
    expect((await post('apply', { clients: ['other'], picked: [] })).status).toBe(400);

    const analytics = state.rows.find((r: any) => r.name === 'analytics').index;
    const applied = await (await post('apply', { clients: ['other'], picked: [analytics] })).json();
    expect(applied.lines[0]).toMatch(/Dry run/);
    // One block per client: its paths and servers sit on consecutive lines.
    expect(applied.lines[1]).toContain('\n');
    expect(applied.lines[1]).not.toContain('\n\n');
    expect(applied.prompts).toHaveLength(3);
    expect(applied.prompts[0]).toContain('analytics');

    await expect(setup.done).resolves.toBeUndefined();
  }, 30_000);
});

describe.skipIf(!canListen)('setup --web, Mogut already has a key', () => {
  it("offers Mogut's key by its Key ID and checks it without the page ever holding it", async () => {
    const dir = mkdtempSync(join(tmpdir(), 'asc-web-mogut-'));
    writeFileSync(join(dir, 'AuthKey.p8'), '-----BEGIN PRIVATE KEY-----\nnot-a-real-key\n-----END PRIVATE KEY-----\n');
    writeFileSync(join(dir, 'config.json'), JSON.stringify({
      ascKeyId: 'MOGUT12345', ascIssuerId: '57246e4f-1a2b-4c3d-9e8f-0123456789ab', ascPrivateKeyPath: join(dir, 'AuthKey.p8'),
    }));
    process.env.MOGUT_CONFIG = join(dir, 'config.json');
    try {
      const state = await (await post('state')).json();
      expect(state.mogut.keyId).toBe('MOGUT12345');
      expect(JSON.stringify(state)).not.toContain('PRIVATE KEY');
      const reply = await (await post('verify', { mogut: true })).json();
      expect(reply).toEqual({ verdict: 'skipped', keyId: 'MOGUT12345', issuerId: '57246e4f-1a2b-4c3d-9e8f-0123456789ab' });
    } finally {
      delete process.env.MOGUT_CONFIG;
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);
});

describe.skipIf(!canListen)('setup --web, asking an admin', () => {
  it('returns a copyable role-specific message and finishes before asking for credentials', async () => {
    const state = await (await post('state')).json();
    const analytics = state.rows.find((r: any) => r.name === 'analytics').index;
    const reply = await (await post('admin-help', { picked: [analytics] })).json();
    expect(reply.message).toContain('Sales role');
    expect(reply.message).toContain('https://appstoreconnect.apple.com/access/integrations/api');
    expect(reply.message).toContain('secure handover');
    await expect(setup.done).resolves.toBeUndefined();
    expect(() => readFileSync(join(process.env.ASC_CONFIG_DIR!, 'config.json'))).toThrow();
  }, 30_000);
});

describe('setup page script', () => {
  it('parses with the new copyable examples and admin help controls', () => {
    // Slice, not a regex: the page has exactly one inline script, and CodeQL reads a tag regex as an HTML filter.
    const start = SETUP_PAGE.indexOf('<script>') + '<script>'.length;
    const script = SETUP_PAGE.slice(start, SETUP_PAGE.indexOf('</script>', start));
    expect(() => new Script(script)).not.toThrow();
    expect(SETUP_PAGE).toContain('I don’t have an API key / I am not an Admin');
    expect(SETUP_PAGE).toContain('r.prompts');
    expect(SETUP_PAGE).toContain("call('admin-help', Object.assign(selection(),");
  });

  it('preselects no scope, so the Desktop note waits for "All projects"', () => {
    expect(SETUP_PAGE).not.toMatch(/name="scope"[^>]*checked/);
    expect(SETUP_PAGE).toContain("scope() !== 'user'");
    expect(SETUP_PAGE).toContain("'Choose where Heimdall should go.'");
  });

  it('uses a native button for #drop, labels #pem, and exposes disclosure ARIA attributes', () => {
    // Requirement 1: #drop is a native button linked to its label, without redundant keydown, and disabled on verify
    expect(SETUP_PAGE).toContain('<label class="field" for="drop">Key file (.p8)');
    expect(SETUP_PAGE).toContain('<button type="button" class="drop" id="drop">Drop the .p8 file here, or click to choose it</button>');
    expect(SETUP_PAGE).not.toContain('<div class="drop" id="drop"');
    expect(SETUP_PAGE).not.toContain('drop.onkeydown');
    expect(SETUP_PAGE).toContain("['keyId', 'issuerId', 'pem', 'file', 'drop'].forEach(function (id) { $(id).disabled = true; });");
    expect(SETUP_PAGE).toContain('drop.ondragover = function (e) { if (drop.disabled) return;');
    expect(SETUP_PAGE).toContain('if (!drop.disabled && dropOpen() && e.dataTransfer.files[0])');

    // Requirement 2: .sr-only utility and programmatic label for #pem
    expect(SETUP_PAGE).toContain('.sr-only {');
    expect(SETUP_PAGE).toContain('<label class="sr-only" for="pem">Private key (.p8) PEM contents</label>');

    // Requirement 3: [data-help] and .more-clients disclosure controls
    expect(SETUP_PAGE).toContain('data-help="how" aria-controls="how" aria-expanded="false"');
    expect(SETUP_PAGE).toContain('data-help="pem" aria-controls="pem" aria-expanded="false"');
    expect(SETUP_PAGE).toContain('data-help="vendorHelp" aria-controls="vendorHelp" aria-expanded="false"');
    expect(SETUP_PAGE).toContain("b.setAttribute('aria-expanded', String(open));");
    expect(SETUP_PAGE).toContain("howToggle.setAttribute('aria-expanded', 'true');");
    expect(SETUP_PAGE).toContain("more.id = 'moreClients';");
    expect(SETUP_PAGE).toContain("toggle.setAttribute('aria-controls', 'moreClients');");
  });

  it('uses semantic fieldsets, group roles, tablist/tabpanel pattern, and contextual copy labels', () => {
    // Requirement 4: fieldset + legend for #scopes, #projectApps/#clients, and #modes
    expect(SETUP_PAGE).toContain('<fieldset id="scopes" class="group">');
    expect(SETUP_PAGE).toContain('<legend class="sr-only">Where should Heimdall go?</legend>');
    expect(SETUP_PAGE).toContain('<legend class="ptitle">Which AI apps should get Heimdall?</legend>');
    expect(SETUP_PAGE).toContain('<div id="projectApps" class="hidden"></div>');
    expect(SETUP_PAGE).toContain('<div id="clients" class="hidden"></div>');
    expect(SETUP_PAGE).toContain('<legend class="ptitle">How careful should Heimdall be with changes?</legend>');
    expect(SETUP_PAGE).toContain('<div id="modes"></div>');

    // Requirement 5: role="group" on #platformFilters
    expect(SETUP_PAGE).toContain('<div id="platformFilters" class="platforms" role="group" aria-label="Filter by platform"></div>');

    // Requirement 6: WAI-ARIA tablist, tab, and tabpanel pattern on #tabs and #editor
    expect(SETUP_PAGE).toContain('<div id="tabs" class="tabs hidden" role="tablist" aria-label="Project profiles"></div>');
    expect(SETUP_PAGE).toContain('.tab[aria-selected=true]');
    expect(SETUP_PAGE).toContain("button.setAttribute('role', 'tab');");
    expect(SETUP_PAGE).toContain("button.setAttribute('aria-selected', String(selected));");
    expect(SETUP_PAGE).toContain("button.setAttribute('aria-controls', 'editor');");
    expect(SETUP_PAGE).toContain('button.tabIndex = selected ? 0 : -1;');
    expect(SETUP_PAGE).toContain("e.key === 'ArrowRight'");
    expect(SETUP_PAGE).toContain("e.key === 'ArrowLeft'");
    expect(SETUP_PAGE).toContain("e.key === 'Home'");
    expect(SETUP_PAGE).toContain("e.key === 'End'");
    expect(SETUP_PAGE).toContain("editor.setAttribute('role', 'tabpanel');");
    expect(SETUP_PAGE).toContain("editor.setAttribute('aria-labelledby', activeId);");
    expect(SETUP_PAGE).toContain("editor.removeAttribute('role');");
    expect(SETUP_PAGE).toContain("editor.removeAttribute('aria-labelledby');");

    // Requirement 7: contextual copy labels and screen-reader status confirmation
    expect(SETUP_PAGE).toContain('<button type="button" class="btn btn-link-primary hidden" id="copy" aria-label="Copy setup output">Copy</button>');
    expect(SETUP_PAGE).toContain("button.setAttribute('aria-label', 'Copy: ' + text);");
    expect(SETUP_PAGE).toContain('<div id="copyStatus" class="sr-only" role="status" aria-live="polite"></div>');
    expect(SETUP_PAGE).toContain("status.textContent = 'Copied to clipboard';");
  });
});

describe('setup --web, registration confirmation', () => {
  it('lists each rewrite with flags while keeping env values out of the page data', () => {
    const cursor = CLIENTS.find((c) => c.id === 'cursor')!;
    const path = join(isolatedHome, '.cursor', 'mcp.json');
    mkdirSync(join(isolatedHome, '.cursor'), { recursive: true });
    const other = PACKAGE.endsWith('@beta') ? '@erayendes/asc-mcp' : '@erayendes/asc-mcp@beta';
    writeFileSync(path, JSON.stringify({ mcpServers: {
      'ASC-General': { command: 'npx', args: ['-y', other, 'general', '--read-only', '--x=secret-flag-value'], env: { DEMO_TOKEN: 'secret-test-value' } },
      'ASC-Analytics': { command: 'npx', args: ['-y', other, 'analytics'], env: { ASC_KEY_ID: 'another-secret-value' } },
    } }));
    const entries = readRegistrations(cursor);
    const plan = planChanges([cursor], ['general', 'analytics'], new Map([['cursor', entries]]),
      { prune: true, stale: new Map([['cursor', new Set(['ASC-General'])]]) });
    const pagePlan = planForPage(plan)[0];
    const pageData = JSON.stringify(pagePlan);
    expect(pageData).toContain('ASC-General (--read-only --x=<hidden>)');
    expect(pagePlan.userManaged).toContain('ASC-Analytics');
    expect(pagePlan.rewrites).toEqual(['ASC-General (--read-only --x=<hidden>)']);
    expect(pagePlan.rewrites).not.toContain('ASC-Analytics');
    // One entry signs in with its own key, the other with the shared one: core
    // is held back and the page says why, without either credential.
    expect(pagePlan.add).not.toContain('ASC-Core');
    expect(pagePlan.coreWithheld.join(' ')).toMatch(/different App Store Connect accounts/);
    expect(pageData).not.toContain('secret-test-value');
    expect(pageData).not.toContain('another-secret-value');
    expect(pageData).not.toContain('secret-flag-value');
    // Shown file by file: a channel move only is not shown; why core is held back is.
    expect(plan[0].files[0].rows.map((r) => r.name)).not.toContain('ASC-General');
    expect(plan[0].files[0].note).toMatch(/ASC-Core not added: .*different App Store Connect accounts/);
    expect(SETUP_PAGE).toContain('reuse && !extrasChanged() && !changes');
    // The page says why core is held back before Apply, since the result will not.
    expect(SETUP_PAGE).toContain("p.coreWithheld.forEach(function (why)");
    expect(readFileSync(path, 'utf8')).toContain('secret-test-value');
  });

  it('marks a report-only plan as having no action for Apply', () => {
    const cursor = CLIENTS.find((c) => c.id === 'cursor')!;
    const path = join(isolatedHome, '.cursor', 'mcp.json');
    mkdirSync(join(isolatedHome, '.cursor'), { recursive: true });
    writeFileSync(path, JSON.stringify({ mcpServers: {
      'ASC-General': { command: 'npx', args: ['-y', PACKAGE, 'general'],
        env: { ASC_ISSUER_ID: 'test-only' } },
    } }));
    const pagePlan = planForPage(planChanges([cursor], ['general'],
      new Map([['cursor', readRegistrations(cursor)]]), { prune: true }));
    expect(pagePlan).toHaveLength(1);
    expect(pagePlan[0]).toMatchObject({ add: [], remove: [], rewrites: [], userManaged: ['ASC-General'], deadDeleted: [] });
    expect(pagePlan[0].coreWithheld).toHaveLength(1);
    const hasChanges = SETUP_PAGE.match(/function hasChanges\(p\) \{[^}]+\}/)?.[0];
    const expression = SETUP_PAGE.match(/\$\('apply'\)\.disabled = (reuse[^;]+);/)?.[1];
    expect(hasChanges).toBeDefined();
    expect(expression).toBeDefined();
    const disabled = (reuse: boolean, changed: boolean, plan: typeof pagePlan): boolean =>
      runInNewContext(`${hasChanges}\nconst changes = plan.some(hasChanges);\n${expression}`, {
        reuse, extrasChanged: () => changed, plan,
      }) as boolean;
    expect(disabled(true, false, pagePlan)).toBe(true);
    expect(disabled(false, false, pagePlan)).toBe(false);
    expect(disabled(true, true, pagePlan)).toBe(false);
    expect(disabled(true, false, [{ ...pagePlan[0], add: ['ASC-Analytics'] }])).toBe(false);
    expect(disabled(true, false, [{ ...pagePlan[0], deadDeleted: ['ASC-AppInfo (app-info)'] }])).toBe(false);
  });

  it('shows core coming, read-only when inherited, and dead entries deleted or only reported', () => {
    const cursor = CLIENTS.find((c) => c.id === 'cursor')!;
    const path = join(isolatedHome, '.cursor', 'mcp.json');
    mkdirSync(join(isolatedHome, '.cursor'), { recursive: true });
    writeFileSync(path, JSON.stringify({ mcpServers: {
      'ASC-Analytics': { command: 'npx', args: ['-y', PACKAGE, 'analytics'], env: { ASC_READ_ONLY: 'true' } },
      'ASC-AppInfo': { command: 'npx', args: ['-y', PACKAGE, 'app-info', '--read-only'], env: { DEMO_MODE: 'secret-demo' } },
      'ASC-Access': { command: 'npx', args: ['-y', PACKAGE, 'access:users'], env: { ASC_CONFIG_DIR: '/secret/dir' } },
    } }));
    const steps = planChanges([cursor], ['analytics'], new Map([['cursor', readRegistrations(cursor)]]), { prune: true });
    const page = planForPage(steps)[0];
    expect(page.add).toEqual(['ASC-Core (--read-only)']);
    expect(page.deadDeleted).toEqual(['ASC-AppInfo (app-info; --read-only; env DEMO_MODE)']);
    expect(page.remove).toEqual([]);
    expect(page.deadReported).toEqual(['ASC-Access (access:users; env ASC_CONFIG_DIR): user-managed']);
    expect(JSON.stringify(page)).not.toMatch(/secret-demo|\/secret\/dir/);
    expect(steps[0].files[0].rows).toEqual([
      { mark: '+', name: 'ASC-Core', note: '--read-only' },
      { mark: '-', name: 'ASC-AppInfo', note: 'its profile app-info no longer exists' },
      { mark: 'o', name: 'ASC-Access', note: 'its profile access:users no longer exists; left as it is' },
    ]);
  });
});

describe.skipIf(!canListen)('setup --web, in chosen projects', () => {
  const project = () => mkdtempSync(join(tmpdir(), 'asc-proj-'));

  it('offers the repositories the apps know, without the home folder, worktrees, chat folders or folders that are gone', async () => {
    const repo = () => {
      const dir = project();
      mkdirSync(join(dir, '.git'));
      return dir;
    };
    const known = repo();
    const worktree = join(known, '.claude', 'worktrees', 'x');
    mkdirSync(worktree, { recursive: true });
    writeFileSync(join(worktree, '.git'), 'gitdir: elsewhere');
    const trusted = repo();
    // Codex trusts the folder it makes for a chat outside any project: not a project.
    const chat = project();
    writeFileSync(join(isolatedHome, '.claude.json'), JSON.stringify({ projects: {
      [known]: {}, [worktree]: {}, [isolatedHome]: {}, '/no/such/folder': {},
    } }));
    mkdirSync(join(isolatedHome, '.codex'), { recursive: true });
    writeFileSync(join(isolatedHome, '.codex', 'config.toml'), `[projects."${known}"]\ntrust_level = "trusted"\n\n[projects."${trusted}"]\ntrust_level = "trusted"\n\n[projects."${chat}"]\ntrust_level = "trusted"\n`);
    try {
      const state = await (await post('state')).json();
      const paths = state.projects.map((p: any) => p.path);
      expect(paths).toContain(known);
      expect(paths).toContain(trusted);
      expect(paths).not.toContain(worktree);
      expect(paths).not.toContain(isolatedHome);
      expect(paths).not.toContain('/no/such/folder');
      expect(paths).not.toContain(chat);
      expect(state.projects.find((p: any) => p.path === known).clients.sort()).toEqual(['claude', 'codex']);
      // Apps with a project file only: Claude Desktop and Windsurf have none.
      expect(state.projectApps.length).toBeGreaterThan(0);
      for (const a of state.projectApps) expect(['claude', 'codex', 'antigravity', 'vscode', 'cursor']).toContain(a.id);
    } finally {
      rmSync(join(isolatedHome, '.claude.json'), { force: true });
      rmSync(join(isolatedHome, '.codex'), { recursive: true, force: true });
    }
  }, 30_000);

  it('plans each project apart, says what the apps will not do by themselves, and writes nothing in a dry run', async () => {
    const root = project();
    writeFileSync(join(isolatedHome, '.claude.json'), JSON.stringify({ mcpServers: {
      'ASC-Analytics': { command: 'npx', args: ['-y', PACKAGE, 'analytics'] },
    } }));
    try {
      const state = await (await post('state')).json();
      const analytics = state.rows.find((r: any) => r.name === 'analytics').index;
      expect((await post('plan', { scope: 'project', picked: [analytics], projects: [] })).status).toBe(400);
      expect((await post('plan', { scope: 'project', picked: [analytics], projects: [{ path: '/no/such/folder', clients: ['claude'] }] })).status).toBe(400);
      expect((await post('plan', { scope: 'project', picked: [analytics], projects: [{ path: root, clients: [] }] })).status).toBe(400);

      const body = { scope: 'project', picked: [analytics], projects: [{ path: root, clients: ['claude', 'cursor', 'codex'] }] };
      const planned = await (await post('plan', body)).json();
      const name = basename(root);
      const claude = planned.plan.find((p: any) => p.client === 'Claude Code');
      expect(claude).toMatchObject({ project: name, add: ['ASC-Analytics', 'ASC-Core'] });
      expect(planned.plan.find((p: any) => p.client === 'Cursor').project).toBe(name);
      const notes = planned.notes.join('\n');
      expect(notes).toMatch(/Claude Code asks once/);
      expect(notes).toMatch(/ASC-Analytics set up for every project, and that one wins/);
      expect(notes).toMatch(new RegExp(`Codex .* only in a project you trust\\. Not trusted yet: ${name}`));

      await post('verify', {
        keyId: 'DEMO123456',
        issuerId: '57246e4f-1a2b-4c3d-9e8f-0123456789ab',
        pem: '-----BEGIN PRIVATE KEY-----\nnot-a-real-key\n-----END PRIVATE KEY-----',
      });
      const applied = await (await post('apply', body)).json();
      expect(applied.lines.some((l: string) => l.startsWith(`${name} — `))).toBe(true);
      expect(() => readFileSync(join(root, '.mcp.json'))).toThrow();
    } finally {
      rmSync(join(isolatedHome, '.claude.json'), { force: true });
      rmSync(root, { recursive: true, force: true });
    }
  }, 30_000);
});

describe('setup in a project, planned', () => {
  it('plans each project’s own picks and removes Heimdall from an unticked project', () => {
    const project = () => mkdtempSync(join(tmpdir(), 'asc-proj-'));
    const analyticsRoot = project();
    const generalRoot = project();
    const removedRoot = project();
    const file = join(removedRoot, '.mcp.json');
    const existing = JSON.stringify({ mcpServers: {
      'ASC-Analytics': { command: 'npx', args: ['-y', PACKAGE, 'analytics'] },
      'ASC-Core': { command: 'npx', args: ['-y', PACKAGE, 'core'] },
    } });
    writeFileSync(file, existing);
    try {
      const rows = buildRows();
      const analytics = rows.find((r) => !r.subProfile && r.profile.name === 'analytics')!.index;
      const generalPick = rows.filter((r) => r.profile.name === 'general').map((r) => r.index);
      const parts = planProjectSelection([
        { path: analyticsRoot, clients: ['claude'], picked: [analytics] },
        { path: generalRoot, clients: ['claude'], picked: generalPick },
        { path: removedRoot, clients: [] },
      ], [analytics, ...generalPick]);
      const plan = parts.flatMap((part) => planForPage(part.steps, part.root));
      expect(plan).toHaveLength(3);
      expect(plan).toContainEqual(expect.objectContaining({ id: 'claude', path: analyticsRoot, add: ['ASC-Analytics', 'ASC-Core'] }));
      expect(plan).toContainEqual(expect.objectContaining({ id: 'claude', path: generalRoot, add: ['ASC-General', 'ASC-Core'] }));
      expect(plan).toContainEqual(expect.objectContaining({
        id: 'claude', path: removedRoot, add: [], remove: ['ASC-Analytics', 'ASC-Core (no profile left)'],
        files: [expect.objectContaining({
          where: ['.mcp.json'],
          rows: [
            expect.objectContaining({ mark: '-', name: 'ASC-Analytics' }),
            expect.objectContaining({ mark: '-', name: 'ASC-Core' }),
          ],
        })],
      }));
      expect(readFileSync(file, 'utf8')).toBe(existing);
    } finally {
      for (const root of [analyticsRoot, generalRoot, removedRoot]) rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('setup in a project, applied', () => {
  it('writes only the ticked apps\' files, and an unticked app loses what it had', async () => {
    const { planProject, applyPlan } = await import('../src/setup.js');
    const root = mkdtempSync(join(tmpdir(), 'asc-proj-'));
    try {
      applyPlan(planProject(root, ['claude', 'cursor'], ['analytics']), () => {}, false);
      expect(Object.keys(JSON.parse(readFileSync(join(root, '.mcp.json'), 'utf8')).mcpServers)).toEqual(['ASC-Analytics', 'ASC-Core']);
      expect(Object.keys(JSON.parse(readFileSync(join(root, '.cursor', 'mcp.json'), 'utf8')).mcpServers)).toEqual(['ASC-Analytics', 'ASC-Core']);
      expect(() => readFileSync(join(root, '.vscode', 'mcp.json'))).toThrow();

      applyPlan(planProject(root, ['claude'], ['analytics']), () => {}, false);
      expect(JSON.parse(readFileSync(join(root, '.cursor', 'mcp.json'), 'utf8')).mcpServers).toEqual({});
      expect(Object.keys(JSON.parse(readFileSync(join(root, '.mcp.json'), 'utf8')).mcpServers)).toEqual(['ASC-Analytics', 'ASC-Core']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('which store platforms a project builds', () => {
  it('reads Xcode SDKs, Swift package platforms and the ios/ and android/ folders, and nothing in other projects', async () => {
    const { appPlatforms } = await import('../src/clients.js');
    const root = mkdtempSync(join(tmpdir(), 'asc-app-'));
    try {
      expect(appPlatforms(root)).toEqual([]);
      mkdirSync(join(root, 'android'));
      mkdirSync(join(root, 'mac', 'App.xcodeproj'), { recursive: true });
      writeFileSync(join(root, 'mac', 'App.xcodeproj', 'project.pbxproj'), 'SDKROOT = macosx;\nSDKROOT = iphoneos;');
      writeFileSync(join(root, 'Package.swift'), 'platforms: [.watchOS(.v10)]');
      // A worktree's copy is not the project.
      mkdirSync(join(root, 'worktrees', 'ios'), { recursive: true });
      expect(appPlatforms(root)).toEqual(['iOS', 'macOS', 'watchOS', 'Android']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
