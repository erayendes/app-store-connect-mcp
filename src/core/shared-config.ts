/**
 * One credential entry shared by every profile. `setup` writes it;
 * loadConfig falls back to it whenever the environment carries nothing. The
 * private key itself never lives in this file — on macOS it sits in the
 * Keychain and the file only holds the reference; elsewhere the file points
 * at the .p8 on disk.
 */
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { PACKAGE } from '../clients.js';

export interface SharedConfig {
  keyId: string;
  issuerId: string;
  /** "service/account" Keychain reference (macOS). */
  privateKeyKeychain?: string;
  /** Absolute path to the .p8 (non-macOS fallback). */
  privateKeyPath?: string;
  /**
   * The In-App Purchase key that signs offers: a different key from the one
   * above, from the same account, so it shares `issuerId`.
   */
  iapKeyId?: string;
  iapPrivateKeyKeychain?: string;
  iapPrivateKeyPath?: string;
  vendorNumber?: string;
  bundleId?: string;
  appAppleId?: number;
  environment?: 'Sandbox' | 'Production';
  /**
   * How careful every profile is with changes, asked by setup: ask before
   * risky ones (`strong`, the default), before every one (`all`), or change
   * nothing (`readOnly`). Flags and env still win.
   */
  writeMode?: WriteMode;
  /** Review reply drafts follow these; ASC_REVIEWS_* env still wins. */
  reviewsBrand?: ReviewsBrand;
}

export type WriteMode = 'strong' | 'all' | 'readOnly';
export interface ReviewsBrand {
  voice?: string;
  bannedPhrases?: string[];
  supportUrl?: string;
}

export function sharedConfigDir(env: NodeJS.ProcessEnv = process.env): string {
  return env.ASC_CONFIG_DIR ?? join(homedir(), '.config', 'asc-mcp');
}

/** Where the audit log, failure log and report cache live. ASC_STATE_DIR moves them; tests do. */
export function stateDir(env: NodeJS.ProcessEnv = process.env): string {
  return env.ASC_STATE_DIR || sharedConfigDir(env);
}

export function sharedConfigPath(env: NodeJS.ProcessEnv = process.env): string {
  return join(sharedConfigDir(env), 'config.json');
}

/** Returns undefined when the file is absent; throws only on a corrupt file. */
export function readSharedConfig(env: NodeJS.ProcessEnv = process.env): SharedConfig | undefined {
  let raw: string;
  try {
    raw = readFileSync(sharedConfigPath(env), 'utf8');
  } catch {
    return undefined;
  }
  try {
    const parsed = JSON.parse(raw) as SharedConfig;
    return parsed.keyId && parsed.issuerId ? parsed : undefined;
  } catch {
    throw new Error(
      `${sharedConfigPath(env)} is not valid JSON. Re-run "npx -y ${PACKAGE} setup" ` +
        `or delete the file.`
    );
  }
}

export function writeSharedConfig(config: SharedConfig, env: NodeJS.ProcessEnv = process.env): string {
  const dir = sharedConfigDir(env);
  mkdirSync(dir, { recursive: true });
  const path = sharedConfigPath(env);
  writeFileSync(path, JSON.stringify(config, null, 2) + '\n');
  // Not secret material, but account identifiers still deserve owner-only.
  chmodSync(path, 0o600);
  return path;
}
