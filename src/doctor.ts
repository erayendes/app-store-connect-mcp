/** Local, read-only diagnostics. This module must never loadConfig or mint a JWT. */
import { MOGUT_LINE, mcpConfigFiles, mogutInstalled } from './core/mogut-hint.js';
import { accessSync, constants, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { sep } from 'node:path';
import {
  CLIENTS, PACKAGE, SUPPORT_LINE, VERSION, isCurrent, presentTargets, readRegistrations, coreDecision,
  isDead, knownProjects, projectClients, projectRoot, type McpClient, type Registration,
} from './clients.js';
import { readSharedConfig } from './core/shared-config.js';
import { installChannel, newerVersion } from './core/update-check.js';

type MetadataExec = (file: string, args: string[], options: { stdio: 'ignore' }) => unknown;

/** Only item metadata is requested; stdout/stderr are discarded, even on failure. */
export function keychainItemPresent(ref: string, platform = process.platform, exec: MetadataExec = execFileSync): boolean {
  if (typeof ref !== 'string') return false;
  const slash = ref.indexOf('/');
  if (platform !== 'darwin' || slash < 1 || slash === ref.length - 1) return false;
  try {
    exec('security', ['find-generic-password', '-s', ref.slice(0, slash), '-a', ref.slice(slash + 1)], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

export function credentialPresence(
  env: NodeJS.ProcessEnv = process.env,
  hasItem: (ref: string) => boolean = keychainItemPresent
): string {
  const envHasCreds = Boolean(env.ASC_KEY_ID || env.ASC_ISSUER_ID || env.ASC_PRIVATE_KEY ||
    env.ASC_PRIVATE_KEY_KEYCHAIN || env.ASC_PRIVATE_KEY_PATH);
  let shared;
  try {
    shared = envHasCreds ? undefined : readSharedConfig(env);
  } catch {
    return `shared config could not be read. Next: run npx -y ${PACKAGE} setup in a real terminal.`;
  }
  const remedy = `Next: run npx -y ${PACKAGE} setup in a real terminal.`;
  const keyId = env.ASC_KEY_ID ?? shared?.keyId;
  const issuerId = env.ASC_ISSUER_ID ?? shared?.issuerId;
  if (typeof keyId !== 'string' || !keyId || typeof issuerId !== 'string' || !issuerId) {
    return `missing Key ID or Issuer ID. ${remedy}`;
  }
  if (typeof env.ASC_PRIVATE_KEY === 'string' && env.ASC_PRIVATE_KEY) return 'inline key configured; contents were not inspected.';
  const ref = env.ASC_PRIVATE_KEY_KEYCHAIN ?? shared?.privateKeyKeychain;
  if (ref) return hasItem(ref)
    ? 'Keychain item present; key contents were not read.'
    : `Keychain item missing or inaccessible. ${remedy}`;
  const path = env.ASC_PRIVATE_KEY_PATH ?? shared?.privateKeyPath;
  if (path) {
    try {
      accessSync(path, constants.R_OK);
      if (statSync(path).isFile()) return 'key file readable; key contents were not read.';
    } catch { /* Only report availability, never a path or error containing it. */ }
    return `key file missing or unreadable. ${remedy}`;
  }
  return `private key reference missing. ${remedy}`;
}

function updateLine(env: NodeJS.ProcessEnv): string[] {
  const next = newerVersion(VERSION, installChannel(VERSION), env);
  return next ? [`Update: ${next} is out. Next: restart your AI apps; npx starts the new version on its own.`] : [];
}

/** `~/…` for paths under the home folder, so the report stays short. */
const tilde = (path: string, home = homedir()): string =>
  path === home ? '~' : path.startsWith(home + sep) ? `~${path.slice(home.length)}` : path;

/** The projects whose own files may hold Heimdall: the ones the AI apps know, and the current one. */
export function localProjects(cwd = process.cwd()): string[] {
  const roots = new Set(knownProjects().map((p) => p.path));
  const here = projectRoot(cwd);
  if (here !== homedir() && projectClients(here).some((c) => c.targets.some((t) =>
    existsSync(t.kind === 'cli' ? t.localFile ?? '' : t.path)))) roots.add(here);
  return [...roots].sort((a, b) => a.localeCompare(b));
}

/**
 * The per-entry checks for one config file. `project` is the folder a
 * project-level file belongs to; its remedies write back into that project.
 */
function targetLines(client: McpClient, here: Registration[], env: NodeJS.ProcessEnv, indent: string, project?: string): string[] {
  const lines: string[] = [];
  const push = (line: string) => lines.push(indent + line);
  const where = project ? ` --scope=project (run in ${tilde(project)})` : '';
  const register = (specs: string) => `register ${specs} --clients=${client.id}${where}`;
  for (const reg of here) {
    if (reg.name === '*') {
      push('Config could not be read in full. Next: review the client MCP settings, then run doctor again.');
      continue;
    }
    push(`${reg.name}: ${reg.spec ?? 'profile could not be determined'}${reg.pkg ? ` (${reg.pkg})` : ''}`);
    if (isDead(reg)) {
      push(`Unknown profile. Next: run npx -y ${PACKAGE} setup in a real terminal and choose a current profile.`);
    }
    if (!reg.spec) push('Next: review this entry in the client MCP settings.');
    if (reg.pkg && reg.pkg !== PACKAGE) {
      const spec = isDead(reg) ? undefined : reg.spec;
      push(`Package/channel differs from this doctor. Next: run npx -y ${PACKAGE} ${spec ? register(spec) : 'setup in a real terminal'}, then restart the client.`);
    } else if (reg.pkg && !isCurrent(reg)) {
      const spec = isDead(reg) ? undefined : reg.spec;
      push(`Starts by asking npm, so it cannot start without a network. Next: run npx -y ${PACKAGE} ${spec ? register(spec) : 'setup in a real terminal'}, then restart the client.`);
    }
    if (!reg.entry) {
      push('Credential overrides could not be inspected. Next: review this entry in the client MCP settings, then call asc__status in that client.');
    } else if ('envFile' in reg.entry) {
      push('Credentials: envFile not inspected. Next: check its credential references locally, then run asc__status in the client.');
    } else if (reg.entry?.env && typeof reg.entry.env === 'object') {
      const own = reg.entry.env as NodeJS.ProcessEnv;
      if (Object.keys(own).some((k) => k === 'ASC_CONFIG_DIR' || k === 'ASC_KEY_ID' || k === 'ASC_ISSUER_ID' || k.startsWith('ASC_PRIVATE_KEY'))) {
        push(`Credentials for this entry: ${credentialPresence({ ...env, ...own })}`);
      }
    }
  }
  const profiles = here.filter((r) => r.name !== '*' && r.spec !== 'core' && !isDead(r));
  if (profiles.length) {
    const core = here.some((r) => r.spec === 'core');
    const embedded = profiles.every((r) => Array.isArray(r.entry?.args) && r.entry.args.includes('--with-core'));
    push(`ASC-Core: ${core ? 'registered' : embedded ? 'included with --with-core' : 'missing or could not be determined'}.`);
    if (!core && !embedded) {
      const decision = coreDecision(here);
      push(decision.add
        ? `Next: run npx -y ${PACKAGE} ${register(profiles.map((r) => r.spec).filter(Boolean).join(' ') || 'general')}, then restart the client.`
        : `ASC-Core needs review: ${decision.reason}. Next: run setup in a real terminal and read the plan; do not add ASC-Core by hand.`);
    }
    push('Next: restart the client if registration changed; ask it to call asc__status for the live connection check.');
  }
  return lines;
}

/** Each project's files that hold Heimdall entries, keyed by client id. */
function projectSection(projects: string[], env: NodeJS.ProcessEnv): { lines: string[]; clients: Set<string> } {
  const lines: string[] = [];
  const clients = new Set<string>();
  for (const root of projects) {
    const block: string[] = [];
    for (const client of projectClients(root)) {
      const regs = readRegistrations(client, true);
      for (const target of client.targets) {
        const here = regs.filter((r) => r.target === target);
        if (!here.length) continue;
        clients.add(client.id);
        block.push(`  ${target.where} (${client.label}):`, ...targetLines(client, here, env, '    ', root));
      }
    }
    if (block.length) lines.push(`${tilde(root)}:`, ...block);
  }
  return { lines, clients };
}

/** No client CLI is run, including when a config cannot be interpreted. */
export function doctorReport(
  clients: McpClient[] = CLIENTS,
  env: NodeJS.ProcessEnv = process.env,
  projects: string[] = clients === CLIENTS ? localProjects() : [],
): string {
  const lines = [
    'Heimdall doctor',
    `Node: ${process.version}`,
    `Package: @erayendes/asc-mcp ${VERSION}`,
    `Release channel: ${PACKAGE.endsWith('@beta') ? 'beta' : 'stable'}`,
    ...updateLine(env),
    `Credentials: ${credentialPresence(env)}`,
    '',
  ];
  const perProject = projectSection(projects, env);
  let found = false;
  for (const client of clients) {
    const targets = presentTargets(client, true);
    if (!targets.length) continue;
    found = true;
    lines.push(`${client.label}:`);
    const regs = readRegistrations(client, true);
    for (const target of targets) {
      const here = regs.filter((r) => r.target === target);
      lines.push(`  ${target.label ?? target.where}:`);
      lines.push(...targetLines(client, here, env, '    '));
      if (here.length) continue;
      // Claude Desktop shares Claude Code's client id but reads no project file.
      lines.push(perProject.clients.has(client.id) && target.label !== 'Claude Desktop'
        ? '    No global Heimdall entries (Heimdall is set up per project; see Projects below).'
        : `    No Heimdall entries. Next: run npx -y ${PACKAGE} setup in a real terminal and choose this client.`);
    }
  }
  if (!found && !perProject.lines.length) lines.push(`No MCP clients found. Next: run npx -y ${PACKAGE} setup in a real terminal; choose your client or copy the manual config.`);
  if (perProject.lines.length) lines.push('', 'Projects:', ...perProject.lines.map((l) => `  ${l}`));
  lines.push('', 'Local checks only. Credentials were not verified with Apple. For the live check, ask your MCP client to call asc__status.', '', SUPPORT_LINE);
  if (!mogutInstalled(mcpConfigFiles(clients, projects))) lines.push('', MOGUT_LINE);
  return lines.join('\n');
}
