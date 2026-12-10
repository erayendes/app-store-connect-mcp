import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findMogutKey, linkMogut } from '../src/core/mogut-key.js';

const PEM = '-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----';
const ISSUER = '57246e4f-1a2b-4c3d-9e8f-0123456789ab';
const none = (() => { throw new Error('no entry'); }) as never;

let dir: string;
let env: NodeJS.ProcessEnv;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'mogut-key-'));
  env = { MOGUT_CONFIG: join(dir, 'config.json'), MOGUT_ENV_FILE: join(dir, '.env') };
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('findMogutKey', () => {
  it('reads the ids from the config and the key from the .p8 it points at', () => {
    writeFileSync(join(dir, 'k.p8'), `${PEM}\n`);
    writeFileSync(env.MOGUT_CONFIG!, JSON.stringify({ ascKeyId: 'ABC1234567', ascIssuerId: ISSUER, ascPrivateKeyPath: join(dir, 'k.p8') }));
    expect(findMogutKey(env, none)).toEqual({ keyId: 'ABC1234567', issuerId: ISSUER, pem: PEM, path: join(dir, 'k.p8') });
  });

  it('reads a JSON-quoted key from the .env file', () => {
    writeFileSync(env.MOGUT_ENV_FILE!, `MOGUT_ASC_KEY_ID=ABC1234567\nMOGUT_ASC_ISSUER_ID="${ISSUER}"\nMOGUT_ASC_KEY=${JSON.stringify(PEM)}\n`);
    expect(findMogutKey(env, none)).toEqual({ keyId: 'ABC1234567', issuerId: ISSUER, pem: PEM });
  });

  it('offers nothing when Mogut already uses Heimdall, or holds only part of a key', () => {
    writeFileSync(env.MOGUT_ENV_FILE!, `MOGUT_ASC_KEY_ID=ABC1234567\nMOGUT_ASC_ISSUER_ID=${ISSUER}\nMOGUT_ASC_KEY=${JSON.stringify(PEM)}\n`);
    writeFileSync(env.MOGUT_CONFIG!, JSON.stringify({ ascLinkedConfig: '/x/config.json' }));
    expect(findMogutKey(env, none)).toBeUndefined();
    writeFileSync(env.MOGUT_CONFIG!, '{}');
    writeFileSync(env.MOGUT_ENV_FILE!, `MOGUT_ASC_KEY_ID=ABC1234567\nMOGUT_ASC_KEY=${JSON.stringify(PEM)}\n`);
    expect(findMogutKey(env, none)).toBeUndefined();
  });

  it.skipIf(process.platform !== 'darwin')('decodes a hex PEM from the Keychain, but not a Key ID that happens to be hex', () => {
    const values: Record<string, string> = {
      'asc-key': Buffer.from(PEM).toString('hex'),
      'asc-key-id': 'ABCDEF1234',
      'asc-issuer-id': ISSUER,
    };
    const exec = ((_f: string, args: string[]) => values[args[args.indexOf('-a') + 1]!]) as never;
    expect(findMogutKey(env, exec)).toEqual({ keyId: 'ABCDEF1234', issuerId: ISSUER, pem: PEM });
  });
});

describe('linkMogut', () => {
  it("adds the link and keeps Mogut's other settings", () => {
    writeFileSync(env.MOGUT_CONFIG!, JSON.stringify({ ascVendorNumber: '123' }));
    expect(linkMogut('/h/config.json', env)).toBe(true);
    expect(JSON.parse(readFileSync(env.MOGUT_CONFIG!, 'utf8'))).toEqual({ ascVendorNumber: '123', ascLinkedConfig: '/h/config.json' });
    if (process.platform !== 'win32') expect(statSync(env.MOGUT_CONFIG!).mode & 0o777).toBe(0o600);
  });

  it('creates a missing config, and leaves a corrupt one alone', () => {
    expect(linkMogut('/h/config.json', { MOGUT_CONFIG: join(dir, 'new', 'config.json') })).toBe(true);
    writeFileSync(env.MOGUT_CONFIG!, '{not json');
    expect(linkMogut('/h/config.json', env)).toBe(false);
    expect(readFileSync(env.MOGUT_CONFIG!, 'utf8')).toBe('{not json');
  });
});

describe('mogutLinkLine', () => {
  it("names Mogut's config as the file that now points to Heimdall's", async () => {
    const { mogutLinkLine } = await import('../src/setup.js');
    process.env.MOGUT_CONFIG = env.MOGUT_CONFIG;
    try {
      expect(mogutLinkLine('/h/config.json')).toBe(
        `✓ Mogut now uses this key too: ${env.MOGUT_CONFIG} points to Heimdall's config. Mogut's own copy stays unused; "mogut unlink" goes back to it.`
      );
      expect(JSON.parse(readFileSync(env.MOGUT_CONFIG!, 'utf8')).ascLinkedConfig).toBe('/h/config.json');
    } finally {
      delete process.env.MOGUT_CONFIG;
    }
  });
});
