/**
 * testflight__build_status answers "why can't my testers see this build?" with
 * every blocking reason at once, each with its fix, and stays quiet when there
 * is none. Internal and external testers are judged apart: one can be ready
 * while the other waits on beta review.
 */
import { describe, expect, it } from 'vitest';
import { executeTestflightTool } from '../src/tools/testflight.js';

interface Options {
  processingState?: string;
  expired?: boolean;
  internalBuildState?: string;
  externalBuildState?: string;
  autoNotifyEnabled?: boolean;
  assigned?: string[];
  allBuilds?: boolean;
}

function fakeHttp(o: Options = {}) {
  const groups = [
    { id: 'g1', attributes: { name: 'Team', isInternalGroup: true, hasAccessToAllBuilds: o.allBuilds ?? false } },
    { id: 'g2', attributes: { name: 'Public', isInternalGroup: false } },
  ];
  return {
    get: async (path: string) => path.endsWith('/buildBetaDetail')
      ? { data: { id: 'd1', attributes: {
        internalBuildState: o.internalBuildState ?? 'IN_BETA_TESTING',
        externalBuildState: o.externalBuildState ?? 'IN_BETA_TESTING',
        autoNotifyEnabled: o.autoNotifyEnabled ?? true,
      } } }
      : { data: { id: '123', attributes: { name: 'Demo' } } },
    collect: async (path: string) => ({
      items: path === '/v1/builds'
        ? [{ id: 'b1', attributes: { version: '42', processingState: o.processingState ?? 'VALID', expired: o.expired ?? false } }]
        : path === '/v1/betaGroups' ? groups.filter((g) => (o.assigned ?? ['g1', 'g2']).includes(g.id))
        : groups,
      hasMore: false,
    }),
  } as never;
}
const run = (o?: Options) =>
  executeTestflightTool('testflight__build_status', { app: '123', build: '42' }, { http: fakeHttp(o) }) as Promise<any>;

describe('testflight__build_status', () => {
  it('reports no blockers for a build every group can install', async () => {
    const res = await run();
    expect(res).toMatchObject({ buildId: 'b1', version: '42', processingState: 'VALID', available: { internal: true, external: true }, blockers: [] });
  });

  it('names every reason at once, not just the first', async () => {
    const res = await run({ internalBuildState: 'MISSING_EXPORT_COMPLIANCE', externalBuildState: 'READY_FOR_BETA_SUBMISSION', assigned: [] });
    expect(res.blockers.map((b: any) => b.audience)).toEqual(['all', 'internal', 'external', 'external']);
    expect(res.blockers[0].fix).toMatch(/usesNonExemptEncryption/);
    expect(res.blockers[2].fix).toMatch(/submit_beta_review: true/);
    expect(res.available).toEqual({ internal: false, external: false });
  });

  it('keeps internal testers ready while external ones wait on beta review', async () => {
    const res = await run({ externalBuildState: 'WAITING_FOR_BETA_REVIEW' });
    expect(res.available).toEqual({ internal: true, external: false });
    expect(res.blockers).toEqual([expect.objectContaining({ audience: 'external', fix: 'Wait for the review to finish.' })]);
  });

  it('counts an internal group that gets every build as having it', async () => {
    const res = await run({ assigned: ['g2'], allBuilds: true });
    expect(res.groups.find((g: any) => g.id === 'g1').hasBuild).toBe(true);
    expect(res.blockers).toEqual([]);
  });

  it('sends a processing build to the wait macro and an expired one to a new upload', async () => {
    expect((await run({ processingState: 'PROCESSING' })).blockers[0].fix).toMatch(/build__wait_for_processing/);
    expect((await run({ expired: true })).blockers[0]).toMatchObject({ audience: 'all', fix: 'Upload a new build.' });
  });

  it('notes when testers are not told about the build', async () => {
    expect((await run({ autoNotifyEnabled: false })).notes.join(' ')).toMatch(/not notified/);
  });
});
