/**
 * `setup --web`: the same setup, answered in a browser instead of a terminal.
 *
 * A terminal is the one thing an AI agent cannot hand the user, so the
 * terminal wizard always ended with "run this yourself". This serves the
 * wizard as a page on 127.0.0.1 instead. The work behind it is setup.ts's —
 * verifying with Apple, storing the key, planning and applying the client
 * changes — only the questions are asked differently.
 *
 * The .p8 travels from the user's browser to this process over loopback and
 * nowhere else. What keeps other things on the machine out:
 *  - it listens on 127.0.0.1 only, on a port the OS picks;
 *  - every request needs a random token the terminal printed in the link, sent
 *    as a header, so another site cannot call the API (no CORS is answered);
 *  - the Host header must be our own address, so DNS rebinding gets nowhere;
 *  - it shuts down after the setup is applied, or after half an hour.
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { basename, isAbsolute, join } from 'node:path';
import { homedir } from 'node:os';
import type { AddressInfo } from 'node:net';
import { readSharedConfig, type ReviewsBrand } from './core/shared-config.js';
import { loadConfig } from './core/config.js';
import type { JwtCredentials } from './core/jwt.js';
import {
  CLIENTS,
  CORE_SERVER,
  CORE_SPEC,
  OTHER_CLIENT,
  clientHint,
  isPresent,
  profileLabel,
  serverName,
  HEIMDALL_VERSION,
  claudeDesktop,
  PACKAGE,
  knownProjects,
  appPlatforms,
  projectClients,
  readRegistrations,
} from './clients.js';
import { TOKENS_PER_TOOL } from './profiles.js';
import {
  DOES,
  KEYS_URL,
  NARROW_FIRST,
  PLAIN,
  applyPlan,
  buildRows,
  planLines,
  removedLabels,
  keyIsAdmin,
  isValidIssuerId,
  isValidKeyId,
  planChanges,
  plansForUnticked,
  preselect,
  registeredAcross,
  rolesFor,
  iapKeyProblem,
  sameAccount,
  saveCredentials,
  saveIapKey,
  savedApiKey,
  signsOffers,
  WRITE_MODES,
  draftsReviewReplies,
  isSupportUrl,
  updateSharedConfig,
  selectionToSpecs,
  verifyCredentials,
  MOGUT_ROLE_HINT,
  mogutLinkLine,
  adminRequestMessage,
  neededRole,
  leafRows,
  inCodexHome,
  planProject,
  type ClientPlan,
} from './setup.js';
import { SETUP_PAGE } from './setup-page.js';
import { track } from './telemetry.js';
import { findMogutKey } from './core/mogut-key.js';
import { mogutInstalled } from './core/mogut-hint.js';
import { examplePrompts, formatExamplePrompts, registeredProfileSpecs } from './activation.js';

export interface WebSetupOptions {
  /** Walk through every step but write nothing and skip Apple. */
  dryRun?: boolean;
  /** Fixed port; the OS picks one when unset. */
  port?: number;
  /** Open the link in the default browser (default true). */
  open?: boolean;
}

const IDLE_MS = 30 * 60_000;

const MAX_BODY = 64 * 1024;

/** The plan as the page shows it: the same pieces the terminal prints, kept apart. */
export const planForPage = (steps: ClientPlan[], root?: string) => steps.map((p) => ({
  client: p.client.label,
  id: p.client.id,
  project: root ? basename(root) : null,
  path: root ?? null,
  add: [
    ...p.toAdd.filter((s) => !p.toSwitch.includes(s) && s !== CORE_SPEC).map(serverName),
    ...(p.toAdd.includes(CORE_SPEC) ? (p.coreAdded.length ? p.coreAdded : [CORE_SERVER]) : []),
  ],
  remove: removedLabels(p),
  quiet: p.toSwitch.length > 0,
  rewrites: p.rewrites,
  userManaged: p.userManaged,
  coreWithheld: p.coreWithheld,
  deadDeleted: [...p.deadDeleted.values()],
  deadReported: p.deadReported,
  // File by file, the + and - lines the terminal prints, for the preview to show the same way.
  files: p.files.map((f) => ({ where: f.where, note: f.note ?? null, rows: f.rows.map((r) => ({ mark: r.mark, name: r.name, note: r.note ?? '', subs: r.subs ?? null })) })),
}));

const isFolder = (path: string): boolean => {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
};

/** Which apps already have Heimdall in this project, read from their files without running any of them. */
const installedIn = (root: string): string[] => projectClients(root).filter((c) => c.targets.some((t) => {
  const file = t.kind === 'json' ? t.path : t.localFile;
  try {
    return file !== undefined && readFileSync(file, 'utf8').includes('asc-mcp');
  } catch {
    return false;
  }
})).map((c) => c.id);

/** What the page shows for a project: its name, the apps and profiles it has Heimdall with, what it builds. */
const aboutProject = (root: string) => ({
  name: basename(root),
  installed: installedIn(root),
  profiles: registeredProfileSpecs(projectClients(root)),
  platforms: appPlatforms(root),
});

/** Whether Codex will read this project's `.codex/config.toml`: only in a project marked trusted. */
const codexTrusts = (root: string): boolean => {
  let text = '';
  try {
    text = readFileSync(join(homedir(), '.codex', 'config.toml'), 'utf8');
  } catch {
    return false;
  }
  const at = text.indexOf(`[projects."${root}"]`);
  if (at < 0) return false;
  const next = text.indexOf('\n[', at + 1);
  return /trust_level\s*=\s*"trusted"/.test(text.slice(at, next < 0 ? undefined : next));
};

/** macOS's own folder picker, which can hand back a full path where a browser's cannot. */
const CHOOSE_FOLDER = "var app = Application.currentApplication(); app.includeStandardAdditions = true; app.activate();" +
  " try { app.chooseFolder({ withPrompt: 'Choose a project folder for Heimdall' }).toString() } catch (e) { '' }";
const chooseFolder = (): Promise<string | null> => new Promise((resolve) => {
  execFile('osascript', ['-l', 'JavaScript', '-e', CHOOSE_FOLDER], (error, stdout) => {
    const path = error ? '' : stdout.trim().replace(/\/+$/, '');
    resolve(path || null);
  });
});

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

const rows = buildRows();

const chosenSpecs = (picked: unknown): string[] => {
  if (!Array.isArray(picked) || !picked.every((i) => Number.isInteger(i) && i >= 0 && i < rows.length)) {
    throw new HttpError(400, 'picked must be row numbers');
  }
  const specs = selectionToSpecs(rows, picked as number[]);
  if (!specs.length) throw new HttpError(400, 'Pick at least one profile.');
  return specs;
};

const chosenProjects = (list: unknown, shared: unknown): { root: string; ids: string[]; specs: string[] }[] => {
  if (!Array.isArray(list) || !list.length) throw new HttpError(400, 'Pick at least one project.');
  return list.map((p) => {
    const root = String((p as { path?: unknown })?.path ?? '').replace(/\/+$/, '');
    if (!isAbsolute(root) || !isFolder(root)) throw new HttpError(400, `${root || 'A project'} is not a folder on this computer.`);
    const ids = (p as { clients?: unknown }).clients;
    // An empty app list is how the page removes an existing installation.
    if (!Array.isArray(ids) || (!ids.length && !installedIn(root).length)) throw new HttpError(400, `Tick at least one app for ${basename(root)}.`);
    const picked = (p as { picked?: unknown }).picked;
    return { root, ids: ids.map(String), specs: chosenSpecs(picked === undefined ? shared : picked) };
  });
};

export function planProjectSelection(projects: unknown, picked: unknown) {
  return chosenProjects(projects, picked).map(({ root, ids, specs }) => ({ root, ids, steps: planProject(root, ids, specs) }));
}

export interface WebSetupHandle {
  url: string;
  /** Resolves once the setup was applied, cancelled from the page, or timed out. */
  done: Promise<void>;
  close(): void;
}

/** Starts the server and returns its link; the CLI waits on `done`. */
export async function startWebSetup(options: WebSetupOptions = {}): Promise<WebSetupHandle> {
  const token = randomBytes(24).toString('base64url');
  const dryRun = Boolean(options.dryRun);
  const all = [...CLIENTS, OTHER_CLIENT];
  /** Credentials Apple accepted, kept here so the key crosses the wire once. */
  let verified: { keyId: string; issuerId: string; pem: string; mogut?: { path?: string } } | undefined;


  const chosenClients = (ids: unknown) => {
    if (!Array.isArray(ids)) throw new HttpError(400, 'clients must be a list');
    return all.filter((c) => ids.includes(c.id));
  };
  /** One part for every project, or a single one for "every project". */
  const plan = (body: Record<string, unknown>): { root?: string; ids?: string[]; steps: ClientPlan[] }[] => {
    if (body.scope === 'project') {
      return planProjectSelection(body.projects, body.picked);
    }
    const clients = chosenClients(body.clients);
    const { perClient, stale } = registeredAcross(clients);
    return [{ steps: [
      ...planChanges(clients, chosenSpecs(body.picked), perClient, { prune: true, stale }),
      // An app left unticked loses Heimdall, listed in the plan like any removal.
      ...plansForUnticked(clients),
    ] }];
  };
  /** What a project setup will not do by itself, said before Install is pressed. */
  const projectNotes = (body: Record<string, unknown>): string[] => {
    if (body.scope !== 'project') return [];
    const projects = chosenProjects(body.projects, body.picked);
    const names = new Set([...projects.flatMap((p) => p.specs).map(serverName), CORE_SERVER]);
    const claude = CLIENTS.find((c) => c.id === 'claude')!;
    const everywhere = [...new Set(readRegistrations(claude, true).filter((r) => r.target.where === '~/.claude.json' && names.has(r.name)).map((r) => r.name))];
    const notes: string[] = [];
    if (projects.some((p) => p.ids.includes('claude'))) {
      notes.push('Claude Code asks once, the first time you open each project, whether to start its Heimdall servers. Say yes.');
      if (everywhere.length) {
        notes.push(`⚠️ Claude Code also has ${everywhere.join(', ')} set up for every project, and that one wins over the project's. Remove it from every project to use the project's own.`);
      }
    }
    const untrusted = projects.filter((p) => p.ids.includes('codex') && !codexTrusts(p.root)).map((p) => basename(p.root));
    if (untrusted.length) {
      notes.push(`⚠️ Codex reads a project's Heimdall file only in a project you trust. Not trusted yet: ${untrusted.join(', ')}. Open it in Codex and trust it.`);
    }
    return notes;
  };

  let finish!: () => void;
  const done = new Promise<void>((resolve) => (finish = resolve));

  const api: Record<string, (body: Record<string, unknown>) => Promise<unknown>> = {
    async state() {
      const present = all.filter((c) => c.id !== 'other' && isPresent(c));
      const projects = knownProjects().map((p) => ({ ...p, ...aboutProject(p.path) }));
      const existing = readSharedConfig();
      return {
        dryRun,
        keysUrl: KEYS_URL,
        narrowFirst: NARROW_FIRST,
        desktop: claudeDesktop(),
        setupCommand: `npx -y ${PACKAGE} setup`,
        version: HEIMDALL_VERSION,
        existing: existing ? {
          keyId: existing.keyId, issuerId: existing.issuerId, vendorNumber: existing.vendorNumber ?? '',
          iapKeyId: existing.iapKeyId ?? '',
          writeMode: existing.writeMode ?? 'strong', reviewsBrand: existing.reviewsBrand ?? null,
        } : null,
        // Only the Key ID reaches the page; the key itself stays here until verify reads it again.
        mogut: (() => {
          const key = existing ? undefined : findMogutKey();
          return key ? { keyId: key.keyId, hint: MOGUT_ROLE_HINT } : null;
        })(),
        mogutInstalled: mogutInstalled(),
        writeModes: WRITE_MODES,
        clients: all.map((c) => ({
          id: c.id,
          label: c.label,
          hint: clientHint(c) ?? '',
          present: present.includes(c),
        })),
        rows: rows.map((r) => ({
          index: r.index,
          name: r.subProfile?.name ?? r.profile.name,
          tools: Number(/\((\d+)\)$/.exec(r.item.label)?.[1] ?? 0),
          ktokens: Math.max(1, Math.round((Number(/\((\d+)\)$/.exec(r.item.label)?.[1] ?? 0) * TOKENS_PER_TOOL) / 1000)),
          hint: r.item.hint ?? '',
          ...(r.subProfile
            ? { does: DOES[`${r.profile.name}:${r.subProfile.name}`] }
            : { title: profileLabel(r.profile.name), plain: PLAIN[r.profile.name], does: DOES[r.profile.name] }),
          roles: rolesFor(r),
          parent: r.item.parent ?? null,
          vendor: r.profile.name === 'analytics',
          iap: signsOffers(r),
          brand: draftsReviewReplies(r),
        })),
        preselected: preselect(rows, registeredAcross(present).union),
        // The apps that can be set up per project: those on this computer, or all of them when none is.
        projectApps: (() => {
          const apps = projectClients(homedir());
          // An app a project already has Heimdall in stays listed, so leaving it unticked is a choice, not a removal by omission.
          const inUse = new Set(projects.flatMap((p) => p.installed));
          const here = apps.filter((c) => present.some((p) => p.id === c.id) || inUse.has(c.id));
          return (here.length ? here : apps).map((c) => ({ id: c.id, label: c.label }));
        })(),
        projects,
      };
    },

    /** A project not in the list, picked in the system's folder dialog; null when cancelled. */
    async browse(body) {
      if (typeof body.path === 'string') {
        const path = body.path.trim().replace(/[\\/]+$/, '');
        if (!isAbsolute(path) || !isFolder(path)) throw new HttpError(400, 'Enter the full path to a folder on this computer.');
        return { path, ...aboutProject(path) };
      }
      if (process.platform !== 'darwin') return { path: null, unsupported: true };
      const path = await chooseFolder();
      return path ? { path, ...aboutProject(path) } : { path: null };
    },

    async verify(body) {
      if (body.mogut === true) {
        const key = findMogutKey();
        if (!key) return { verdict: 'bad-key-file' };
        const verdict = dryRun ? 'skipped' : await verifyCredentials(key.keyId, key.issuerId, key.pem);
        verified = verdict === 'invalid' ? undefined : { keyId: key.keyId, issuerId: key.issuerId, pem: key.pem, mogut: { path: key.path } };
        return { verdict, keyId: key.keyId, issuerId: key.issuerId };
      }
      const keyId = String(body.keyId ?? '').trim();
      const issuerId = String(body.issuerId ?? '').trim();
      const pem = String(body.pem ?? '').trim();
      if (!isValidKeyId(keyId)) return { verdict: 'bad-key-id' };
      if (!isValidIssuerId(issuerId)) return { verdict: 'bad-issuer-id' };
      if (!pem.includes('PRIVATE KEY')) return { verdict: 'bad-key-file' };
      const verdict = dryRun ? 'skipped' : await verifyCredentials(keyId, issuerId, pem);
      verified = verdict === 'invalid' ? undefined : { keyId, issuerId, pem };
      return { verdict };
    },

    /**
     * Whether the key can manage team members, which only Admin can: a cheap
     * way to tell an Admin key from the rest before the user finds out from a
     * tool that fails. null when it cannot tell (dry run, offline, no key).
     */
    async admin(body) {
      if (dryRun) return { admin: null };
      let credentials: JwtCredentials | undefined;
      if (body.reuse === true) {
        try {
          credentials = loadConfig([]).credentials;
        } catch {
          return { admin: null };
        }
      } else if (verified) {
        credentials = { keyId: verified.keyId, issuerId: verified.issuerId, privateKey: verified.pem };
      }
      if (!credentials) return { admin: null };
      return { admin: await keyIsAdmin(credentials) };
    },

    async plan(body) {
      const parts = plan(body);
      return {
        // Existing entries are listed separately, including channel moves.
        plan: parts.flatMap((part) => planForPage(part.steps, part.root)),
        // Unchanged apps have no plan rows, but their paths belong in the project preview.
        projects: parts.flatMap(({ root, ids }) => {
          if (!root || !ids) return [];
          const installed = installedIn(root);
          return [{
            path: root,
            name: basename(root),
            apps: projectClients(root).filter((c) => installed.includes(c.id) || ids.includes(c.id)).map((c) => ({
              id: c.id,
              label: c.label,
              where: c.targets.map((t) => t.where),
              installed: installed.includes(c.id),
              selected: ids.includes(c.id),
            })),
          }];
        }),
        notes: projectNotes(body),
      };
    },

    async apply(body) {
      const reuse = body.reuse === true && readSharedConfig() !== undefined;
      if (!reuse && !verified) throw new HttpError(409, 'Verify the credentials first.');
      // Checked before anything is written. An unchanged Key ID with no file keeps the saved key.
      const iapKeyId = String(body.iapKeyId ?? '').trim();
      const iapPem = String(body.iapPem ?? '').trim();
      const saved = readSharedConfig();
      // Switching accounts drops the saved one, so its prefilled Key ID then needs a file too.
      const kept = saved && (reuse || sameAccount(saved.issuerId, verified!.issuerId)) ? saved.iapKeyId : undefined;
      const newIapKey = Boolean(iapPem) || (iapKeyId !== '' && iapKeyId !== kept);
      if (newIapKey) {
        const problem = iapPem
          ? iapKeyProblem(iapKeyId, iapPem, reuse ? savedApiKey() : verified)
          : 'Add the .p8 file of the In-App Purchase key, or clear its Key ID.';
        if (problem) throw new HttpError(400, problem);
      }
      const parts = plan(body);
      const steps = parts.flatMap((part) => part.steps);
      // Claude Desktop writes its own settings back while it runs, so a change
      // made now would not reach it. Wait for it to be closed, unless setup
      // runs inside Desktop, where closing it would end setup too.
      if (!dryRun && body.scope !== 'project' && steps.some((p) => p.client.id === 'claude') && claudeDesktop() === 'open') {
        throw new HttpError(409, 'Claude Desktop is still open. Quit it (⌘Q), then press Install again.');
      }
      const lines: string[] = [];
      let next: string | undefined;
      const log = (line: string) => lines.push(line.replace(/^\n+/, ''));

      if (dryRun) {
        log('Dry run — nothing was written and Apple was not contacted.');
        // The terminal's own wording, so a dry run reads like the plan it rehearses.
        // One block per client: the page joins log entries with a blank line,
        // which spread every path and server of a client apart.
        for (const part of parts) {
          const lead = part.root ? `${basename(part.root)} — ` : '';
          for (const p of part.steps) log(lead + planLines(p).filter(Boolean).map((l) => l.replace(/^\n+/, '')).join('\n').replace(/^\s+/, ''));
        }
      } else {
        const text = (k: string) => String(body[k] ?? '').trim() || undefined;
        const writeMode = WRITE_MODES.find((m) => m.mode === body.writeMode)?.mode ?? 'strong';
        const supportUrl = text('brandUrl');
        if (supportUrl && !isSupportUrl(supportUrl)) throw new HttpError(400, 'The support URL should start with https://.');
        const banned = text('brandBanned')?.split(',').map((p) => p.trim()).filter(Boolean);
        const asked: ReviewsBrand = {
          ...(text('brandVoice') ? { voice: text('brandVoice') } : {}),
          ...(banned?.length ? { bannedPhrases: banned } : {}),
          ...(supportUrl ? { supportUrl } : {}),
        };
        // The brand box shows only for a pick that drafts review replies; otherwise what is saved stays.
        const brand = body.brand === true ? { reviewsBrand: Object.keys(asked).length ? asked : undefined } : {};
        if (!reuse && verified) {
          const kept = body.brand === true ? brand : { reviewsBrand: readSharedConfig()?.reviewsBrand };
          const saved = saveCredentials({ keyId: verified.keyId, issuerId: verified.issuerId, vendorNumber: text('vendorNumber'), writeMode, ...kept }, verified.pem, verified.mogut?.path, console.log, !verified.mogut);
          if (verified.mogut) log(mogutLinkLine(saved));
        } else if (reuse) {
          // Keeping the saved key does not mean keeping it incomplete: what was
          // filled in now is added to it, and nothing else is touched.
          const vendorNumber = text('vendorNumber');
          updateSharedConfig({ ...(vendorNumber ? { vendorNumber } : {}), writeMode, ...brand });
        }
        if (newIapKey) saveIapKey(iapKeyId, iapPem, undefined, log);
        // Only now: a failed save above must leave Install able to run again.
        verified = undefined;
        // The page shows only one line per app; the key is already confirmed by step 2.
        for (const part of parts) {
          if (!part.root) {
            next = applyPlan(part.steps, log);
            continue;
          }
          const name = basename(part.root);
          // A project gets no skill: that one is installed for every project.
          next = inCodexHome(part.root, part.steps.map((p) => p.client), () =>
            applyPlan(part.steps, (line) => log(line.replace(/^([✓✗]) /, `$1 ${name} · `)), false)) ?? next;
        }
        if (parts.some((part) => part.root && part.steps.some((p) => p.toAdd.length))) {
          log('Commit these files so worktrees and teammates get the same servers; they hold no key. ' +
            'A teammate without one sees a single tool that says how to set it up.');
        }
      }
      // Mogut's own setup opens its own page; it finds the key just saved.
      const setUpMogut = body.mogut === true && !mogutInstalled();
      if (setUpMogut) log(dryRun ? 'Dry run: Mogut setup would open next.' : "✓ Mogut setup opens in a new tab. It finds Heimdall's key, so no new key is needed.");
      for (const line of lines) console.log(line);
      if (next) console.log(`\n${next}`);
      const specs = dryRun || body.scope === 'project' || chosenClients(body.clients).some((c) => c.id === 'other')
        ? chosenSpecs(body.picked) : registeredProfileSpecs(chosenClients(body.clients));
      const prompts = examplePrompts(specs);
      console.log(`\n${formatExamplePrompts(specs)}`);
      setImmediate(finish);
      if (setUpMogut && !dryRun) {
        spawn('npx', ['-y', 'mogut', 'setup'], { detached: true, stdio: 'ignore', shell: process.platform === 'win32' })
          .on('error', () => console.log('Mogut setup did not start. Run it any time with: npx -y mogut setup'))
          .unref();
      }
      return { lines, next, prompts };
    },

    async 'admin-help'(body) {
      const { role } = neededRole(leafRows(rows, chosenSpecs(body.picked)));
      const message = adminRequestMessage(role);
      verified = undefined;
      console.log(`\nSend this message to your App Store Connect Account Holder or Admin:\n\n${message}\n\nSetup stopped. Nothing was changed. Run setup again when the key is ready.`);
      setImmediate(finish);
      return { message };
    },

    // Carries a page event and nothing else; handle() sends it on.
    async track() {
      return {};
    },

    async cancel() {
      verified = undefined;
      setImmediate(finish);
      return {};
    },
  };

  const server = createServer((req, res) => {
    void handle(req, res).catch((err) => {
      const status = err instanceof HttpError ? err.status : 500;
      send(res, status, 'application/json', JSON.stringify({ error: (err as Error).message }));
    });
  });

  const origin = () => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const tokenOk = (value: string | undefined | null): boolean => {
    const a = Buffer.from(value ?? '');
    const b = Buffer.from(token);
    return a.length === b.length && timingSafeEqual(a, b);
  };

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    idle.refresh();
    if (req.headers.host !== origin().slice('http://'.length)) throw new HttpError(403, 'Wrong host.');
    if (req.headers.origin && req.headers.origin !== origin()) throw new HttpError(403, 'Wrong origin.');
    const url = new URL(req.url ?? '/', origin());

    if (req.method === 'GET' && url.pathname === '/') {
      if (!tokenOk(url.searchParams.get('t'))) {
        send(res, 403, 'text/plain; charset=utf-8', 'Open the link printed in your terminal.');
        return;
      }
      send(res, 200, 'text/html; charset=utf-8', SETUP_PAGE);
      return;
    }

    const name = url.pathname.startsWith('/api/') ? url.pathname.slice(5) : '';
    if (req.method !== 'POST' || !Object.hasOwn(api, name)) throw new HttpError(404, 'Not found.');
    const header = req.headers['x-setup-token'];
    if (!tokenOk(Array.isArray(header) ? header[0] : header)) throw new HttpError(403, 'Missing or wrong token.');
    const { track: event, ...body } = await readJson(req);
    const result = await api[name](body);
    // The page's usage event, sent on from here so the page needs no outside code; only after the call it describes worked.
    if (!dryRun) trackPageEvent(event);
    send(res, 200, 'application/json', JSON.stringify(result));
  }

  const idle = setTimeout(() => {
    console.log('\nThe setup page timed out after 30 minutes without use. Nothing more was changed.');
    if (!dryRun) track('setup_abandoned', { reason: 'timeout' });
    finish();
  }, IDLE_MS);

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(options.port ?? 0, '127.0.0.1', resolve);
  });

  const close = () => {
    clearTimeout(idle);
    verified = undefined;
    server.closeAllConnections();
    server.close();
  };
  void done.then(close);

  const url = `${origin()}/?t=${token}`;
  if (options.open !== false) openBrowser(url);
  return { url, done, close };
}

/** The CLI entry: print the link, wait until the page is finished. */
export async function runWebSetup(options: WebSetupOptions = {}): Promise<void> {
  const { url, done } = await startWebSetup(options);
  console.log('\nApp Store Connect MCP — setup in your browser');
  console.log(`\nOpen this link to continue${options.open === false ? '' : ' (it should have opened already)'}:\n\n  ${url}\n`);
  console.log('The link works only on this computer, and only until the setup is done.');
  console.log('Keep this window open. Press Ctrl+C to cancel.');
  if (options.dryRun) console.log('\nDry run: nothing will be written and Apple will not be contacted.');
  await done;
}

export function openBrowser(url: string): void {
  const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open';
  try {
    execFileSync(opener, [url], { stdio: 'ignore' });
  } catch {
    // The link is printed either way.
  }
}

/** The page's policy: its own inline code and this server, nothing from outside — the page handles the private key. */
export const PAGE_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; " +
  "img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

/** The events the page may report; their values are its own fixed sets and counts, never the key or the token. */
const PAGE_EVENTS = new Set(['setup_step_viewed', 'key_verified', 'setup_completed', 'setup_abandoned']);

export function trackPageEvent(event: unknown, send: typeof track = track): void {
  if (!Array.isArray(event) || !PAGE_EVENTS.has(event[0])) return;
  const params = event[1] && typeof event[1] === 'object' ? (event[1] as Record<string, unknown>) : {};
  send(event[0], Object.fromEntries(Object.entries(params).filter(([, v]) => typeof v === 'string' || typeof v === 'number')) as Record<string, string | number>);
}

function send(res: ServerResponse, status: number, type: string, body: string): void {
  res.writeHead(status, {
    'content-type': type,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    // The token is in the URL: never hand it to Apple's page through a Referer.
    'referrer-policy': 'no-referrer',
    'content-security-policy': PAGE_CSP,
  });
  res.end(body);
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw new HttpError(413, 'Request too large.');
    chunks.push(chunk as Buffer);
  }
  if (!chunks.length) return {};
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch {
    // fall through
  }
  throw new HttpError(400, 'Expected a JSON object.');
}
