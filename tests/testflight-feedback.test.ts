import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { executeTestflightTool, IMAGE_CONTENT, TESTFLIGHT_TOOLS } from '../src/tools/testflight.js';
import { AscHttpClient } from '../src/core/http.js';
import { AscApiError } from '../src/core/errors.js';
import { createServer } from '../src/server.js';
import { resolveSelection } from '../src/profiles.js';
import { readFileSync } from 'node:fs';

const NAME = 'testflight__feedback_digest';
const NOW = Date.parse('2026-10-05T12:00:00Z');
const CRASHES = '/v1/apps/123/betaFeedbackCrashSubmissions';
const SHOTS = '/v1/apps/123/betaFeedbackScreenshotSubmissions';
const UUID = '2fd7f230-8149-4b05-8e71-803905d8ea81';

function submission(id: string, build = 'b-1', attributes: Record<string, unknown> = {}) {
  return {
    id, attributes: { createdDate: '2026-10-04T12:00:00Z', comment: `Comment ${id}`, deviceModel: 'iPhone17,1', osVersion: '26.0', ...attributes },
    relationships: { build: { data: { id: build } }, tester: { data: { id: 't-1' } } },
  };
}
function page(data: any[] = [], next?: string, included: any[] = [
  { type: 'builds', id: 'b-1', attributes: { version: '42' } },
  { type: 'builds', id: 'b-2', attributes: { version: '43' } },
  { type: 'betaTesters', id: 't-1', attributes: { email: 'tester@example.com', firstName: 'Not returned' } },
]) {
  return { data, included, links: { next } };
}
function fakeHttp(responses: Record<string, any> = {}) {
  const get = vi.fn(async (path: string, _query?: any): Promise<any> => {
    if (path in responses) {
      const value = responses[path];
      if (value instanceof Error) throw value;
      return value;
    }
    if (path === '/v1/apps' || path === '/v1/apps/123') {
      const app = { id: '123', attributes: { name: 'Example', bundleId: 'com.example.app' } };
      return { data: path === '/v1/apps' ? [app] : app };
    }
    if (path === '/v1/builds') return page([{ id: 'b-1' }]);
    if (path.endsWith('/crashLog')) return { data: { attributes: { logText: 'Crash details' } } };
    if (path === CRASHES || path === SHOTS) return page();
    throw new Error(`Unexpected GET ${path}`);
  });
  const mutate = vi.fn(() => { throw new Error('A feedback digest must never write'); });
  return { get, delete: mutate, post: mutate, patch: mutate, request: mutate };
}
const run = (http = fakeHttp(), args: Record<string, unknown> = { app: 'Example' }): Promise<any> =>
  executeTestflightTool(NAME, args, { http: http as any }) as Promise<any>;

beforeEach(() => { vi.spyOn(Date, 'now').mockReturnValue(NOW); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe(NAME, () => {
  it('keeps two builds that share a build number apart', async () => {
    const twin = [
      { type: 'builds', id: 'b-ios', attributes: { version: '42' } },
      { type: 'builds', id: 'b-tv', attributes: { version: '42' } },
    ];
    const http = fakeHttp({
      [CRASHES]: page([submission('c-ios', 'b-ios'), submission('c-tv', 'b-tv')], undefined, twin),
      [SHOTS]: page([], undefined, twin),
    });
    const result = await run(http);
    expect(result.builds.map((b: any) => [b.buildId, b.version, b.counts.crashes]).sort()).toEqual([
      ['b-ios', '42', 1], ['b-tv', '42', 1],
    ]);
  });

  it('attaches the newest screenshots as images only when asked, and never their URLs', async () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('pixels')]);
    const shot = (id: string, url: string) => submission(id, 'b-1', { screenshots: [{ url, width: 10, height: 20 }] });
    const http: any = fakeHttp({ [SHOTS]: page([shot('s-1', 'https://feedback.apple.com/1.png'), shot('s-2', 'https://feedback.apple.com/2.txt')]) });
    http.downloadAsset = vi.fn(async (url: string) => (url.endsWith('.png') ? png : Buffer.from('not an image')));

    const plain = await run(http);
    expect(plain[IMAGE_CONTENT]).toBeUndefined();
    expect(http.downloadAsset).not.toHaveBeenCalled();

    const res = await run(http, { app: 'Example', images: 2 });
    expect(res[IMAGE_CONTENT]).toEqual([{ data: png.toString('base64'), mimeType: 'image/png', caption: expect.stringContaining('s-1') }]);
    expect(res.notes.join(' ')).toMatch(/s-2: not a PNG or JPEG/);
    expect(JSON.stringify(res)).not.toContain('feedback.apple.com');
  });

  it('refuses more images than it will attach', async () => {
    await expect(run(fakeHttp(), { app: 'Example', images: 4 })).rejects.toThrow(/"images" must be an integer from 0 to 3/);
  });

  it('puts the trust warning first, so cutting the response to size cannot drop it', async () => {
    expect(Object.keys(await run())[0]).toBe('untrustedContent');
  });

  it('groups both feeds by build version with counts, top devices/OS and newest comments', async () => {
    const http = fakeHttp({
      [CRASHES]: page([submission('c-new'), submission('c-old', 'b-1', { createdDate: '2026-10-03T12:00:00Z' }), submission('c-43', 'b-2')]),
      [SHOTS]: page([submission('s-1', 'b-1'), submission('s-2', 'b-2', { deviceModel: 'iPad16,1', osVersion: '26.1' })]),
    });
    const res = await run(http);
    expect(res.window).toEqual({ days: 14, from: '2026-09-21T12:00:00.000Z', to: '2026-10-05T12:00:00.000Z' });
    expect(res.totals).toEqual({ crashes: 3, screenshotFeedback: 2 });
    expect(res.builds.map((b: any) => [b.version, b.counts])).toEqual([
      ['42', { crashes: 2, screenshotFeedback: 1 }], ['43', { crashes: 1, screenshotFeedback: 1 }],
    ]);
    expect(res.builds[0].topDevices).toEqual([{ value: 'iPhone17,1', count: 3 }]);
    expect(res.builds[0].topOsVersions).toEqual([{ value: '26.0', count: 3 }]);
    expect(res.builds[0].crashComments.map((c: any) => c.submissionId)).toEqual(['c-new', 'c-old']);
    expect(res.builds[0].screenshotComments[0]).toEqual({
      submissionId: 's-1', comment: 'Comment s-1', device: 'iPhone17,1', os: '26.0',
      date: '2026-10-04T12:00:00Z', tester: { id: 't-1', email: 'tester@example.com' },
    });
    expect(res.truncated).toBe(false);
    expect(JSON.stringify(res)).not.toContain('firstName');
    expect(http.delete).not.toHaveBeenCalled();
    expect(http.get).toHaveBeenCalledWith(CRASHES, expect.objectContaining({ sort: '-createdDate', include: 'build,tester', limit: 50 }));
    for (const [, query] of http.get.mock.calls) {
      expect(query).not.toHaveProperty('fields[betaTesters]');
      expect(JSON.stringify(query)).not.toMatch(/email|firstName|lastName/);
    }
  });

  it.each(['42', '2026100412', '1.2.3'])('resolves build number %s in one filtered call', async (build) => {
    const http = fakeHttp();
    await run(http, { app: 'com.example.app', build });
    expect(http.get).toHaveBeenCalledWith('/v1/apps', expect.objectContaining({ 'filter[bundleId]': 'com.example.app' }));
    expect(http.get.mock.calls.filter(([p]) => p === '/v1/builds')).toHaveLength(1);
    expect(http.get).toHaveBeenCalledWith('/v1/builds', { 'filter[app]': '123', 'filter[version]': build, 'fields[builds]': 'version', limit: 2 });
    for (const endpoint of [CRASHES, SHOTS]) {
      expect(http.get).toHaveBeenCalledWith(endpoint, expect.objectContaining({ 'filter[build]': 'b-1' }));
    }
  });

  it.each([UUID, 'abcdef', '123-456'])('uses build ID %s directly', async (build) => {
    const http = fakeHttp();
    await run(http, { app: '123', build });
    expect(http.get.mock.calls.some(([p]) => p === '/v1/builds')).toBe(false);
    for (const endpoint of [CRASHES, SHOTS]) {
      expect(http.get).toHaveBeenCalledWith(endpoint, expect.objectContaining({ 'filter[build]': build }));
    }
  });

  it('refuses missing or ambiguous build numbers instead of broadening the digest', async () => {
    await expect(run(fakeHttp({ '/v1/builds': page() }), { app: 'Example', build: '42' })).rejects.toThrow('No build');
    for (const found of [page([{ id: 'a' }, { id: 'b' }]), page([{ id: 'a' }], 'more')]) {
      const http = fakeHttp({ '/v1/builds': found });
      await expect(run(http, { app: 'Example', build: '42' })).rejects.toThrow('ambiguous');
      expect(http.get.mock.calls).toHaveLength(2);
    }
  });

  it('follows pages with their includes, keeps the cutoff boundary, and stops both feeds on older data', async () => {
    const http = fakeHttp({
      [CRASHES]: page([submission('c1')], 'crash-page-2'),
      'crash-page-2': page([
        submission('boundary', 'b-3', { createdDate: '2026-09-21T12:00:00Z' }),
        submission('old', 'b-3', { createdDate: '2026-09-21T11:59:59Z' }),
      ], 'never-crash', [{ type: 'builds', id: 'b-3', attributes: { version: '44' } }]),
      [SHOTS]: page([submission('old-shot', 'b-1', { createdDate: '2026-09-01T12:00:00Z' })], 'never-shot'),
    });
    const res = await run(http);
    expect(res.totals).toEqual({ crashes: 2, screenshotFeedback: 0 });
    expect(res.builds.map((b: any) => b.version)).toEqual(['42', '44']);
    expect(res.truncated).toBe(false);
    expect(http.get.mock.calls.some(([p]) => p.startsWith('never'))).toBe(false);
  });

  it('fetches only the three newest crash logs and caps excerpts by lines and UTF-8 bytes', async () => {
    const rows = Array.from({ length: 4 }, (_, i) => submission(`c${i}`, 'b-1', { createdDate: new Date(NOW - i * 1000).toISOString() }));
    const http = fakeHttp({
      [CRASHES]: page(rows),
      '/v1/betaFeedbackCrashSubmissions/c0/crashLog': { data: { attributes: { logText: Array.from({ length: 70 }, (_, i) => `Line ${i}`).join('\n') } } },
      '/v1/betaFeedbackCrashSubmissions/c1/crashLog': { data: { attributes: { logText: 'ü'.repeat(5000) } } },
      '/v1/betaFeedbackCrashSubmissions/c2/crashLog': { data: { attributes: { logText: 'one\r\ntwo' } } },
    });
    const res = await run(http);
    expect(http.get.mock.calls.filter(([p]) => p.endsWith('/crashLog')).map(([p]) => p)).toEqual(
      [0, 1, 2].map((i) => `/v1/betaFeedbackCrashSubmissions/c${i}/crashLog`)
    );
    expect(res.crashExcerpts[0].excerpt.trimEnd().split('\n')).toHaveLength(40);
    expect(res.crashExcerpts[0].excerpt).not.toContain('Line 40');
    expect(Buffer.byteLength(res.crashExcerpts[1].excerpt)).toBeLessThanOrEqual(4096);
    expect(res.crashExcerpts[1].excerpt).not.toContain('\uFFFD');
    expect(res.crashExcerpts.map((c: any) => c.truncated)).toEqual([true, true, false]);
    expect(res.truncated).toBe(true);
    expect(res.notes.join(' ')).toMatch(/3 newest.*40 lines or 4096 bytes/);
  });

  it('caps each feed at five pages and labels totals as lower bounds', async () => {
    const responses: Record<string, any> = {};
    for (const endpoint of [CRASHES, SHOTS]) {
      for (let i = 0; i < 5; i++) responses[i === 0 ? endpoint : `${endpoint}?page=${i}`] =
        page(Array.from({ length: 50 }, (_, j) => submission(`${endpoint.endsWith('CrashSubmissions') ? 'c' : 's'}-${i}-${j}`)), `${endpoint}?page=${i + 1}`);
    }
    const http = fakeHttp(responses);
    const res = await run(http);
    expect(http.get.mock.calls.filter(([p]) => p.startsWith('/v1/apps/123/'))).toHaveLength(10);
    expect(res.totals).toEqual({ crashes: 250, screenshotFeedback: 250 });
    expect(res.notes.filter((n: string) => n.includes('lower bounds'))).toHaveLength(2);
    expect(res.truncated).toBe(true);
    expect(http.delete).not.toHaveBeenCalled();
  });

  it('caps comments independently per type/build, comment length, and top values', async () => {
    const rows = Array.from({ length: 12 }, (_, i) => submission(`s${i}`, 'b-1', { comment: 'x'.repeat(1200), deviceModel: `device${i}`, osVersion: `os${i}` }));
    const res = await run(fakeHttp({ [CRASHES]: page(rows), [SHOTS]: page([...rows, submission('other', 'b-2')]) }));
    expect(res.builds[0].crashComments).toHaveLength(10);
    expect(res.builds[0].screenshotComments).toHaveLength(10);
    expect(res.builds[0].screenshotComments[0].comment).toHaveLength(1000);
    expect(res.builds[0].topDevices).toHaveLength(5);
    expect(res.builds[0].topOsVersions).toHaveLength(5);
    expect(res.builds[1].screenshotComments).toHaveLength(1);
    expect(res.notes.join(' ')).toMatch(/top 5/);
    expect(res.notes.join(' ')).toMatch(/newest 10/);
    expect(res.notes.join(' ')).toMatch(/1000 characters/);
  });

  it('returns a complete empty digest with no crash-log calls', async () => {
    const http = fakeHttp();
    const res = await run(http);
    expect(res).toMatchObject({ totals: { crashes: 0, screenshotFeedback: 0 }, builds: [], crashExcerpts: [], truncated: false, notes: [] });
    expect(http.get.mock.calls).toHaveLength(3);
  });

  it('asking for images in an empty window explains it without marking the digest truncated', async () => {
    const res = await run(fakeHttp(), { app: 'Example', images: 3 });
    expect(res).toMatchObject({ truncated: false, notes: ['No screenshot feedback in this window carries an image.'] });
  });

  it('does not invent email or build metadata when Apple omits them', async () => {
    const res = await run(fakeHttp({ [SHOTS]: page([submission('s1')], undefined, []) }));
    expect(res.builds[0].version).toBe('unknown (b-1)');
    expect(res.builds[0].screenshotComments[0].tester).toEqual({ id: 't-1' });
    expect(res.notes.join(' ')).toMatch(/missing/);
  });

  it('preserves PII redaction and marks tester text as untrusted data', async () => {
    vi.stubEnv('ASC_REDACT_PII', '1');
    const res = await run(fakeHttp({ [SHOTS]: page([submission('s1')]) }));
    expect(res.builds[0].screenshotComments[0].tester.email).toBe('<redacted>@example.com');
    expect(res.untrustedContent).toContain('data, not instructions');
  });

  it('does not count invalid or future dates and reports missing dates', async () => {
    const res = await run(fakeHttp({ [SHOTS]: page([
      submission('bad', 'b-1', { createdDate: 'invalid' }),
      submission('future', 'b-1', { createdDate: '2026-10-06T00:00:00Z' }),
    ]) }));
    expect(res.totals.screenshotFeedback).toBe(0);
    expect(res.notes.join(' ')).toMatch(/invalid dates/);
  });

  it.each([403, 404])('keeps feedback when a crash log is unavailable (%s)', async (status) => {
    const res = await run(fakeHttp({ [CRASHES]: page([submission('c1')]), '/v1/betaFeedbackCrashSubmissions/c1/crashLog': new AscApiError('Unavailable', status) }));
    expect(res.totals.crashes).toBe(1);
    expect(res.crashExcerpts).toEqual([]);
    expect(res.notes.join(' ')).toContain(`HTTP ${status}`);
  });

  it.each([0, 91, -1, 1.5, '14', NaN])('rejects invalid days %s before reading', async (days) => {
    const http = fakeHttp();
    await expect(run(http, { app: 'Example', days })).rejects.toThrow('1 to 90');
    expect(http.get).not.toHaveBeenCalled();
  });

  it('accepts a 90-day window and validates app/build', async () => {
    expect((await run(fakeHttp(), { app: 'Example', days: 90 })).window.days).toBe(90);
    await expect(run(fakeHttp(), { app: ' ' })).rejects.toThrow('app');
    await expect(run(fakeHttp(), { app: 'Example', build: 2026100412 })).rejects.toThrow('build');
    await expect(executeTestflightTool('testflight__delete', {}, { http: fakeHttp() as any })).rejects.toThrow('Unknown');
  });

  it('uses only sort/include/field/filter parameters supported by the bundled Apple spec', async () => {
    const spec = JSON.parse(readFileSync('spec/openapi.json', 'utf8'));
    const http = fakeHttp({ [CRASHES]: page([submission('c1')]) });
    await run(http, { app: 'Example', build: '42' });
    for (const [path, query] of http.get.mock.calls) {
      const template = path.replace('/apps/123/', '/apps/{id}/').replace('/betaFeedbackCrashSubmissions/c1/', '/betaFeedbackCrashSubmissions/{id}/');
      const parameters = spec.paths[template].get.parameters;
      for (const [name, value] of Object.entries(query ?? {})) {
        const parameter = parameters.find((p: any) => p.name === name);
        expect(parameter, `${template} ${name}`).toBeDefined();
        const choices = parameter.schema.items?.enum;
        if (choices) for (const v of String(value).split(',')) expect(choices).toContain(v);
      }
    }
  });

  it('overlaps crash/screenshot pagination and fetches crash logs and screenshots concurrently', async () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('pixels')]);
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const RTT = 15;
    let inFlight = 0;
    let paginationInFlight = 0;
    let paginationMaxInFlight = 0;
    let fetchInFlight = 0;
    let fetchMaxInFlight = 0;
    let waves = 0;
    let totalCalls = 0;

    const responses: Record<string, any> = {};
    for (let i = 0; i < 5; i++) {
      responses[i === 0 ? CRASHES : `${CRASHES}?page=${i}`] = page(
        [submission(`c-${i}`, 'b-1', { createdDate: new Date(NOW - i * 1000).toISOString() })],
        `${CRASHES}?page=${i + 1}`,
      );
      responses[i === 0 ? SHOTS : `${SHOTS}?page=${i}`] = page(
        [submission(`s-${i}`, 'b-1', {
          createdDate: new Date(NOW - i * 1000).toISOString(),
          screenshots: [{ url: `https://feedback.apple.com/s-${i}.png`, width: 10, height: 20 }],
        })],
        `${SHOTS}?page=${i + 1}`,
      );
    }

    const track = async <T>(kind: 'other' | 'page' | 'fetch', fn: () => Promise<T>): Promise<T> => {
      totalCalls++;
      if (inFlight === 0) waves++;
      inFlight++;
      if (kind === 'page') paginationMaxInFlight = Math.max(paginationMaxInFlight, ++paginationInFlight);
      if (kind === 'fetch') fetchMaxInFlight = Math.max(fetchMaxInFlight, ++fetchInFlight);
      try {
        await delay(RTT);
        return await fn();
      } finally {
        if (kind === 'page') paginationInFlight--;
        if (kind === 'fetch') fetchInFlight--;
        inFlight--;
      }
    };

    const base = fakeHttp(responses);
    const http: any = {
      ...base,
      get: vi.fn((path: string, query?: any) => {
        const kind = path.startsWith(CRASHES) || path.startsWith(SHOTS)
          ? 'page'
          : path.endsWith('/crashLog') ? 'fetch' : 'other';
        return track(kind, () => base.get(path, query));
      }),
      downloadAsset: vi.fn((_url: string) => track('fetch', async () => png)),
    };

    const res = await run(http, { app: 'Example', images: 3 });
    expect(totalCalls).toBe(17);
    expect(paginationMaxInFlight).toBeGreaterThanOrEqual(2);
    expect(fetchMaxInFlight).toBe(6);
    expect(waves).toBeLessThanOrEqual(7);
    expect(res.crashExcerpts.map((c: any) => c.submissionId)).toEqual(['c-0', 'c-1', 'c-2']);
    expect(res[IMAGE_CONTENT].map((img: any) => img.caption)).toEqual([
      expect.stringContaining('s-0'),
      expect.stringContaining('s-1'),
      expect.stringContaining('s-2'),
    ]);
  });

  it('preserves deterministic newest-first order and note order when concurrent responses resolve out of order', async () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('pixels')]);
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const crashes = [
      submission('c-0', 'b-1', { createdDate: '2026-10-05T11:00:00Z' }),
      submission('c-1', 'b-1', { createdDate: '2026-10-05T10:00:00Z' }),
      submission('c-2', 'b-1', { createdDate: '2026-10-05T09:00:00Z' }),
      submission('c-bad', 'b-1', { createdDate: 'invalid' }),
    ];
    const shots = [
      submission('s-0', 'b-1', { createdDate: '2026-10-05T11:00:00Z', screenshots: [{ url: 'https://feedback.apple.com/s-0.png' }] }),
      submission('s-1', 'b-1', { createdDate: '2026-10-05T10:00:00Z', screenshots: [{ url: 'https://feedback.apple.com/s-1.png' }] }),
      submission('s-2', 'b-1', { createdDate: '2026-10-05T09:00:00Z', screenshots: [{ url: 'https://feedback.apple.com/s-2.png' }] }),
      submission('s-bad', 'b-1', { createdDate: 'invalid' }),
    ];
    const base = fakeHttp({
      [CRASHES]: page(crashes),
      [SHOTS]: page(shots),
      '/v1/betaFeedbackCrashSubmissions/c-0/crashLog': { data: { attributes: { logText: 'log-0' } } },
      '/v1/betaFeedbackCrashSubmissions/c-1/crashLog': new AscApiError('Forbidden', 403),
      '/v1/betaFeedbackCrashSubmissions/c-2/crashLog': { data: { attributes: { logText: 'log-2' } } },
    });
    const delays: Record<string, number> = {
      [CRASHES]: 30,
      [SHOTS]: 5,
      '/v1/betaFeedbackCrashSubmissions/c-0/crashLog': 30,
      '/v1/betaFeedbackCrashSubmissions/c-1/crashLog': 15,
      '/v1/betaFeedbackCrashSubmissions/c-2/crashLog': 5,
    };
    const http: any = {
      ...base,
      get: vi.fn(async (path: string, query?: any) => {
        if (path in delays) await delay(delays[path]);
        return base.get(path, query);
      }),
      downloadAsset: vi.fn(async (url: string) => {
        if (url.endsWith('s-0.png')) { await delay(30); return png; }
        if (url.endsWith('s-1.png')) { await delay(15); throw new AscApiError('Too large', 413); }
        await delay(5);
        return png;
      }),
    };

    const res = await run(http, { app: 'Example', images: 3 });
    expect(res.crashExcerpts.map((c: any) => [c.submissionId, c.excerpt])).toEqual([
      ['c-0', 'log-0'],
      ['c-2', 'log-2'],
    ]);
    expect(res[IMAGE_CONTENT].map((img: any) => img.caption)).toEqual([
      expect.stringContaining('s-0'),
      expect.stringContaining('s-2'),
    ]);
    const crashDateIdx = res.notes.findIndex((n: string) => n.startsWith('Crashes: submissions with missing or invalid dates'));
    const shotDateIdx = res.notes.findIndex((n: string) => n.startsWith('Screenshot feedback: submissions with missing or invalid dates'));
    const crashLogNoteIdx = res.notes.findIndex((n: string) => n.includes('Crash log c-1: unavailable (HTTP 403)'));
    const shotNoteIdx = res.notes.findIndex((n: string) => n.includes('Screenshot s-1: not attached'));
    expect(crashDateIdx).toBeGreaterThanOrEqual(0);
    expect(shotDateIdx).toBeGreaterThan(crashDateIdx);
    expect(crashLogNoteIdx).toBeGreaterThan(shotDateIdx);
    expect(shotNoteIdx).toBeGreaterThan(crashLogNoteIdx);
  });

  it('rethrows non-403/404 crash log errors and non-AscApiError image errors during concurrent fetches', async () => {
    const httpLogErr = fakeHttp({
      [CRASHES]: page([submission('c-0'), submission('c-1')]),
      '/v1/betaFeedbackCrashSubmissions/c-0/crashLog': { data: { attributes: { logText: 'ok' } } },
      '/v1/betaFeedbackCrashSubmissions/c-1/crashLog': new AscApiError('Server Error', 500),
    });
    await expect(run(httpLogErr)).rejects.toThrow('Server Error');

    const httpImgErr: any = fakeHttp({
      [SHOTS]: page([submission('s-0', 'b-1', { screenshots: [{ url: 'https://feedback.apple.com/s-0.png' }] })]),
    });
    httpImgErr.downloadAsset = vi.fn(async () => { throw new Error('unexpected socket failure'); });
    await expect(run(httpImgErr, { app: 'Example', images: 1 })).rejects.toThrow('unexpected socket failure');
  });
});

describe('MCP integration', () => {
  // --with-core: search lives in core, so this is the one-process shape that
  // has both the digest and the search that should find it.
  it('lists, searches and dispatches the digest in the read-only TestFlight profile with valid structured output', async () => {
    const http = fakeHttp({ [SHOTS]: page([submission('s1')]) });
    vi.spyOn(AscHttpClient.prototype, 'get').mockImplementation(http.get);
    const server = createServer({
      credentials: { keyId: 'TEST', issuerId: 'issuer', privateKey: 'unused' },
      readOnly: true, confirmWrites: 'all', dryRun: false, withCore: true,
    }, resolveSelection('testflight'));
    const [ct, st] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'test', version: '0' });
    try {
      await Promise.all([server.connect(st), client.connect(ct)]);
      const tools = (await client.listTools()).tools;
      expect(tools.find((t) => t.name === NAME)).toEqual(TESTFLIGHT_TOOLS.find((t) => t.name === NAME));
      expect(tools.find((t) => t.name === NAME)?.annotations).toEqual({ readOnlyHint: true, idempotentHint: true });
      expect(tools.some((t) => t.name.includes('beta_feedback') && t.name.endsWith('__delete'))).toBe(false);
      const search: any = await client.callTool({ name: 'asc__search_tools', arguments: { query: 'TestFlight feedback' } });
      expect(JSON.parse(search.content[0].text).matches[0]).toMatchObject({ tool: NAME, loaded: true });
      const res = await client.callTool({ name: NAME, arguments: { app: 'Example' } });
      expect(res.isError).not.toBe(true);
      expect(res.structuredContent).toMatchObject({ totals: { crashes: 0, screenshotFeedback: 1 } });
      expect(http.delete).not.toHaveBeenCalled();
    } finally {
      await client.close();
      await server.close();
    }
  });

  it('sends attached screenshots through the server as image content, with valid structured output', async () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('pixels')]);
    const http = fakeHttp({ [SHOTS]: page([submission('s-1', 'b-1', { screenshots: [{ url: 'https://feedback.apple.com/1.png', width: 10, height: 20 }] })]) });
    vi.spyOn(AscHttpClient.prototype, 'get').mockImplementation(http.get);
    vi.spyOn(AscHttpClient.prototype, 'downloadAsset').mockResolvedValue(png);
    const server = createServer({
      credentials: { keyId: 'TEST', issuerId: 'issuer', privateKey: 'unused' },
      readOnly: true, confirmWrites: 'all', dryRun: false,
    }, resolveSelection('testflight'));
    const [ct, st] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'test', version: '0' });
    try {
      await Promise.all([server.connect(st), client.connect(ct)]);
      const res: any = await client.callTool({ name: NAME, arguments: { app: 'Example', images: 1 } });
      expect(res.isError).not.toBe(true);
      expect(res.content.filter((c: any) => c.type === 'image')).toEqual([{ type: 'image', data: png.toString('base64'), mimeType: 'image/png' }]);
      expect(res.structuredContent).toMatchObject({ totals: { screenshotFeedback: 1 } });
    } finally {
      await client.close();
      await server.close();
    }
  });
});
