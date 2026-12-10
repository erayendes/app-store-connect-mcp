/**
 * Mogut (the author's other MCP server) can hold an App Store Connect key of its own. When
 * Heimdall has none yet, setup offers that key instead of asking for the .p8 again, then links
 * Mogut to Heimdall's config, as `mogut link-heimdall` does. Read in Mogut's own order:
 * Keychain, ~/.mogut/config.json, ~/.mogut/.env.
 */
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

type Exec = (file: string, args: string[], options: { encoding: 'utf8'; stdio: ['ignore', 'pipe', 'ignore'] }) => string;

interface MogutConfig {
  ascKeyId?: string;
  ascIssuerId?: string;
  ascPrivateKeyPath?: string;
  ascLinkedConfig?: string;
}

export interface MogutKey {
  keyId: string;
  issuerId: string;
  pem: string;
  /** The .p8 Mogut points at, when it keeps a path rather than the key itself. */
  path?: string;
}

const SERVICE = 'com.milowda.credentials';

export const mogutConfigPath = (env: NodeJS.ProcessEnv = process.env): string =>
  env.MOGUT_CONFIG ?? join(env.HOME || homedir(), '.mogut', 'config.json');

function readJson(path: string): MogutConfig | undefined {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as MogutConfig;
  } catch {
    return undefined;
  }
}

function keychain(account: string, exec: Exec): string | undefined {
  // MOGUT_NO_KEYCHAIN is Mogut's own switch for tests and CI.
  if (process.platform !== 'darwin' || process.env.MOGUT_NO_KEYCHAIN === '1') return undefined;
  try {
    const raw = exec('security', ['find-generic-password', '-s', SERVICE, '-a', account, '-w'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    // `security -w` prints a value with a newline as hex; a Key ID can be all hex too, so decode only a PEM.
    const decoded = Buffer.from(raw, 'hex').toString('utf8');
    return (decoded.startsWith('-----BEGIN') ? decoded.trim() : raw) || undefined;
  } catch {
    return undefined;
  }
}

function envFile(env: NodeJS.ProcessEnv): Record<string, string> {
  const out: Record<string, string> = {};
  let text = '';
  try {
    text = readFileSync(env.MOGUT_ENV_FILE ?? join(homedir(), '.mogut', '.env'), 'utf8');
  } catch {
    return out;
  }
  for (const line of text.split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line);
    if (!m?.[1]) continue;
    const raw = (m[2] ?? '').trim();
    let value = raw.replace(/^["']|["']$/g, '');
    // Mogut's setup writes JSON.stringify(value), so a quoted PEM carries \n escapes.
    if (raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"')) {
      try {
        value = String(JSON.parse(raw));
      } catch {
        // hand-written line: the plain strip stands
      }
    }
    out[m[1]] = value;
  }
  return out;
}

/** The key Mogut signs with, or undefined when it has none, has only part of one, or already uses Heimdall's. */
export function findMogutKey(env: NodeJS.ProcessEnv = process.env, exec: Exec = execFileSync as Exec): MogutKey | undefined {
  const cfg = readJson(mogutConfigPath(env)) ?? {};
  if (cfg.ascLinkedConfig) return undefined;
  const file = envFile(env);
  let path: string | undefined;
  const fromPath = (): string | undefined => {
    if (!cfg.ascPrivateKeyPath) return undefined;
    try {
      const pem = readFileSync(cfg.ascPrivateKeyPath, 'utf8').trim();
      path = cfg.ascPrivateKeyPath;
      return pem;
    } catch {
      return undefined;
    }
  };
  const keyId = keychain('asc-key-id', exec) ?? cfg.ascKeyId ?? env.MOGUT_ASC_KEY_ID ?? file.MOGUT_ASC_KEY_ID;
  const issuerId = keychain('asc-issuer-id', exec) ?? cfg.ascIssuerId ?? env.MOGUT_ASC_ISSUER_ID ?? file.MOGUT_ASC_ISSUER_ID;
  const pem = keychain('asc-key', exec) ?? fromPath() ?? env.MOGUT_ASC_KEY ?? file.MOGUT_ASC_KEY;
  if (!keyId || !issuerId || !pem?.includes('PRIVATE KEY')) return undefined;
  return { keyId: keyId.trim(), issuerId: issuerId.trim(), pem: pem.trim(), ...(path ? { path } : {}) };
}

/**
 * Point Mogut at Heimdall's config so both sign with the one key. Mogut's own copy stays, unused
 * while linked; `mogut unlink` goes back to it. False when Mogut's config cannot be read.
 */
export function linkMogut(heimdallConfig: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const path = mogutConfigPath(env);
  let cfg: MogutConfig = {};
  try {
    cfg = JSON.parse(readFileSync(path, 'utf8')) as MogutConfig;
  } catch (err) {
    // A missing file is a fresh config; a corrupt one is Mogut's to fix, not ours to overwrite.
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') return false;
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify({ ...cfg, ascLinkedConfig: heimdallConfig }, null, 2) + '\n', { mode: 0o600 });
  chmodSync(path, 0o600);
  return true;
}
