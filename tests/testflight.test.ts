import { describe, expect, it } from 'vitest';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { AscApiError } from '../src/core/errors.js';
import { createServer } from '../src/server.js';
import { resolveSelection } from '../src/profiles.js';
import { executeTestflightTool, TESTFLIGHT_TOOLS, buildTestflightPreview } from '../src/tools/testflight.js';

function fakeHttp(options: { state?: string; expired?: boolean; assigned?: string[]; fail?: string; assignedHasMore?: boolean; duplicate?: boolean; notes?: Record<string, string>; reviewed?: boolean } = {}) {
  const posts: Array<{ path: string; body: unknown }> = [];
  const writes: string[] = [];
  const reads: Array<{ path: string; query: Record<string, unknown> | undefined; maxPages: number | undefined }> = [];
  const groups = [
    { id: 'g1', attributes: { name: 'Internal', isInternalGroup: true } },
    { id: 'g2', attributes: { name: 'External', isInternalGroup: false } },
  ];
  const http = {
    get: async (path: string) => path.endsWith('/preReleaseVersion')
      ? { data: { attributes: path.includes('/b1/') ? { version: '1.6.1', platform: 'IOS' } : { version: '1.6', platform: 'TV_OS' } } }
      : { data: { id: '123', attributes: { name: 'Demo' } } },
    collect: async (path: string, query?: Record<string, unknown>, maxPages?: number) => {
      reads.push({ path, query, maxPages });
      return ({
      items: path === '/v1/builds'
        ? [{ id: 'b1', attributes: { version: '42', processingState: options.state ?? 'VALID', expired: options.expired ?? false } },
          ...(options.duplicate ? [{ id: 'b2', attributes: { version: '42', processingState: 'VALID', expired: false } }] : [])]
        : path === '/v1/betaGroups' ? groups.filter((g) => (options.assigned ?? []).includes(g.id))
        : path.endsWith('/betaGroups') ? groups
        : path.endsWith('/betaBuildLocalizations') ? Object.entries(options.notes ?? {}).map(([locale, whatsNew], i) => ({ id: `l${i}`, attributes: { locale, whatsNew } }))
        : path === '/v1/betaAppReviewSubmissions' && options.reviewed ? [{ id: 'r1', attributes: { betaReviewState: 'WAITING_FOR_REVIEW' } }] : [],
      hasMore: path === '/v1/betaGroups' && options.assignedHasMore === true,
    });
    },
    patch: async (path: string, body: unknown) => { writes.push(`PATCH ${path}`); posts.push({ path, body }); },
    post: async (path: string, body: unknown) => {
      writes.push(`POST ${path}`);
      posts.push({ path, body });
      if (options.fail && path.includes(`/betaGroups/${options.fail}/`)) {
        throw new AscApiError('Apple rejected the assignment', 409, [{ title: 'Conflict', detail: 'Build not eligible' }]);
      }
    },
  };
  return { http: http as never, posts, reads, writes };
}

const args = { app: '123', build: '42', groups: ['Internal', 'External'] };
const run = (http: never, options: Record<string, unknown> = args, dryRun = false) =>
  executeTestflightTool('testflight__assign_build_to_groups', options, { http, dryRun }) as Promise<any>;

describe('testflight__assign_build_to_groups', () => {
  it('names every destination group and the release risk in its confirmation prompt', () => {
    const preview = buildTestflightPreview({ app: 'Demo', build: '42', groups: ['Internal', 'External QA'] });
    expect(preview).toContain('RELEASE-level');
    expect(preview).toContain('Internal, External QA');
    expect(preview).not.toContain('PUBLIC');
  });

  it('assigns every selected group and warns about external review', async () => {
    const { http, posts, reads } = fakeHttp();
    const result = await run(http);
    expect(result.groups.map((g: any) => g.status)).toEqual(['assigned', 'assigned']);
    expect(posts).toEqual(['g1', 'g2'].map((id) => ({
      path: `/v1/betaGroups/${id}/relationships/builds`,
      body: { data: [{ type: 'builds', id: 'b1' }] },
    })));
    expect(result.groups[1].note).toMatch(/beta app review/);
    expect(reads).toEqual([
      { path: '/v1/builds', query: { 'filter[app]': '123', 'filter[version]': '42', 'fields[builds]': 'version,processingState,expired,expirationDate', limit: 200 }, maxPages: 2 },
      { path: '/v1/apps/123/betaGroups', query: { 'fields[betaGroups]': 'name,isInternalGroup', limit: 200 }, maxPages: 5 },
      { path: '/v1/betaGroups', query: { 'filter[builds]': 'b1', limit: 200 }, maxPages: 1 },
    ]);
  });

  it('sends at most one relationship filter per request, which is all Apple accepts', async () => {
    // Live Apple rejects filter[app] together with filter[builds]:
    // "Only one relationship filter can be applied."
    const relationshipFilters = ['filter[app]', 'filter[builds]', 'filter[betaGroups]', 'filter[preReleaseVersion]'];
    const { http, reads } = fakeHttp();
    await run(http);
    for (const read of reads) {
      expect(Object.keys(read.query ?? {}).filter((k) => relationshipFilters.includes(k)).length, read.path).toBeLessThanOrEqual(1);
    }
  });

  it('names every matching build with its platform and version when a build number repeats', async () => {
    const { http, posts } = fakeHttp({ duplicate: true });
    await expect(run(http)).rejects.toThrow(/matches 2 builds.*b1 \(IOS 1\.6\.1\).*b2 \(TV_OS 1\.6\)/);
    expect(posts).toEqual([]);
  });

  it('looks up an opaque build ID with filter[id]', async () => {
    const { http, reads } = fakeHttp();
    await run(http, { ...args, build: 'b1' });
    expect(reads[0].query).toMatchObject({ 'filter[app]': '123', 'filter[id]': 'b1' });
    expect(reads[0].query).not.toHaveProperty('filter[version]');
  });

  it('treats a long timestamp build number as a version, not an ID', async () => {
    const { http, reads } = fakeHttp();
    await run(http, { ...args, build: '2026100412' }).catch(() => undefined);
    expect(reads[0].query).toMatchObject({ 'filter[version]': '2026100412' });
    expect(reads[0].query).not.toHaveProperty('filter[id]');
  });

  it('skips an existing assignment', async () => {
    const { http, posts } = fakeHttp({ assigned: ['g1'] });
    const result = await run(http);
    expect(result.groups.map((g: any) => g.status)).toEqual(['already_assigned', 'assigned']);
    expect(posts).toHaveLength(1);
  });

  it('refuses unknown groups before writing and lists available groups', async () => {
    const { http, posts } = fakeHttp();
    await expect(run(http, { ...args, groups: ['Internal', 'Unknown'] })).rejects.toThrow(/Available groups: Internal \(g1\), External \(g2\)/);
    expect(posts).toEqual([]);
  });

  it('refuses a non-VALID or expired build', async () => {
    for (const options of [{ state: 'PROCESSING' }, { expired: true }]) {
      const { http, posts } = fakeHttp(options);
      await expect(run(http)).rejects.toThrow(/VALID build/);
      expect(posts).toEqual([]);
    }
  });

  it('dry-run reports a plan without POSTs', async () => {
    const { http, posts } = fakeHttp({ assigned: ['g1'] });
    const result = await run(http, args, true);
    expect(result.dryRun).toBe(true);
    expect(result.groups.map((g: any) => g.status)).toEqual(['already_assigned', 'would_assign']);
    expect(posts).toEqual([]);
  });

  it('reports a later Apple failure alongside completed groups', async () => {
    const { http } = fakeHttp({ fail: 'g2' });
    const result = await run(http);
    expect(result.groups.map((g: any) => g.status)).toEqual(['assigned', 'failed']);
    expect(result.groups[1].error).toMatch(/Conflict: Build not eligible/);
    // The audit log records the call as an error from this flag.
    expect(result.ok).toBe(false);
    expect((await run(fakeHttp().http)).ok).toBeUndefined();
  });

  it('sets What to Test, assigns the groups and submits beta review, in that order', async () => {
    const { http, writes } = fakeHttp({ notes: { 'en-US': 'Old text', 'tr': 'Yeni dışa aktarmayı deneyin' } });
    const result = await run(http, { ...args, what_to_test: { 'en-US': 'Try the new export', 'tr': 'Yeni dışa aktarmayı deneyin', 'de-DE': 'Neuen Export testen' }, submit_beta_review: true });
    expect(result.whatToTest.map((n: any) => [n.locale, n.status])).toEqual([['en-US', 'set'], ['tr', 'already_set'], ['de-DE', 'set']]);
    expect(result.betaReview.status).toBe('submitted');
    expect(result.groups[1].note).toBeUndefined();
    expect(writes).toEqual([
      'PATCH /v1/betaBuildLocalizations/l0', 'POST /v1/betaBuildLocalizations',
      'POST /v1/betaGroups/g1/relationships/builds', 'POST /v1/betaGroups/g2/relationships/builds',
      'POST /v1/betaAppReviewSubmissions',
    ]);
  });

  it('writes nothing when called again after every step is done', async () => {
    const { http, writes } = fakeHttp({ notes: { 'en-US': 'Try it' }, assigned: ['g1', 'g2'], reviewed: true });
    const result = await run(http, { ...args, what_to_test: { 'en-US': 'Try it' }, submit_beta_review: true });
    expect(result.whatToTest[0].status).toBe('already_set');
    expect(result.groups.map((g: any) => g.status)).toEqual(['already_assigned', 'already_assigned']);
    expect(result.betaReview).toMatchObject({ status: 'already_submitted', state: 'WAITING_FOR_REVIEW' });
    expect(writes).toEqual([]);
  });

  it('dry-run reports the notes and the review it would write', async () => {
    const { http, writes } = fakeHttp();
    const result = await run(http, { ...args, what_to_test: { 'en-US': 'Try it' }, submit_beta_review: true }, true);
    expect(result.whatToTest[0].status).toBe('would_set');
    expect(result.betaReview.status).toBe('would_submit');
    expect(writes).toEqual([]);
  });

  it('refuses malformed What to Test before reading Apple', async () => {
    for (const what_to_test of [[], { 'en-US': '' }, { 'en-US': 'x'.repeat(4001) }, 'text']) {
      const { http, reads } = fakeHttp();
      await expect(run(http, { ...args, what_to_test })).rejects.toThrow(/what_to_test/);
      expect(reads).toEqual([]);
    }
    await expect(run(fakeHttp().http, { ...args, submit_beta_review: 'yes' })).rejects.toThrow(/submit_beta_review/);
  });

  it('names the notes and the review in its confirmation prompt', () => {
    const preview = buildTestflightPreview({ ...args, what_to_test: { 'en-US': 'x', tr: 'y' }, submit_beta_review: true });
    expect(preview).toContain('What to Test: en-US, tr');
    expect(preview).toContain('beta app review');
    expect(preview).not.toContain('does not submit');
  });

  it('refuses an incomplete assignment check before any POST', async () => {
    const { http, posts } = fakeHttp({ assignedHasMore: true });
    await expect(run(http)).rejects.toThrow(/Assigned beta group list is incomplete/);
    expect(posts).toEqual([]);
  });

  it('is a RELEASE-level write and disappears under read-only', async () => {
    expect(TESTFLIGHT_TOOLS.find((t) => t.name === 'testflight__assign_build_to_groups')!.description).toMatch(/RELEASE-level write\.$/);
    expect(TESTFLIGHT_TOOLS.find((t) => t.name === 'testflight__assign_build_to_groups')!.annotations?.destructiveHint).toBe(true);
    const server = createServer({
      credentials: { keyId: 'test', issuerId: 'test', privateKey: 'unused' },
      readOnly: true, confirmWrites: 'off', dryRun: true,
    }, resolveSelection('testflight:groups'));
    const [ct, st] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'test', version: '0' }, { capabilities: {} });
    await Promise.all([server.connect(st), client.connect(ct)]);
    expect((await client.listTools()).tools.map((t) => t.name)).not.toContain(TESTFLIGHT_TOOLS.find((t) => t.name === 'testflight__assign_build_to_groups')!.name);
    await Promise.all([client.close(), server.close()]);
  });

  it('reaches the RELEASE write-confirmation gate before any Apple request', async () => {
    const server = createServer({
      credentials: { keyId: 'test', issuerId: 'test', privateKey: 'unused' },
      baseUrl: 'http://127.0.0.1:1', readOnly: false, confirmWrites: 'all', dryRun: false,
    }, resolveSelection('testflight:groups'));
    const [ct, st] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'test', version: '0' }, { capabilities: {} });
    await Promise.all([server.connect(st), client.connect(ct)]);
    const result = await client.callTool({ name: 'testflight__assign_build_to_groups', arguments: args });
    expect(result.isError).toBe(true);
    expect(result.content).toEqual([expect.objectContaining({ text: expect.stringContaining('RELEASE-level write') })]);
    await Promise.all([client.close(), server.close()]);
  });

  it('runs all 4 pre-write reads concurrently, enforces phase barriers, and finishes within 6 RTT waves', async () => {
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const RTT = 15;
    const groups = [
      { id: 'g1', attributes: { name: 'Group 1', isInternalGroup: true } },
      { id: 'g2', attributes: { name: 'Group 2', isInternalGroup: false } },
      { id: 'g3', attributes: { name: 'Group 3', isInternalGroup: false } },
      { id: 'g4', attributes: { name: 'Group 4', isInternalGroup: false } },
    ];
    let inFlight = 0;
    let waves = 0;
    let totalCalls = 0;
    const phaseInFlight = { preWrite: 0, locale: 0, group: 0, review: 0 };
    const phaseMax = { preWrite: 0, locale: 0, group: 0, review: 0 };
    const events: string[] = [];

    const track = async <T>(phase: keyof typeof phaseInFlight | 'init', label: string, fn: () => Promise<T>): Promise<T> => {
      totalCalls++;
      if (inFlight === 0) waves++;
      inFlight++;
      if (phase !== 'init') phaseMax[phase] = Math.max(phaseMax[phase], ++phaseInFlight[phase]);
      events.push(`start:${label}`);
      try {
        await delay(RTT);
        return await fn();
      } finally {
        events.push(`end:${label}`);
        if (phase !== 'init') phaseInFlight[phase]--;
        inFlight--;
      }
    };

    const http = {
      get: async () => track('init', 'app', async () => ({ data: { id: '123', attributes: { name: 'Demo' } } })),
      collect: async (path: string) => {
        if (path === '/v1/builds') {
          return track('init', 'builds', async () => ({
            items: [{ id: 'b1', attributes: { version: '42', processingState: 'VALID', expired: false } }],
            hasMore: false,
          }));
        }
        return track('preWrite', `read:${path}`, async () => ({
          items: path.endsWith('/betaGroups') && path.includes('/apps/') ? groups
            : path.endsWith('/betaBuildLocalizations') ? [{ id: 'l0', attributes: { locale: 'en-US', whatsNew: 'Old' } }]
            : [],
          hasMore: false,
        }));
      },
      patch: async (path: string) => track('locale', `locale:PATCH:${path}`, async () => undefined),
      post: async (path: string) => {
        if (path === '/v1/betaBuildLocalizations') {
          return track('locale', `locale:POST:${path}`, async () => ({ data: { id: 'l-new' } }));
        }
        if (path.includes('/betaGroups/')) {
          return track('group', `group:${path}`, async () => undefined);
        }
        return track('review', `review:${path}`, async () => ({ data: { id: 'r-new' } }));
      },
    };

    const result = await run(http as never, {
      app: '123',
      build: '42',
      groups: ['Group 1', 'Group 2', 'Group 3', 'Group 4'],
      what_to_test: { 'en-US': 'Updated', 'fr-FR': 'Nouveau', 'de-DE': 'Neu' },
      submit_beta_review: true,
    });

    expect(result.ok).toBeUndefined();
    expect(result.whatToTest.map((n: any) => [n.locale, n.status])).toEqual([
      ['en-US', 'set'], ['fr-FR', 'set'], ['de-DE', 'set'],
    ]);
    expect(result.groups.map((g: any) => [g.groupId, g.status])).toEqual([
      ['g1', 'assigned'], ['g2', 'assigned'], ['g3', 'assigned'], ['g4', 'assigned'],
    ]);
    expect(result.betaReview.status).toBe('submitted');

    expect(totalCalls).toBe(14);
    expect(phaseMax.preWrite).toBe(4);
    expect(phaseMax.locale).toBe(3);
    expect(phaseMax.group).toBe(4);
    expect(waves).toBeLessThanOrEqual(6);

    const lastLocaleEnd = Math.max(...events.map((e, i) => (e.startsWith('end:locale:') ? i : -1)));
    const firstGroupStart = events.findIndex((e) => e.startsWith('start:group:'));
    const lastGroupEnd = Math.max(...events.map((e, i) => (e.startsWith('end:group:') ? i : -1)));
    const reviewStart = events.findIndex((e) => e.startsWith('start:review:'));
    expect(lastLocaleEnd).toBeGreaterThan(-1);
    expect(firstGroupStart).toBeGreaterThan(lastLocaleEnd);
    expect(lastGroupEnd).toBeGreaterThan(firstGroupStart);
    expect(reviewStart).toBeGreaterThan(lastGroupEnd);
  });

  it('bounds concurrent locale and group writes to at most 4 in flight', async () => {
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const groups = Array.from({ length: 6 }, (_, i) => ({
      id: `g${i + 1}`, attributes: { name: `Group ${i + 1}`, isInternalGroup: true },
    }));
    const what_to_test = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`loc-${i}`, `Notes ${i}`]));
    let localeInFlight = 0;
    let localeMax = 0;
    let groupInFlight = 0;
    let groupMax = 0;

    const http = {
      get: async () => ({ data: { id: '123', attributes: { name: 'Demo' } } }),
      collect: async (path: string) => ({
        items: path === '/v1/builds'
          ? [{ id: 'b1', attributes: { version: '42', processingState: 'VALID', expired: false } }]
          : path.endsWith('/betaGroups') && path.includes('/apps/') ? groups : [],
        hasMore: false,
      }),
      patch: async () => undefined,
      post: async (path: string) => {
        if (path === '/v1/betaBuildLocalizations') {
          localeMax = Math.max(localeMax, ++localeInFlight);
          try { await delay(15); return { data: { id: 'l-created' } }; } finally { localeInFlight--; }
        }
        groupMax = Math.max(groupMax, ++groupInFlight);
        try { await delay(15); } finally { groupInFlight--; }
      },
    };

    const result = await run(http as never, {
      app: '123',
      build: '42',
      groups: groups.map((g) => g.attributes.name),
      what_to_test,
    });

    expect(result.whatToTest).toHaveLength(6);
    expect(result.groups).toHaveLength(6);
    expect(localeMax).toBe(4);
    expect(groupMax).toBe(4);
  });

  it('keeps input group order and reports ok: false when a concurrent group write rejects out of order', async () => {
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const groups = [
      { id: 'g1', attributes: { name: 'Group 1', isInternalGroup: true } },
      { id: 'g2', attributes: { name: 'Group 2', isInternalGroup: false } },
      { id: 'g3', attributes: { name: 'Group 3', isInternalGroup: false } },
      { id: 'g4', attributes: { name: 'Group 4', isInternalGroup: false } },
    ];
    const delays: Record<string, number> = { g1: 35, g2: 10, g3: 25, g4: 5 };
    const http = {
      get: async () => ({ data: { id: '123', attributes: { name: 'Demo' } } }),
      collect: async (path: string) => ({
        items: path === '/v1/builds'
          ? [{ id: 'b1', attributes: { version: '42', processingState: 'VALID', expired: false } }]
          : path.endsWith('/betaGroups') && path.includes('/apps/') ? groups : [],
        hasMore: false,
      }),
      patch: async () => undefined,
      post: async (path: string) => {
        const id = path.split('/')[3];
        await delay(delays[id] ?? 5);
        if (id === 'g2') {
          throw new AscApiError('Apple rejected the assignment', 409, [{ title: 'Conflict', detail: 'Build not eligible' }]);
        }
      },
    };

    const result = await run(http as never, {
      app: '123',
      build: '42',
      groups: ['Group 1', 'Group 2', 'Group 3', 'Group 4'],
    });

    expect(result.ok).toBe(false);
    expect(result.groups.map((g: any) => [g.groupId, g.status])).toEqual([
      ['g1', 'assigned'],
      ['g2', 'failed'],
      ['g3', 'assigned'],
      ['g4', 'assigned'],
    ]);
    expect(result.groups[1].error).toMatch(/Conflict: Build not eligible/);
  });

  it('preserves pre-write validation error order even when reads run concurrently', async () => {
    const { http, posts } = fakeHttp({ assignedHasMore: true });
    await expect(run(http, { ...args, groups: ['Internal', 'Unknown'] })).rejects.toThrow(/Cannot resolve groups: Unknown/);
    expect(posts).toEqual([]);
  });
});
