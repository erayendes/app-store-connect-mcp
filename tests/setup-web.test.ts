/**
 * setup --web: the doors a page on 127.0.0.1 must keep shut, and the dry-run
 * walk through. Dry run never contacts Apple and writes nothing, so this runs
 * anywhere; ASC_CONFIG_DIR points at an empty directory so no saved key on the
 * test machine changes what the page offers.
 */
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from 'vitest';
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
const { DESIGN_TOKENS } = await import('../src/setup-tokens.js');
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

  it('adds tabindex="-1" to every step heading and focuses headings on step and terminal transitions', () => {
    for (const id of ['s1', 's2', 's3', 's4', 's5']) {
      const sectionStart = SETUP_PAGE.indexOf(`<section id="${id}"`);
      expect(sectionStart).toBeGreaterThan(-1);
      const heading = SETUP_PAGE.slice(sectionStart, SETUP_PAGE.indexOf('</h2>', sectionStart));
      expect(heading).toContain('tabindex="-1"');
    }
    expect(SETUP_PAGE).toContain('function focusHeading(heading)');
    expect(SETUP_PAGE).toContain("focusHeading($('s' + n).querySelector('h2'))");
    expect(SETUP_PAGE).toContain("el('h2', '', 'Send this message to your App Store Connect admin')");
    expect(SETUP_PAGE).toContain("el('h2', '', 'Setup cancelled')");
    expect(SETUP_PAGE).toContain("el('h2', '', 'This link has expired or is invalid')");
  });

  it('shows heading focus with a full-contrast outline', () => {
    expect(SETUP_PAGE.match(/^h2\[tabindex="-1"\].*$/gm)).toEqual([
      'h2[tabindex="-1"]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }',
    ]);
  });

  it('leaves focus alone on load, then moves it to the heading of the step it opens', async () => {
    const focused: string[] = [];
    const viewed: string[] = [];
    // Just enough DOM for the page script: one element per id or selector, and focus() works only where nothing is hidden.
    const fake = (name: string, parent?: any): any => {
      const classes = new Set<string>();
      const found = new Map<string, any>();
      const attributes = new Map<string, string>();
      return {
        parent, classes, children: [], value: '', textContent: '',
        classList: {
          add: (c: string) => classes.add(c),
          remove: (c: string) => classes.delete(c),
          toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)),
        },
        getAttribute: (key: string) => attributes.get(key) ?? null,
        hasAttribute: (key: string) => attributes.has(key),
        setAttribute: (key: string, value: unknown) => attributes.set(key, String(value)),
        append() {}, appendChild() {}, replaceChildren() {},
        querySelector(selector: string) {
          if (!found.has(selector)) found.set(selector, fake(`${name} ${selector}`, this));
          return found.get(selector);
        },
        querySelectorAll: () => [],
        focus() {
          for (let e = this; e; e = e.parent) if (e.classes.has('hidden')) return;
          focused.push(name);
        },
      };
    };
    const ids = new Map<string, any>();
    const byId = (id: string) => {
      if (!ids.has(id)) ids.set(id, fake(id));
      return ids.get(id);
    };
    for (const id of ['s2', 's3', 's4', 's5']) byId(id).classList.add('hidden');
    const next = fake('next');
    const back = fake('back');
    const page = fake('page');
    page.querySelector('input[name=scope]:checked').value = 'user';
    const state = {
      rows: [{ index: 0, parent: null, name: 'analytics', title: 'Analytics', hint: '', roles: ['Admin'], tools: 1, ktokens: 1 }],
      preselected: [0], narrowFirst: [], projects: [], clients: [], projectApps: [], writeModes: [],
    };
    const start = SETUP_PAGE.indexOf('<script>') + '<script>'.length;
    runInNewContext(SETUP_PAGE.slice(start, SETUP_PAGE.indexOf('</script>', start)), {
      document: {
        getElementById: byId,
        createElement: fake,
        createTextNode: (text: string) => text,
        querySelector: (selector: string) => page.querySelector(selector),
        querySelectorAll: (selector: string) => (selector === '[data-next]' ? [next] : selector === '[data-back]' ? [back] : []),
      },
      window: { scrollTo() {}, addEventListener() {} },
      location: { search: '?t=test' },
      history: { replaceState() {} },
      URLSearchParams,
      setTimeout: () => 0,
      clearTimeout() {},
      fetch: async (url: string, init: { body: string }) => {
        if (url === '/api/track') viewed.push(JSON.parse(init.body).track[1].step);
        return { ok: true, json: async () => (url === '/api/state' ? state : {}) };
      },
    });

    // The step event is the last thing the page does on load.
    await vi.waitFor(() => expect(viewed).toEqual(['s1']));
    expect(focused).toEqual([]);

    next.onclick();
    expect(focused).toEqual(['s2 h2']);
    next.onclick();
    expect(focused).toEqual(['s2 h2', 's3 h2']);
    // Refused without a checked key: the step does not change, so focus stays too.
    next.onclick();
    expect(focused).toEqual(['s2 h2', 's3 h2']);
    back.onclick();
    expect(focused).toEqual(['s2 h2', 's3 h2', 's2 h2']);
  });

  it('marks dynamic status containers as live regions, switches errors to alert, and includes an .sr-only announcer outside <main>', () => {
    for (const id of ['reuseMsg', 'mogutHint', 'vmsg', 'fitMsg']) {
      const match = SETUP_PAGE.match(new RegExp(`<[^>]+id="${id}"[^>]*>`));
      expect(match?.[0]).toBeDefined();
      expect(match?.[0]).toContain('role="status"');
      expect(match?.[0]).toContain('aria-live="polite"');
    }

    const mainClose = SETUP_PAGE.indexOf('</main>');
    const srStatusIdx = SETUP_PAGE.indexOf('id="srStatus"');
    expect(mainClose).toBeGreaterThan(-1);
    expect(srStatusIdx).toBeGreaterThan(mainClose);
    const srTag = SETUP_PAGE.match(/<div id="srStatus"[^>]*>/)?.[0];
    expect(srTag).toContain('class="sr-only"');
    expect(srTag).toContain('role="status"');
    expect(srTag).toContain('aria-live="polite"');
    expect(srTag).toContain('aria-atomic="true"');
    expect(SETUP_PAGE).toContain('.sr-only {');
    expect(SETUP_PAGE).toContain("var nextRole = isAlert ? 'alert' : 'status';");
    expect(SETUP_PAGE).toContain("var nextLive = isAlert ? 'assertive' : 'polite';");
    expect(SETUP_PAGE).toContain("announce('Copied to clipboard')");
  });

  it('exposes ARIA roles, labels, and states on setup containers and controls', () => {
    // Requirement 1: #drop button semantics, non-orphan keyFileLabel span, and locked state.
    expect(SETUP_PAGE).toContain('<span class="field" id="keyFileLabel">Key file (.p8)');
    expect(SETUP_PAGE).not.toMatch(/<label\s+class="field"\s*>/);
    expect(SETUP_PAGE).toContain('<div class="drop" id="drop" role="button" tabindex="0" aria-labelledby="keyFileLabel drop">');
    expect(SETUP_PAGE).toContain('<div class="drop" id="iapDrop" role="button" tabindex="0" aria-labelledby="iapFileLabel iapDrop">');
    expect(SETUP_PAGE).toContain("$('drop').setAttribute('aria-disabled', 'true');");
    expect(SETUP_PAGE).toContain("$('drop').tabIndex = -1;");

    // Requirement 2: #pem programmatic label.
    expect(SETUP_PAGE).toContain('id="pem" aria-label="Private key (.p8) PEM contents"');

    // Requirement 3: [data-help] disclosure attributes and initial #how sync.
    for (const id of ['how', 'pem', 'vendorHelp', 'iapHelp']) {
      expect(SETUP_PAGE).toContain(`data-help="${id}" aria-controls="${id}" aria-expanded="false"`);
    }
    expect(SETUP_PAGE).toContain(`document.querySelector('[data-help="how"]').setAttribute('aria-expanded', 'true');`);

    // Requirement 4: radiogroup and group containers bound to headings.
    expect(SETUP_PAGE).toContain('<h2 id="scopesHeading" tabindex="-1">');
    expect(SETUP_PAGE).toContain('<div id="scopes" role="radiogroup" aria-labelledby="scopesHeading">');
    expect(SETUP_PAGE).toContain('<h3 class="ptitle" id="appsHeading">');
    expect(SETUP_PAGE).toContain('<div id="projectApps" class="hidden" role="group" aria-labelledby="appsHeading">');
    expect(SETUP_PAGE).toContain('<div id="clients" class="hidden" role="group" aria-labelledby="appsHeading">');
    expect(SETUP_PAGE).toContain('<h3 class="ptitle" id="modesHeading">');
    expect(SETUP_PAGE).toContain('<div id="modes" role="radiogroup" aria-labelledby="modesHeading">');

    // Requirement 5: group roles on #platformFilters and #tabs, and type="button" on .tab.
    expect(SETUP_PAGE).toContain('<div id="platformFilters" class="platforms" role="group" aria-label="Filter by platform">');
    expect(SETUP_PAGE).toContain('<div id="tabs" class="tabs hidden" role="group" aria-label="Project profiles">');
    expect(SETUP_PAGE).toMatch(/const button = el\('button', 'tab', p\.name\);\s*button\.type = 'button';/);

    // Requirement 6: contextual aria-labels on #copy and chip() buttons.
    expect(SETUP_PAGE).toContain('<button type="button" class="btn btn-link-primary hidden" id="copy" aria-label="Copy setup output">Copy</button>');
    expect(SETUP_PAGE).toContain("button.setAttribute('aria-label', 'Copy: ' + text);");
  });

  it('syncs aria-expanded on [data-help] clicks and updates aria-label in copyText()', async () => {
    const makeEl = (attrs: Record<string, string>, hidden = false) => {
      const store = new Map(Object.entries(attrs));
      const classes = new Set(hidden ? ['hidden'] : []);
      return {
        textContent: 'Copy',
        copyTimer: 0,
        onclick: null as null | (() => void),
        getAttribute: (k: string) => store.get(k) ?? null,
        setAttribute: (k: string, v: string) => { store.set(k, String(v)); },
        classList: {
          toggle: (c: string) => {
            if (classes.has(c)) { classes.delete(c); return false; }
            classes.add(c); return true;
          },
          contains: (c: string) => classes.has(c),
        },
      };
    };

    // Test [data-help] click handler extracted from SETUP_PAGE.
    const helpSnippet = SETUP_PAGE.match(/Array\.prototype\.forEach\.call\(document\.querySelectorAll\('\[data-help\]'\)[\s\S]*?\}\);/)?.[0];
    expect(helpSnippet).toBeDefined();
    const helpBtn = makeEl({ 'data-help': 'pem', 'aria-controls': 'pem', 'aria-expanded': 'false' });
    const helpTarget = makeEl({ id: 'pem' }, true);
    runInNewContext(helpSnippet!, {
      document: { querySelectorAll: () => [helpBtn] },
      $: (id: string) => (id === 'pem' ? helpTarget : null),
    });
    helpBtn.onclick!();
    expect(helpTarget.classList.contains('hidden')).toBe(false);
    expect(helpBtn.getAttribute('aria-expanded')).toBe('true');
    helpBtn.onclick!();
    expect(helpTarget.classList.contains('hidden')).toBe(true);
    expect(helpBtn.getAttribute('aria-expanded')).toBe('false');

    // Test copyText() extracted from SETUP_PAGE.
    const copySnippet = SETUP_PAGE.match(/function copyText\(button, text\) \{[\s\S]*?\n  \}/)?.[0];
    expect(copySnippet).toBeDefined();
    let scheduled: (() => void) | null = null;
    const copyBtn = makeEl({ 'aria-label': 'Copy: Check my App Store Connect connection.' });
    const copyText = runInNewContext(`${copySnippet}\ncopyText;`, {
      navigator: { clipboard: { writeText: () => Promise.resolve() } },
      setTimeout: (fn: () => void) => { scheduled = fn; return 1; },
      clearTimeout: () => {},
      announce: () => {},
    }) as (btn: typeof copyBtn, text: string) => void;

    copyText(copyBtn, 'Check my App Store Connect connection.');
    await Promise.resolve();
    expect(copyBtn.textContent).toBe('Copied');
    expect(copyBtn.getAttribute('aria-label')).toBe('Copied');

    // A second click before reset must not lose the original aria-label.
    copyText(copyBtn, 'Check my App Store Connect connection.');
    await Promise.resolve();
    expect(copyBtn.getAttribute('aria-label')).toBe('Copied');

    scheduled!();
    expect(copyBtn.textContent).toBe('Copy');
    expect(copyBtn.getAttribute('aria-label')).toBe('Copy: Check my App Store Connect connection.');
  });

  it('defines accessible control border tokens and unified focus-visible outlines without outline: none', () => {
    expect(SETUP_PAGE).toContain('--border-control: #767680;');
    expect(SETUP_PAGE.match(/--border-control:\s*#6b6b76;/g)).toHaveLength(2);
    expect(SETUP_PAGE).not.toMatch(/outline\s*:\s*none/i);
    expect(SETUP_PAGE).toContain('outline: 2px solid var(--accent);');
    expect(SETUP_PAGE).toContain('outline-offset: 2px;');
    for (const cls of ['.btn', '.input', '.select', '.kx-req-check', '.kx-task-box', '.seg button', '.drop', '.stepback', '.pf', '.tab', '.help-link', '.copy']) {
      expect(SETUP_PAGE).toContain(`${cls}:focus-visible`);
    }
  });

  it('allows shared button and link-button tokens to wrap cleanly inside narrow viewports', () => {
    const btnRule = SETUP_PAGE.match(/\.btn\s*\{[^}]+\}/)?.[0];
    expect(btnRule).toBeDefined();
    expect(btnRule).toContain('min-height: var(--control-h);');
    expect(btnRule).toContain('height: auto;');
    expect(btnRule).toContain('max-width: 100%;');
    expect(btnRule).toContain('padding: 4px 11px;');
    expect(btnRule).toContain('line-height: 1.3;');
    expect(btnRule).toContain('white-space: normal;');
    expect(btnRule).toContain('overflow-wrap: break-word;');
    expect(btnRule).not.toContain('white-space: nowrap;');
    expect(btnRule).not.toMatch(/(?<!min-)height:\s*var\(--control-h\);/);

    const linkBtnRule = SETUP_PAGE.match(/\.btn-link-primary,\s*\.btn-link-success,\s*\.btn-link-warning,\s*\.btn-link-danger\s*\{[^}]+\}/)?.[0];
    expect(linkBtnRule).toBeDefined();
    expect(linkBtnRule).toContain('min-height: var(--control-h);');
    expect(linkBtnRule).toContain('height: auto;');
    expect(linkBtnRule).toContain('padding: 4px 12px;');
    expect(linkBtnRule).toContain('justify-content: flex-start;');
    expect(linkBtnRule).toContain('text-align: left;');
    expect(linkBtnRule).not.toMatch(/(?<!min-)height:\s*var\(--control-h\);/);

    const sectionRule = SETUP_PAGE.match(/section\s*\{[^}]+\}/)?.[0];
    expect(sectionRule).toBeDefined();
    expect(sectionRule).toContain('min-width: 0;');
  });

  it('enforces a 24px minimum target size on secondary wizard buttons', () => {
    expect(DESIGN_TOKENS).toMatch(/--target-min:\s*24px;/);
    for (const selector of ['.stepback', '.help-link', '.copy']) {
      const escaped = selector.replace('.', '\\.');
      const match = SETUP_PAGE.match(new RegExp(`${escaped}\\s*\\{[^}]+\\}`));
      expect(match, `missing CSS rule for ${selector}`).toBeTruthy();
      expect(match![0]).toContain('min-width: var(--target-min)');
      expect(match![0]).toContain('min-height: var(--target-min)');
    }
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

describe.skipIf(!canListen)('the In-App Purchase key', () => {
  const headerOnly = '-----BEGIN PRIVATE KEY-----';
  it('is refused before anything is written when it is incomplete or not a key', async () => {
    await post('verify', { keyId: 'ABC123XYZ9', issuerId: '57246e4f-1a2b-4c3d-9e8f-0123456789ab', pem: headerOnly });
    const analytics = buildRows().find((r) => r.profile.name === 'analytics')!.index;
    const apply = (extra: object) => post('apply', { picked: [analytics], clients: ['other'], ...extra });
    for (const extra of [{ iapKeyId: 'IAPKEY0000' }, { iapKeyId: 'IAPKEY0000', iapPem: 'junk' }]) {
      expect((await apply(extra)).status).toBe(400);
    }
    expect((await apply({ iapKeyId: '', iapPem: '' })).status).toBe(200);
  }, 30_000);

  it('asks for the file again when the account changes, even with the saved Key ID left in the box', async () => {
    writeFileSync(join(process.env.ASC_CONFIG_DIR!, 'config.json'), JSON.stringify({ keyId: 'OLDKEY0000', issuerId: 'another', iapKeyId: 'IAPKEY0000' }));
    await post('verify', { keyId: 'ABC123XYZ9', issuerId: '57246e4f-1a2b-4c3d-9e8f-0123456789ab', pem: headerOnly });
    const analytics = buildRows().find((r) => r.profile.name === 'analytics')!.index;
    const body = { picked: [analytics], clients: ['other'], iapKeyId: 'IAPKEY0000' };
    expect((await post('apply', body)).status).toBe(400);
    expect((await post('apply', { ...body, reuse: true })).status).toBe(200);
  }, 30_000);
});
