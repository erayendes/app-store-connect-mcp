import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync, spawn } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const BIN = resolve(ROOT, 'dist/index.js');

/**
 * Uses `module.register()` (available on Node >= 20.6, matching our >= 20.19
 * engine floor across Linux, macOS, and Windows) to record every loaded file
 * URL in a child process and assert that full-catalog modules stay unloaded.
 */
function writeLoadTracker(dir: string): { preload: string; loaderUrl: string } {
  const loaderPath = join(dir, 'track-loader.mjs');
  const preloadPath = join(dir, 'track-preload.mjs');

  writeFileSync(
    loaderPath,
    `import { appendFileSync } from 'node:fs';
export async function load(url, context, nextLoad) {
  if (url.startsWith('file://') && process.env.ASC_LOAD_LOG) {
    appendFileSync(process.env.ASC_LOAD_LOG, url + '\\n');
  }
  return nextLoad(url, context);
}
`
  );

  writeFileSync(
    preloadPath,
    `import { register } from 'node:module';
register(${JSON.stringify(pathToFileURL(loaderPath).href)});
`
  );

  return { preload: preloadPath, loaderUrl: pathToFileURL(loaderPath).href };
}

function readLoadedPaths(logFile: string): string[] {
  try {
    return readFileSync(logFile, 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

describe('lazy catalog and CLI loading', () => {
  let tmpDir: string;
  let keyPath: string;
  let preload: string;
  let baseEnv: NodeJS.ProcessEnv;

  beforeAll(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'asc-lazy-catalog-'));
    keyPath = join(tmpDir, 'test.p8');
    const { privateKey } = generateKeyPairSync('ec', {
      namedCurve: 'P-256',
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });
    writeFileSync(keyPath, privateKey);
    preload = writeLoadTracker(tmpDir).preload;
    baseEnv = {
      ...process.env,
      ASC_KEY_ID: 'TESTKEY123',
      ASC_ISSUER_ID: '00000000-0000-0000-0000-000000000000',
      ASC_PRIVATE_KEY_PATH: keyPath,
      HEIMDALL_TELEMETRY: '0',
    };
  });

  afterAll(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('does not load server.js, operations.js, or body-schemas.js for --version', () => {
    const logFile = join(tmpDir, 'version.log');
    const out = execFileSync(process.execPath, ['--import', pathToFileURL(preload).href, BIN, '--version'], {
      env: { ...baseEnv, ASC_LOAD_LOG: logFile },
      encoding: 'utf8',
    });

    expect(out.trim()).toMatch(/^\d+\.\d+\.\d+/);
    const loaded = readLoadedPaths(logFile);
    expect(loaded.some((u) => u.endsWith('/dist/generated/catalog-meta.js'))).toBe(true);
    expect(loaded.some((u) => u.endsWith('/dist/server.js'))).toBe(false);
    expect(loaded.some((u) => u.endsWith('/dist/generated/operations.js'))).toBe(false);
    expect(loaded.some((u) => u.endsWith('/dist/generated/body-schemas.js'))).toBe(false);
  });

  for (const profile of ['webhooks', 'distribution'] as const) {
    it(`does not load full operations.js or body-schemas.js when starting "${profile}"`, async () => {
      const logFile = join(tmpDir, `${profile}.log`);

      const toolsCount = await new Promise<number>((resolvePromise, rejectPromise) => {
        const child = spawn(process.execPath, ['--import', pathToFileURL(preload).href, BIN, profile], {
          env: { ...baseEnv, ASC_LOAD_LOG: logFile },
          stdio: ['pipe', 'pipe', 'pipe'],
        });

        let stdout = '';
        let stderr = '';
        let sentList = false;
        const timeout = setTimeout(() => {
          child.kill();
          rejectPromise(new Error(`Timed out waiting for ${profile} server.\nstderr: ${stderr}`));
        }, 10_000);

        child.stderr.on('data', (chunk) => {
          stderr += chunk.toString();
        });

        child.stdout.on('data', (chunk) => {
          stdout += chunk.toString();
          const lines = stdout.split('\n');
          stdout = lines.pop() ?? '';
          for (const line of lines) {
            if (!line.trim()) continue;
            let msg: any;
            try {
              msg = JSON.parse(line);
            } catch {
              continue;
            }
            if (msg.id === 1 && !sentList) {
              sentList = true;
              child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
              child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) + '\n');
            } else if (msg.id === 2) {
              clearTimeout(timeout);
              const count = msg.result?.tools?.length ?? 0;
              child.kill();
              resolvePromise(count);
              return;
            }
          }
        });

        child.stdin.write(
          JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: {
              protocolVersion: '2024-11-05',
              capabilities: {},
              clientInfo: { name: 'lazy-catalog-test', version: '1.0' },
            },
          }) + '\n'
        );
      });

      expect(toolsCount).toBeGreaterThan(0);

      const loaded = readLoadedPaths(logFile);
      expect(loaded.some((u) => u.endsWith(`/dist/generated/profiles/${profile}.js`))).toBe(true);
      expect(loaded.some((u) => u.endsWith('/dist/generated/operations.js'))).toBe(false);
      expect(loaded.some((u) => u.endsWith('/dist/generated/body-schemas.js'))).toBe(false);
    });
  }
});
