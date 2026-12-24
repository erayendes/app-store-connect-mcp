import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync, spawn } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const BIN = resolve(import.meta.dirname, '../dist/index.js');
const STOREKIT_LIB = '/@apple/app-store-server-library/';

/** Runs the built binary with a module hook that logs every file it loads. */
describe('lazy loading', () => {
  let dir: string;
  let preload: string;
  let env: NodeJS.ProcessEnv;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'asc-lazy-'));
    const hook = join(dir, 'hook.mjs');
    writeFileSync(hook, `import { appendFileSync } from 'node:fs';
export async function load(url, context, nextLoad) {
  appendFileSync(process.env.ASC_LOAD_LOG, url + '\\n');
  return nextLoad(url, context);
}
`);
    const register = join(dir, 'register.mjs');
    writeFileSync(register, `import { register } from 'node:module';
register(${JSON.stringify(pathToFileURL(hook).href)});
`);
    preload = pathToFileURL(register).href;

    const key = join(dir, 'test.p8');
    writeFileSync(key, generateKeyPairSync('ec', {
      namedCurve: 'P-256',
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    }).privateKey);
    env = {
      PATH: process.env.PATH,
      HOME: dir,
      USERPROFILE: dir,
      ASC_CONFIG_DIR: dir,
      ASC_KEY_ID: 'TESTKEY123',
      ASC_ISSUER_ID: '00000000-0000-0000-0000-000000000000',
      ASC_PRIVATE_KEY_PATH: key,
      // Sandbox plus a bundle ID: no app lookup, so no call leaves the machine.
      ASC_BUNDLE_ID: 'com.example.app',
      ASC_ENVIRONMENT: 'Sandbox',
      ASC_NO_UPDATE_CHECK: '1',
      HEIMDALL_TELEMETRY: '0',
    };
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const loaded = (log: string, part: string) =>
    readFileSync(log, 'utf8').split('\n').some((url) => url.includes(part));

  /** Starts a profile, initializes it and hands back a way to send requests. */
  async function start(profile: string) {
    const log = join(dir, `${profile.replace(':', '-')}.log`);
    const child = spawn(process.execPath, ['--import', preload, BIN, profile], {
      env: { ...env, ASC_LOAD_LOG: log },
      stdio: ['pipe', 'pipe', 'ignore'],
    });
    const waiting = new Map<number, (result: any) => void>();
    let buffer = '';
    let id = 0;
    child.stdout.on('data', (chunk) => {
      const lines = (buffer += chunk).split('\n');
      buffer = lines.pop()!;
      for (const line of lines) {
        const message = JSON.parse(line);
        waiting.get(message.id)?.(message.result);
      }
    });
    const send = (message: object) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
    const request = (method: string, params: object = {}) =>
      new Promise<any>((done) => {
        waiting.set(++id, done);
        send({ id, method, params });
      });
    await request('initialize', {
      protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'lazy-loading-test', version: '1.0' },
    });
    send({ method: 'notifications/initialized' });
    return { log, request, stop: () => child.kill() };
  }

  it('answers --version without the server, the catalog or the StoreKit library', () => {
    const log = join(dir, 'version.log');
    const out = execFileSync(process.execPath, ['--import', preload, BIN, '--version'], {
      env: { ...env, ASC_LOAD_LOG: log }, encoding: 'utf8',
    });
    expect(out.trim()).toMatch(/^\d+\.\d+\.\d+/);
    expect(loaded(log, '/dist/index.js')).toBe(true);
    expect(loaded(log, '/dist/server.js')).toBe(false);
    expect(loaded(log, '/dist/generated/operations.js')).toBe(false);
    expect(loaded(log, STOREKIT_LIB)).toBe(false);
  }, 30_000);

  it('serves a profile without StoreKit tools without loading the StoreKit library', async () => {
    const server = await start('webhooks');
    try {
      const { tools } = await server.request('tools/list');
      expect(tools.length).toBeGreaterThan(0);
      expect(loaded(server.log, '/dist/server.js')).toBe(true);
      expect(loaded(server.log, STOREKIT_LIB)).toBe(false);
    } finally {
      server.stop();
    }
  }, 30_000);

  it('lists the StoreKit tools without the library and loads it on the first call', async () => {
    const server = await start('monetization:transactions');
    try {
      const { tools } = await server.request('tools/list');
      expect(tools.map((t: any) => t.name)).toContain('storekit__get_transaction_info');
      expect(loaded(server.log, STOREKIT_LIB)).toBe(false);

      // Refused after the client is built and before any request is sent.
      const result = await server.request('tools/call', {
        name: 'storekit__get_retention_messaging', arguments: { product_id: 'com.example.pro' },
      });
      expect(result.content[0].text).toContain('needs both product_id and locale');
      expect(loaded(server.log, STOREKIT_LIB)).toBe(true);
    } finally {
      server.stop();
    }
  }, 30_000);
});
