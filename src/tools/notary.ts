/**
 * Notarizing a Mac app sold outside the App Store.
 *
 * Apple's Notary API takes the same key as App Store Connect but lives on
 * another host, and the file itself goes to an Amazon S3 bucket with temporary
 * credentials from the first call. Without these tools an agent has to leave
 * for `xcrun notarytool` and keep the key in a second place. Signing before and
 * stapling after stay on the Mac.
 *
 * Source: https://developer.apple.com/documentation/notaryapi/submitting-software-for-notarization-over-the-web
 */
import { createHash, createHmac } from 'node:crypto';
import { constants } from 'node:fs';
import { open, realpath, type FileHandle } from 'node:fs/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { basename, isAbsolute } from 'node:path';
import type { McpToolDefinition } from '../core/registry.js';
import { AscHttpClient, type HttpOptions } from '../core/http.js';
import type { TokenProvider } from '../core/jwt.js';
import { AscApiError } from '../core/errors.js';
import type { DialogText } from '../core/native-confirm.js';
import { assertUploadPathAllowed, type UploadPathPolicy } from './screenshots.js';
import type { Progress } from './testflight.js';

const NOTARY_BASE_URL = 'https://appstoreconnect.apple.com';

/** Same key as App Store Connect, another host. */
export const notaryClient = (tokens: TokenProvider, opts: HttpOptions = {}): AscHttpClient =>
  new AscHttpClient(tokens, { ...opts, baseUrl: opts.baseUrl ?? NOTARY_BASE_URL, alwaysJson: true });

const SUBMISSIONS = '/notary/v2/submissions';
/** Where Apple's notary bucket lives; S3 refuses a signature made for another region. */
const S3_REGION = 'us-west-2';
// shortcut: one PUT, so S3's 5 GB limit for it applies; use a multipart upload if larger files are asked for.
const MAX_BYTES = 5 * 1024 ** 3;
const CHUNK_BYTES = 1024 * 1024;
const POLL_MS = 15_000;
const MAX_WAIT_MINUTES = 15;
const MAX_ISSUES = 50;
/** Many clients give up on a call after 60 seconds, so a longer upload goes on behind the answer. */
const UPLOAD_WAIT_MS = 45_000;
const CONTINUE_WAIT_MS = 3_000;

/** Uploads this process started, by submission ID: Apple only ever says "In Progress" about them. */
interface Upload { size: number; sent: number; done: boolean; answered?: boolean; error?: string }
const uploads = new Map<string, Upload>();

const SUBMISSION_ID = { type: 'string', description: 'The submission ID notary__submit returned, or one from notary__history.' };

export const NOTARY_TOOLS: McpToolDefinition[] = [
  {
    name: 'notary__submit',
    description:
      'Send a signed Mac app to Apple for notarization, so it opens without a warning when it is distributed ' +
      'outside the App Store. Takes a zip, dmg or pkg already signed with Developer ID, uploads it and returns ' +
      'the submission ID. A large file goes on uploading after the answer, so keep this app open; ' +
      'notary__status shows how far it is, then the result.',
    inputSchema: {
      type: 'object',
      properties: { file_path: { type: 'string', description: 'Absolute path of the .zip, .dmg or .pkg file.' } },
      required: ['file_path'],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  },
  {
    name: 'notary__status',
    description:
      'Say whether a notarization finished and, when Apple found problems, list each one with the file it is in ' +
      'and how to fix it: unsigned code, missing hardened runtime or secure timestamp, a debug entitlement. ' +
      'Can wait for the result with max_minutes. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        submission_id: SUBMISSION_ID,
        max_minutes: {
          type: 'integer', minimum: 0, maximum: MAX_WAIT_MINUTES, default: 0,
          description: 'Wait up to this long for the result. If it is still in progress, call again. Many clients give up on a call after 60 seconds.',
        },
      },
      required: ['submission_id'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        submissionId: { type: 'string' }, name: { type: 'string' }, createdDate: { type: 'string' },
        status: { type: 'string', description: 'Accepted, In Progress, Invalid or Rejected.' },
        finished: { type: 'boolean' }, summary: { type: 'string' }, next: { type: 'string' },
        issues: { type: 'array', items: { type: 'object', properties: {
          severity: { type: 'string' }, path: { type: 'string' }, architecture: { type: 'string' },
          message: { type: 'string' }, fix: { type: 'string' }, docUrl: { type: 'string' },
        } } },
        issueCount: { type: 'integer' }, note: { type: 'string' },
      },
      required: ['submissionId', 'status', 'finished', 'next'],
    },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  {
    name: 'notary__history',
    description:
      'List the team’s recent notarizations with their ID, file name, date and status. Apple keeps the last 100 ' +
      'here. Use it to find a lost submission ID. Read-only.',
    inputSchema: {
      type: 'object',
      properties: { limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
    },
    outputSchema: {
      type: 'object',
      properties: {
        submissions: { type: 'array', items: { type: 'object', properties: {
          submissionId: { type: 'string' }, name: { type: 'string' }, createdDate: { type: 'string' }, status: { type: 'string' },
        } } },
        total: { type: 'integer', description: 'How many Apple returned, before limit.' },
      },
      required: ['submissions', 'total'],
    },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
];
export const NOTARY_TOOL_NAMES: ReadonlySet<string> = new Set(NOTARY_TOOLS.map((t) => t.name));

export interface NotaryContext {
  /** From notaryClient, not the client for the App Store Connect API host. */
  http: AscHttpClient;
  dryRun?: boolean;
  approvedPlanFingerprint?: string;
  uploadPolicy?: UploadPathPolicy;
  signal?: AbortSignal;
  progress?: Progress;
  sleep?: (ms: number) => Promise<void>;
  /** Tests only: how long submit waits for the upload before it answers. */
  uploadWaitMs?: number;
  /** Set with ASC_BASE_URL, so a fixture server gets the file too and nothing leaves for Amazon. */
  s3Origin?: string;
}

const fail = (message: string): never => { throw new AscApiError(message, 0); };

/** Apple's own list: https://developer.apple.com/documentation/security/resolving-common-notarization-issues */
const FIXES: ReadonlyArray<{ match: RegExp; fix: string }> = [
  { match: /hardened runtime/i, fix: 'Turn on Hardened Runtime for this target in Xcode, or sign it with codesign --options runtime.' },
  { match: /secure timestamp/i, fix: 'Sign it again with codesign --timestamp.' },
  { match: /get-task-allow/i, fix: 'This is a debug build. Export a release build, or remove the com.apple.security.get-task-allow entitlement and sign again.' },
  { match: /valid Developer ID certificate/i, fix: 'Sign it with a Developer ID Application certificate (Developer ID Installer for a pkg).' },
  { match: /not signed/i, fix: 'Sign this file with a Developer ID certificate. Sign code inside the app before the app itself.' },
  { match: /signature of the binary is invalid/i, fix: 'The file changed after it was signed. Sign it again as the last step before packaging.' },
  { match: /10\.9 SDK/i, fix: 'Rebuild it with the macOS 10.9 SDK or later.' },
];
export const notaryFixFor = (message: string): string | undefined => FIXES.find((f) => f.match.test(message))?.fix;

interface SourceFile { fd: FileHandle; name: string; path: string; size: number; sha256: string }

/** Opens the file, checks it is what Apple takes, and hashes it. The caller closes `fd`; the upload reads from it. */
async function openSource(filePath: unknown, policy?: UploadPathPolicy, signal?: AbortSignal): Promise<SourceFile> {
  if (typeof filePath !== 'string' || !isAbsolute(filePath)) return fail('file_path must be an absolute path.');
  const path = await realpath(filePath).catch(() => fail(`There is no file at ${filePath}.`));
  await assertUploadPathAllowed(path, policy);
  const fd = await open(path, constants.O_RDONLY | constants.O_NONBLOCK | (constants.O_NOFOLLOW ?? 0));
  try {
    const before = await fd.stat();
    if (before.isDirectory()) fail(`${basename(path)} is a folder. Put the app in a zip first: ditto -c -k --keepParent MyApp.app MyApp.zip`);
    if (!before.isFile()) fail('file_path must be a regular file.');
    if (before.size < 512 || before.size > MAX_BYTES) fail(`The file must be between 512 bytes and ${MAX_BYTES / 1024 ** 3} GB.`);
    const at = async (position: number) => {
      const four = Buffer.alloc(4);
      await fd.read(four, 0, 4, position);
      return four.toString('latin1');
    };
    const head = await at(0);
    // A disk image has no marker at the start; its trailer is the last 512 bytes.
    if (head !== 'PK\u0003\u0004' && head !== 'xar!' && await at(before.size - 512) !== 'koly') {
      fail('Apple notarizes only zip, dmg and pkg files, and this is none of them. Nothing was sent.');
    }
    const hash = createHash('sha256');
    const chunk = Buffer.alloc(CHUNK_BYTES);
    for (let offset = 0; offset < before.size;) {
      stopIfCancelled(signal);
      const { bytesRead } = await fd.read(chunk, 0, Math.min(CHUNK_BYTES, before.size - offset), offset);
      if (!bytesRead) fail('The file changed while it was being read; try again.');
      hash.update(chunk.subarray(0, bytesRead));
      offset += bytesRead;
    }
    return { fd, name: basename(filePath), path, size: before.size, sha256: hash.digest('hex') };
  } catch (err) {
    await fd.close();
    throw err;
  }
}

const sizeText = (bytes: number) => bytes >= 1024 ** 2 ? `${(bytes / 1024 ** 2).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;

/** What the confirmation shows, and the hash that ties the approval to these exact bytes. */
export async function notaryPreviewArgs(args: Record<string, unknown>, policy?: UploadPathPolicy): Promise<Record<string, unknown>> {
  const file = await openSource(args.file_path, policy);
  await file.fd.close();
  return { file_path: file.path, size: sizeText(file.size), planFingerprint: file.sha256 };
}

export function notaryDialog(shown: Record<string, unknown>): DialogText {
  return {
    title: `Send ${basename(String(shown.file_path))} to Apple for notarization?`,
    body: [`${shown.file_path} · ${shown.size}`, '', 'Apple checks the file for malware and signing problems. It is not published anywhere.'].join('\n'),
    action: 'Send',
  };
}

export interface S3Credentials { accessKeyId: string; secretAccessKey: string; sessionToken?: string }

/** AWS Signature Version 4 for a request whose payload hash is already known. */
export function signS3(
  o: { method: string; host: string; path: string; headers: Record<string, string>; region: string; sha256: string; now: Date },
  credentials: S3Credentials
): Record<string, string> {
  const stamp = o.now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const day = stamp.slice(0, 8);
  const headers: Record<string, string> = {
    ...o.headers, host: o.host, 'x-amz-content-sha256': o.sha256, 'x-amz-date': stamp,
    ...(credentials.sessionToken ? { 'x-amz-security-token': credentials.sessionToken } : {}),
  };
  const names = Object.keys(headers).sort();
  const signed = names.join(';');
  const canonical = [o.method, o.path, '', ...names.map((n) => `${n}:${headers[n].trim()}`), '', signed, o.sha256].join('\n');
  const scope = `${day}/${o.region}/s3/aws4_request`;
  const toSign = ['AWS4-HMAC-SHA256', stamp, scope, createHash('sha256').update(canonical).digest('hex')].join('\n');
  const key = [day, o.region, 's3', 'aws4_request'].reduce<Buffer | string>(
    (k, part) => createHmac('sha256', k).update(part).digest(), `AWS4${credentials.secretAccessKey}`);
  const signature = createHmac('sha256', key).update(toSign).digest('hex');
  return { ...headers, authorization: `AWS4-HMAC-SHA256 Credential=${credentials.accessKeyId}/${scope}, SignedHeaders=${signed}, Signature=${signature}` };
}

const s3Path = (key: string) => '/' + key.split('/').map((part) =>
  encodeURIComponent(part).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)).join('/');

/** Streams the checked file to Apple's bucket. Our own token is not sent: this is Amazon's host. */
async function putToS3(
  file: SourceFile, bucket: string, key: string, credentials: S3Credentials, upload: Upload, signal: AbortSignal, s3Origin?: string
): Promise<void> {
  // The bucket name comes from a response and becomes a host name.
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) fail('Apple returned an upload address Heimdall does not recognize');
  const url = new URL(s3Origin ?? `https://${bucket}.s3-accelerate.amazonaws.com`);
  const path = s3Path(key);
  const headers = signS3({ method: 'PUT', host: url.host, path, headers: {}, region: S3_REGION, sha256: file.sha256, now: new Date() }, credentials);
  await new Promise<void>((done, reject) => {
    const send = url.protocol === 'http:' ? httpRequest : httpsRequest;
    // A refusal is read before any byte goes; sent blind, it would surface as a broken pipe.
    const req = send(url, { method: 'PUT', path, signal, timeout: 60_000,
      headers: { ...headers, 'content-length': file.size, expect: '100-continue' } }, (res) => {
      clearTimeout(blind);
      upload.answered = true;
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (d: string) => { if (body.length < 4096) body += d; });
      res.on('error', reject);
      res.on('end', () => {
        if (res.statusCode === 200) return done();
        const said = /<Message>([^<]*)<\/Message>/.exec(body)?.[1] ?? /<Code>([^<]*)<\/Code>/.exec(body)?.[1];
        reject(new Error(`the upload server answered ${res.statusCode}${said ? `: ${said}` : ''}`));
        req.destroy();
      });
    });
    let started = false;
    const pipe = () => {
      clearTimeout(blind);
      if (started || req.destroyed) return;
      started = true;
      const stream = file.fd.createReadStream({ start: 0, end: file.size - 1, autoClose: false, highWaterMark: CHUNK_BYTES });
      stream.on('data', (d) => { upload.sent += d.length; });
      stream.on('error', (err) => req.destroy(err));
      stream.pipe(req);
    };
    // Not every server answers the header.
    const blind = setTimeout(pipe, CONTINUE_WAIT_MS);
    req.on('continue', pipe);
    req.on('timeout', () => req.destroy(new Error('the upload stalled for 60 seconds')));
    req.on('error', (err) => { clearTimeout(blind); reject(err); });
    req.flushHeaders();
  });
}

const stopIfCancelled = (signal?: AbortSignal) => { if (signal?.aborted) fail('The call was cancelled. Nothing was sent.'); };

async function submit(args: Record<string, unknown>, ctx: NotaryContext): Promise<unknown> {
  const file = await openSource(args.file_path, ctx.uploadPolicy, ctx.signal);
  let handedOver = false;
  try {
    if (ctx.approvedPlanFingerprint && ctx.approvedPlanFingerprint !== file.sha256) fail('The file changed after you approved it. Nothing was sent; try again.');
    const about = { file: file.path, size: sizeText(file.size), sha256: file.sha256 };
    if (ctx.dryRun) return { ...about, dryRun: true, wouldDo: ['open a notarization with Apple', `upload ${file.name}`] };
    stopIfCancelled(ctx.signal);
    const opened: any = await ctx.http.request('POST', SUBMISSIONS, { body: { submissionName: file.name, sha256: file.sha256 } });
    const a = opened?.data?.attributes ?? {};
    if (!opened?.data?.id || !a.awsAccessKeyId || !a.awsSecretAccessKey || !a.awsSessionToken || !a.bucket || !a.object) {
      fail('Apple opened the notarization but did not say where to upload the file. Nothing was uploaded; try again.');
    }
    const id = String(opened.data.id);
    const upload: Upload = { size: file.size, sent: 0, done: false };
    uploads.set(id, upload);
    // Cancelling the call stops the upload; once the call has answered, it no longer can.
    const stop = new AbortController();
    const cancel = () => stop.abort();
    ctx.signal?.addEventListener('abort', cancel, { once: true });
    if (ctx.signal?.aborted) cancel();
    handedOver = true;
    const finished = putToS3(file, String(a.bucket), String(a.object),
      { accessKeyId: a.awsAccessKeyId, secretAccessKey: a.awsSecretAccessKey, sessionToken: a.awsSessionToken }, upload, stop.signal, ctx.s3Origin)
      .then(() => { upload.done = true; }, (err: Error) => {
        upload.error = upload.sent >= file.size && !upload.answered
          ? `${file.name} was sent, but the upload server did not confirm it: ${err.message}. Apple may have it. Check notarization ${id} with notary__status in a few minutes; if it is still in progress after an hour, send the file again.`
          : `${file.name} was not uploaded: ${err.message}. Notarization ${id} was opened but has no file, so it will never finish. Call notary__submit again to start a new one.`;
      })
      .finally(() => file.fd.close().catch(() => {}));
    const started = Date.now();
    const waitMs = ctx.uploadWaitMs ?? UPLOAD_WAIT_MS;
    const report = setInterval(() => ctx.progress?.(Math.round((Date.now() - started) / 1000), Math.round(waitMs / 1000),
      `Uploaded ${sizeText(upload.sent)} of ${sizeText(file.size)}.`), 2_000);
    let giveUp: NodeJS.Timeout | undefined;
    await Promise.race([finished, new Promise<void>((r) => { giveUp = setTimeout(r, waitMs); })]);
    clearInterval(report);
    clearTimeout(giveUp);
    ctx.signal?.removeEventListener('abort', cancel);
    if (upload.error) fail(upload.error);
    return { ...about, submissionId: id, status: 'In Progress', uploaded: upload.done,
      next: upload.done
        ? 'Uploaded. Apple usually takes a few minutes. Check with notary__status.'
        : `Still uploading: ${sizeText(upload.sent)} of ${sizeText(file.size)} so far. Keep this app open and check with notary__status. Do not submit the file again.` };
  } finally {
    if (!handedOver) await file.fd.close();
  }
}

/** The log sits on Amazon behind a link that expires, so it is fetched at once and never handed out. */
async function readLog(http: AscHttpClient, id: string): Promise<any> {
  const res: any = await http.get(`${SUBMISSIONS}/${id}/logs`);
  const url = res?.data?.attributes?.developerLogUrl;
  if (typeof url !== 'string') return fail('Apple returned no log.');
  return JSON.parse((await http.downloadAsset(url, 16 * 1024 * 1024, /\.amazonaws\.com$/)).toString('utf8'));
}

const FINISHED = new Set(['Accepted', 'Invalid', 'Rejected']);

async function status(args: Record<string, unknown>, ctx: NotaryContext): Promise<unknown> {
  const id = String(args.submission_id ?? '').trim();
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) fail('submission_id must be the ID notary__submit returned. notary__history lists the recent ones.');
  const minutes = args.max_minutes ?? 0;
  if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes < 0 || minutes > MAX_WAIT_MINUTES) {
    return fail(`"max_minutes" must be an integer from 0 to ${MAX_WAIT_MINUTES}.`);
  }
  const sleep = ctx.sleep ?? ((ms: number) => new Promise<void>((done) => {
    const stop = () => { clearTimeout(timer); done(); };
    const timer = setTimeout(() => { ctx.signal?.removeEventListener('abort', stop); done(); }, ms);
    ctx.signal?.addEventListener('abort', stop, { once: true });
  }));
  const started = Date.now();
  const deadline = started + minutes * 60_000;
  for (;;) {
    if (ctx.signal?.aborted) fail('Stopped waiting: the call was cancelled.');
    const res: any = await ctx.http.get(`${SUBMISSIONS}/${id}`);
    const a = res?.data?.attributes ?? {};
    const state = String(a.status ?? 'unknown');
    const about = { submissionId: id, name: String(a.name ?? ''), createdDate: String(a.createdDate ?? ''), status: state };
    if (FINISHED.has(state)) {
      uploads.delete(id);
      return { ...about, ...(await outcome(ctx.http, id, state)) };
    }
    const upload = uploads.get(id);
    if (upload?.error) return { ...about, finished: false, next: upload.error };
    if (state !== 'In Progress') {
      return { ...about, finished: false, next: `Apple answered with a status Heimdall does not know (${state}). Call notary__status again later.` };
    }
    if (Date.now() + POLL_MS > deadline) {
      return { ...about, finished: false, next: upload && !upload.done
        ? `Still uploading: ${sizeText(upload.sent)} of ${sizeText(upload.size)} so far. Keep this app open and call notary__status again.`
        : 'Apple is still checking it. Call notary__status again in a minute.' };
    }
    ctx.progress?.(Math.round((Date.now() - started) / 1000), minutes * 60, 'Apple is still checking the file.');
    await sleep(POLL_MS);
  }
}

async function outcome(http: AscHttpClient, id: string, state: string) {
  const accepted = state === 'Accepted';
  const next = accepted
    ? 'Notarized. On the Mac, attach the ticket with "xcrun stapler staple" to the dmg, pkg or app. A zip cannot take one: staple the app inside and zip it again.'
    : 'Fix the issues, sign and package again, then call notary__submit with the new file.';
  let log: any;
  try {
    log = await readLog(http, id);
  } catch (err) {
    // The result stands without its log; losing it must not hide it.
    return { finished: true, next, note: `Apple's log could not be read (${(err as Error).message}). Call again for the details.` };
  }
  // Errors first: they are why Apple refused, and the list is cut.
  const issues = ((Array.isArray(log?.issues) ? log.issues : []) as any[])
    .sort((x, y) => Number(y.severity === 'error') - Number(x.severity === 'error'));
  const notes = [
    ...(accepted && issues.length ? ['These are warnings. The file is notarized, but Apple may refuse them later.'] : []),
    ...(issues.length > MAX_ISSUES ? [`Only the first ${MAX_ISSUES} of ${issues.length} issues are shown.`] : []),
  ];
  return {
    finished: true,
    ...(log?.statusSummary ? { summary: String(log.statusSummary) } : {}),
    issues: issues.slice(0, MAX_ISSUES).map((i) => {
      const message = String(i.message ?? '');
      const fix = notaryFixFor(message);
      return {
        severity: String(i.severity ?? ''), path: String(i.path ?? ''), ...(i.architecture ? { architecture: String(i.architecture) } : {}),
        message, ...(fix ? { fix } : {}), ...(i.docUrl ? { docUrl: String(i.docUrl) } : {}),
      };
    }),
    issueCount: issues.length,
    next,
    ...(notes.length ? { note: notes.join(' ') } : {}),
  };
}

async function history(args: Record<string, unknown>, http: AscHttpClient): Promise<unknown> {
  const limit = args.limit ?? 20;
  if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1 || limit > 100) return fail('"limit" must be an integer from 1 to 100.');
  const res: any = await http.get(SUBMISSIONS).catch((err) => {
    // Apple's answer for a team that has never notarized anything.
    if (err instanceof AscApiError && err.status === 404) return { data: [] };
    throw err;
  });
  const rows = (res?.data ?? []) as any[];
  return {
    submissions: rows
      .map((r) => ({ submissionId: String(r.id), name: String(r.attributes?.name ?? ''), createdDate: String(r.attributes?.createdDate ?? ''), status: String(r.attributes?.status ?? '') }))
      .sort((x, y) => y.createdDate.localeCompare(x.createdDate))
      .slice(0, limit),
    total: rows.length,
  };
}

export async function executeNotaryTool(name: string, args: Record<string, unknown>, ctx: NotaryContext): Promise<unknown> {
  if (name === 'notary__submit') return submit(args, ctx);
  if (name === 'notary__status') return status(args, ctx);
  if (name === 'notary__history') return history(args, ctx.http);
  throw new Error(`Unknown notary tool: ${name}`);
}
