/**
 * Notarization: the same key on another host, a file that goes to Amazon with
 * credentials Apple hands out, and a log whose messages need a way out.
 */
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { executeNotaryTool, notaryClient, notaryDialog, notaryFixFor, notaryPreviewArgs, signS3 } from '../src/tools/notary.js';
import { AscHttpClient } from '../src/core/http.js';
import { AscApiError } from '../src/core/errors.js';

const ID = '2efe2717-52ef-43a5-96dc-0797e4ca1041';
const zip = Buffer.concat([Buffer.from('PK\u0003\u0004', 'latin1'), Buffer.alloc(3 * 1024 * 1024, 7)]);
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');
let dir: string;
beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'heimdall-notary-')); });
afterEach(async () => { await rm(dir, { recursive: true, force: true }); vi.unstubAllGlobals(); });
const put = async (name: string, bytes: Buffer) => { const p = join(dir, name); await writeFile(p, bytes); return p; };

const opened = { data: { id: ID, attributes: { awsAccessKeyId: 'AK', awsSecretAccessKey: 'SECRET', awsSessionToken: 'TOKEN', bucket: 'notary-bucket', object: 'prod/a b+c' } } };
function apple(o: { statuses?: string[]; log?: unknown; logFails?: boolean; opened?: unknown; history?: any[] } = {}) {
  const posts: any[] = [];
  const statuses = [...(o.statuses ?? ['Accepted'])];
  return { posts, http: {
    request: async (_m: string, path: string, opts: any) => { posts.push({ path, body: opts.body }); return o.opened ?? opened; },
    get: async (path: string) => {
      if (path.endsWith('/logs')) return { data: { attributes: { developerLogUrl: 'https://logs.s3.amazonaws.com/x' } } };
      if (path === '/notary/v2/submissions') return { data: o.history ?? [] };
      return { data: { id: ID, attributes: { name: 'App.zip', createdDate: '2026-12-28T00:00:00Z', status: statuses.length > 1 ? statuses.shift() : statuses[0] } } };
    },
    downloadAsset: async () => { if (o.logFails) throw new Error('gone'); return Buffer.from(JSON.stringify(o.log ?? { issues: null })); },
  } as never };
}

describe('notary__submit', () => {
  let s3: Server; let origin: string; let answer: { code: number; body: string };
  let got: { method?: string; url?: string; headers: Record<string, any>; body: Buffer } | undefined;
  beforeEach(async () => {
    got = undefined; answer = { code: 200, body: '' };
    s3 = createServer((req, res) => {
      const parts: Buffer[] = [];
      req.on('data', (d) => parts.push(d));
      req.on('end', () => { got = { method: req.method, url: req.url, headers: req.headers, body: Buffer.concat(parts) }; res.writeHead(answer.code); res.end(answer.body); });
    });
    await new Promise<void>((r) => s3.listen(0, '127.0.0.1', r));
    origin = `http://127.0.0.1:${(s3.address() as AddressInfo).port}`;
  });
  afterEach(() => new Promise<void>((r) => { s3.close(() => r()); }));

  it('uploads the exact bytes, signed with Apple’s temporary credentials', async () => {
    const file_path = await put('App.zip', zip);
    const { http, posts } = apple();
    const res: any = await executeNotaryTool('notary__submit', { file_path }, { http, s3Origin: origin });
    expect(posts).toEqual([{ path: '/notary/v2/submissions', body: { submissionName: 'App.zip', sha256: sha(zip) } }]);
    expect(got!.method).toBe('PUT');
    expect(got!.url).toBe('/prod/a%20b%2Bc');
    expect(got!.body.equals(zip)).toBe(true);
    expect(got!.headers).toMatchObject({ 'content-length': String(zip.length), 'x-amz-content-sha256': sha(zip), 'x-amz-security-token': 'TOKEN' });
    expect(got!.headers.authorization).toMatch(/Credential=AK\/\d{8}\/us-west-2\/s3\/aws4_request/);
    expect(res).toMatchObject({ submissionId: ID, status: 'In Progress' });
    expect(JSON.stringify(res)).not.toMatch(/SECRET|TOKEN/);
  });

  it('reads a refusal that comes before the file is sent', async () => {
    s3.removeAllListeners('request');
    s3.on('checkContinue', (_req, res) => { res.writeHead(403, { connection: 'close' }); res.end('<Error><Message>Token expired</Message></Error>'); });
    const file_path = await put('App.zip', Buffer.concat([zip, Buffer.alloc(20 * 1024 * 1024)]));
    await expect(executeNotaryTool('notary__submit', { file_path }, { http: apple().http, s3Origin: origin })).rejects.toThrow(/Token expired/);
  });

  it('answers while a long upload goes on, and status follows it to the end', async () => {
    let release = () => {};
    s3.removeAllListeners('request');
    s3.on('request', (req, res) => { req.resume(); release = () => res.end(); });
    const { http } = apple({ statuses: ['In Progress'] });
    const call = new AbortController();
    const res: any = await executeNotaryTool('notary__submit', { file_path: await put('App.zip', zip) }, { http, s3Origin: origin, uploadWaitMs: 200, signal: call.signal });
    expect(res).toMatchObject({ uploaded: false, submissionId: ID, next: expect.stringMatching(/Still uploading.*Do not submit/) });
    call.abort(); // The answered call can no longer stop it.
    const check = () => executeNotaryTool('notary__status', { submission_id: ID }, { http }) as Promise<any>;
    expect((await check()).next).toMatch(/Still uploading/);
    release();
    await vi.waitFor(async () => expect((await check()).next).toMatch(/Apple is still checking/));
  });

  it('does not call a fully sent file lost when the answer never came', async () => {
    s3.removeAllListeners('request');
    s3.on('request', (req) => { req.resume(); req.on('end', () => req.socket.destroy()); });
    await expect(executeNotaryTool('notary__submit', { file_path: await put('App.zip', zip) }, { http: apple().http, s3Origin: origin }))
      .rejects.toThrow(/was sent, but.*notary__status/);
  });

  it('opens nothing at Apple when the call was cancelled first', async () => {
    const { http, posts } = apple();
    await expect(executeNotaryTool('notary__submit', { file_path: await put('App.zip', zip) }, { http, s3Origin: origin, signal: AbortSignal.abort() })).rejects.toThrow(/cancelled/);
    expect(posts).toEqual([]);
  });

  it('says a failed upload left an empty notarization behind', async () => {
    answer = { code: 403, body: '<Error><Code>AccessDenied</Code><Message>Access Denied</Message></Error>' };
    const file_path = await put('App.zip', zip);
    await expect(executeNotaryTool('notary__submit', { file_path }, { http: apple().http, s3Origin: origin }))
      .rejects.toThrow(/Access Denied.*will never finish.*notary__submit again/);
  });

  it('refuses other files, folders, changed files and odd upload addresses before sending bytes', async () => {
    const run = (file_path: string, ctx = {}, a = apple()) => ({ a, p: executeNotaryTool('notary__submit', { file_path }, { http: a.http, s3Origin: origin, ...ctx }) });
    for (const [path, says] of [
      [await put('notes.txt', Buffer.alloc(600, 65)), /only zip, dmg and pkg/],
      [join(dir, 'missing.zip'), /no file at/],
      ['App.zip', /absolute path/],
    ] as const) {
      const { a, p } = run(path);
      await expect(p).rejects.toThrow(says);
      expect(a.posts).toEqual([]);
    }
    await mkdir(join(dir, 'My.app'));
    await expect(run(join(dir, 'My.app')).p).rejects.toThrow(/ditto/);
    const ok = await put('App.zip', zip);
    const changed = run(ok, { approvedPlanFingerprint: 'other' });
    await expect(changed.p).rejects.toThrow(/changed after you approved/);
    expect(changed.a.posts).toEqual([]);
    const evil = structuredClone(opened); evil.data.attributes.bucket = 'evil.example/x';
    await expect(run(ok, {}, apple({ opened: evil })).p).rejects.toThrow(/does not recognize/);
    expect(got).toBeUndefined();
  });

  it('keeps to ASC_UPLOAD_DIR and sends nothing on a dry run', async () => {
    const file_path = await put('App.zip', zip);
    const { http, posts } = apple();
    await expect(executeNotaryTool('notary__submit', { file_path }, { http, uploadPolicy: { allowedDirs: ['/nowhere'] } })).rejects.toThrow(/outside ASC_UPLOAD_DIR/);
    expect(await executeNotaryTool('notary__submit', { file_path }, { http, dryRun: true })).toMatchObject({ dryRun: true });
    expect(posts).toEqual([]);
  });

  it('takes a disk image by its trailer, and names the file and its size when asking', async () => {
    const dmg = Buffer.alloc(4096); dmg.write('koly', dmg.length - 512, 'latin1');
    const shown = await notaryPreviewArgs({ file_path: await put('App.dmg', dmg) });
    expect(shown).toMatchObject({ size: '4 KB', planFingerprint: sha(dmg) });
    expect(notaryDialog(shown).title).toBe('Send App.dmg to Apple for notarization?');
  });
});

describe('signS3', () => {
  it('matches the PUT example in Amazon’s Signature Version 4 documentation', () => {
    const headers = signS3({
      method: 'PUT', host: 'examplebucket.s3.amazonaws.com', path: '/test%24file.text', region: 'us-east-1',
      headers: { date: 'Fri, 24 May 2013 00:00:00 GMT', 'x-amz-storage-class': 'REDUCED_REDUNDANCY' },
      sha256: '44ce7dd67c959e0d3524ffac1771dfbba87d2b6b4b4e99e42034a8b803f8b072', now: new Date('2013-05-24T00:00:00Z'),
    }, { accessKeyId: 'AKIAIOSFODNN7EXAMPLE', secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY' });
    expect(headers.authorization).toMatch(/Signature=98ad721746da40c64f1a55b78f14c238d841ea1380cd77a1b5971af0ece108bd$/);
  });
});

describe('notary__status', () => {
  const run = (o: Parameters<typeof apple>[0], args = {}) =>
    executeNotaryTool('notary__status', { submission_id: ID, ...args }, { http: apple(o).http, sleep: async () => {} }) as Promise<any>;

  it('names each problem with its file and its fix', async () => {
    const res = await run({ statuses: ['Invalid'], log: { statusSummary: 'Archive contains critical validation errors', issues: [
      { severity: 'error', path: 'App.zip/App.app/Contents/MacOS/App', architecture: 'arm64', message: 'The executable does not have the hardened runtime enabled.', docUrl: 'https://developer.apple.com/x' },
      { severity: 'error', path: 'App.zip/App.app/helper', message: 'Something new.' },
    ] } });
    expect(res).toMatchObject({ status: 'Invalid', finished: true, issueCount: 2, summary: 'Archive contains critical validation errors' });
    expect(res.issues[0]).toMatchObject({ path: 'App.zip/App.app/Contents/MacOS/App', fix: expect.stringMatching(/--options runtime/) });
    expect(res.issues[1]).not.toHaveProperty('fix');
  });

  it.each([
    ['The signature does not include a secure timestamp.', /--timestamp/],
    ['The executable requests the com.apple.security.get-task-allow entitlement.', /debug build/],
    ['The binary is not signed with a valid Developer ID certificate.', /Developer ID Application/],
    ['The binary is not signed.', /Sign this file/],
    ['The signature of the binary is invalid.', /changed after it was signed/],
  ])('%s', (message, fix) => { expect(notaryFixFor(message)).toMatch(fix); });

  it('waits when asked, and otherwise says to call again', async () => {
    expect(await run({ statuses: ['In Progress', 'Accepted'] }, { max_minutes: 1 })).toMatchObject({ status: 'Accepted', next: expect.stringMatching(/stapler/) });
    expect(await run({ statuses: ['In Progress'] })).toMatchObject({ finished: false, next: expect.stringMatching(/again/) });
  });

  it('does not call an unknown status finished, and shows errors before warnings', async () => {
    expect(await run({ statuses: ['Paused'] })).toMatchObject({ finished: false, next: expect.stringMatching(/does not know/) });
    const issues = [...Array(60).fill({ severity: 'warning', message: 'w' }), { severity: 'error', message: 'e' }];
    const res = await run({ statuses: ['Invalid'], log: { issues } });
    expect(res.issues[0].severity).toBe('error');
    expect(res.note).toMatch(/50 of 61/);
  });

  it('keeps the result when the log cannot be read, and refuses a malformed ID', async () => {
    expect(await run({ statuses: ['Accepted'], logFails: true })).toMatchObject({ status: 'Accepted', finished: true, note: expect.stringMatching(/could not be read/) });
    await expect(run({}, { submission_id: '../x' })).rejects.toThrow(/notary__history/);
  });
});

it('notary__history puts the newest first and says how many there are', async () => {
  const row = (id: string, createdDate: string) => ({ id, attributes: { name: `${id}.zip`, createdDate, status: 'Accepted' } });
  const res: any = await executeNotaryTool('notary__history', { limit: 1 }, { http: apple({ history: [row('a', '2026-01-01'), row('b', '2026-02-01')] }).http });
  expect(res).toEqual({ submissions: [{ submissionId: 'b', name: 'b.zip', createdDate: '2026-02-01', status: 'Accepted' }], total: 2 });
});

it('downloads from Amazon only when the caller names it, and never with our token', async () => {
  const seen: any[] = [];
  vi.stubGlobal('fetch', vi.fn(async (_u: unknown, init: any) => { seen.push(init); return new Response('{}'); }));
  const client = new AscHttpClient({ getToken: () => 'secret' } as never);
  await expect(client.downloadAsset('https://x.s3.amazonaws.com/l')).rejects.toThrow(/Refusing/);
  await client.downloadAsset('https://x.s3.amazonaws.com/l', 1024, /\.amazonaws\.com$/);
  await expect(client.downloadAsset('https://evil.example/l', 1024, /\.amazonaws\.com$/)).rejects.toThrow(/Refusing/);
  expect(seen).toHaveLength(1);
  expect(JSON.stringify(seen)).not.toMatch(/secret|Authorization/);
});

it('a team that never notarized anything has an empty history, not an error', async () => {
  const http = { get: async () => { throw new AscApiError('Not Found', 404); } } as never;
  expect(await executeNotaryTool('notary__history', {}, { http })).toEqual({ submissions: [], total: 0 });
});

describe('the Notary API client', () => {
  it('reads the answers Apple labels application/octet-stream', async () => {
    const row = { id: ID, attributes: { name: 'App.zip', createdDate: '2026-12-28T00:00:00Z', status: 'Accepted' } };
    const fetched = vi.fn(async (_url: URL | string) => new Response(JSON.stringify({ data: [row] }), { headers: { 'content-type': 'application/octet-stream' } }));
    vi.stubGlobal('fetch', fetched);
    const res: any = await executeNotaryTool('notary__history', {}, { http: notaryClient({ getToken: async () => 't' } as never) });
    expect(res).toMatchObject({ total: 1, submissions: [{ submissionId: ID, status: 'Accepted' }] });
    expect(new URL(String(fetched.mock.calls[0][0])).host).toBe('appstoreconnect.apple.com');
  });
});
