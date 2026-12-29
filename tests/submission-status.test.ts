/**
 * After the submission: where it stands, how to take it back, and what Apple's
 * refusal means. The state names are Apple's; whose move each one is, is not in
 * the API.
 */
import { describe, expect, it } from 'vitest';
import { executeReleaseTool, releaseDialog, releaseWritePreviewArgs, RELEASE_TOOLS } from '../src/tools/release.js';
import { hintFor } from '../src/core/http.js';
import { FIX_BY_RESOURCE } from '../src/core/submission-errors.js';
import { OPERATIONS } from '../src/generated/operations.js';
import { toolNameFor } from '../src/core/registry.js';
import { MACRO_TOOLS } from '../src/tools/catalog.js';

type Sub = { id: string; state: string; platform?: string; submittedDate?: string; itemState?: string; versionState?: string };

function fakeHttp(subs: Sub[], o: { drafts?: Array<{ id: string; version: string; state: string }>; afterCancel?: string[]; pollFails?: boolean } = {}) {
  const writes: any[] = [];
  const polls = [...(o.afterCancel ?? ['COMPLETE'])];
  const version = (s: Sub) => ({ type: 'appStoreVersions', id: `v-${s.id}`, attributes: { versionString: '2.0', platform: s.platform ?? 'IOS', appStoreState: s.versionState ?? 'WAITING_FOR_REVIEW' } });
  const http = {
    get: async (path: string, query: Record<string, unknown> = {}) => {
      if (path === '/v1/apps/1') return { data: { id: '1', attributes: { name: 'Example' } } };
      if (path === '/v1/apps/1/reviewSubmissions') {
        const states = String(query['filter[state]']).split(',');
        return { data: subs.filter((s) => states.includes(s.state) && (!query['filter[platform]'] || query['filter[platform]'] === (s.platform ?? 'IOS')))
          .map((s) => ({ id: s.id, attributes: { state: s.state, platform: s.platform ?? 'IOS', submittedDate: s.submittedDate } })) };
      }
      const items = /^\/v1\/reviewSubmissions\/([^/]+)\/items$/.exec(path);
      if (items) {
        const s = subs.find((x) => x.id === items[1])!;
        return {
          data: [
            { id: `i-${s.id}`, attributes: { state: 'READY_FOR_REVIEW' }, relationships: { appStoreVersion: { data: { id: `v-${s.id}` } } } },
            { id: `j-${s.id}`, attributes: { state: s.itemState ?? 'READY_FOR_REVIEW' }, relationships: { appEvent: { data: { id: 'e1' } } } },
          ],
          included: [version(s)],
        };
      }
      if (/^\/v1\/reviewSubmissions\/[^/]+$/.test(path)) {
        if (o.pollFails) throw new Error('network');
        return { data: { attributes: { state: polls.length > 1 ? polls.shift() : polls[0] } } };
      }
      if (path === '/v1/apps/1/appStoreVersions') {
        return { data: (o.drafts ?? []).filter((d) => !query['filter[versionString]'] || query['filter[versionString]'] === d.version)
          .map((d) => ({ id: d.id, attributes: { versionString: d.version, appStoreState: d.state, platform: 'IOS' } })) };
      }
      return { data: [] };
    },
    request: async (method: string, path: string, opts: any) => {
      writes.push({ method, path, attributes: opts.body.data.attributes });
      return { data: { attributes: { state: 'CANCELING' } } };
    },
  };
  return { http: http as never, writes };
}
const status = (http: never, args = {}) => executeReleaseTool('release__submission_status', { app: '1', ...args }, { http }) as Promise<any>;
const cancel = (http: never, args = {}, ctx = {}) =>
  executeReleaseTool('release__cancel_submission', { app: '1', ...args }, { http, sleep: async () => {}, ...ctx }) as Promise<any>;

describe('release__submission_status', () => {
  it('says how long ago it was sent, what is in it, and that Apple has it', async () => {
    const { http } = fakeHttp([{ id: 's1', state: 'WAITING_FOR_REVIEW', submittedDate: new Date(Date.now() - 5 * 3_600_000).toISOString() }]);
    const res = await status(http);
    expect(res.submissions).toHaveLength(1);
    expect(res.submissions[0]).toMatchObject({ id: 's1', platform: 'IOS', waitingOn: 'Apple', hoursSinceSubmitted: 5 });
    expect(res.submissions[0].items).toEqual([
      expect.objectContaining({ type: 'appStoreVersion', version: '2.0', versionState: 'WAITING_FOR_REVIEW' }),
      expect.objectContaining({ type: 'appEvent', id: 'e1', itemId: 'j-s1' }),
    ]);
    expect(res.notes).toEqual([]);
  });

  it('points a rejection at App Store Connect, since the API has no reason', async () => {
    const { http } = fakeHttp([{ id: 's1', state: 'UNRESOLVED_ISSUES', itemState: 'REJECTED' }]);
    const res = await status(http);
    expect(res.submissions[0].waitingOn).toBe('you');
    expect(res.submissions[0].next).toMatch(/resolved: true/);
    expect(res.notes.join()).toMatch(/does not give the rejection text/);
  });

  it('keeps only the newest finished submission per platform', async () => {
    const { http } = fakeHttp([
      { id: 'old', state: 'COMPLETE', submittedDate: '2026-01-01T00:00:00Z' },
      { id: 'new', state: 'COMPLETE', submittedDate: '2026-06-01T00:00:00Z' },
      { id: 'mac', state: 'COMPLETE', platform: 'MAC_OS', submittedDate: '2026-02-01T00:00:00Z' },
    ]);
    expect((await status(http)).submissions.map((s: any) => s.id)).toEqual(['new', 'mac']);
    expect((await status(http, { platform: 'MAC_OS' })).submissions.map((s: any) => s.id)).toEqual(['mac']);
  });

  it('puts an approved version held for release back in the user’s hands', async () => {
    const { http } = fakeHttp([{ id: 's1', state: 'COMPLETE', versionState: 'PENDING_DEVELOPER_RELEASE' }]);
    expect((await status(http)).submissions[0]).toMatchObject({ waitingOn: 'you', next: expect.stringMatching(/approved and waiting for you/) });
  });

  it('lists what blocks a version that was never sent', async () => {
    const { http } = fakeHttp([], { drafts: [{ id: 'v9', version: '3.0', state: 'PREPARE_FOR_SUBMISSION' }] });
    const res = await status(http);
    expect(res.submissions).toEqual([]);
    expect(res.drafts[0]).toMatchObject({ version: '3.0', state: 'PREPARE_FOR_SUBMISSION' });
    expect(res.drafts[0].blocking.map((b: any) => b.check)).toContain('build');
  });
});

describe('release__cancel_submission', () => {
  it('cancels, waits for Apple to finish and says it can go again', async () => {
    const { http, writes } = fakeHttp([{ id: 's1', state: 'WAITING_FOR_REVIEW' }], { afterCancel: ['CANCELING', 'COMPLETE'] });
    const res = await cancel(http);
    expect(writes).toEqual([{ method: 'PATCH', path: '/v1/reviewSubmissions/s1', attributes: { canceled: true } }]);
    expect(res).toMatchObject({ state: 'COMPLETE', canResubmit: true });
  });

  it('does not promise a resubmission while Apple is still withdrawing it', async () => {
    const slow = fakeHttp([{ id: 's1', state: 'WAITING_FOR_REVIEW' }], { afterCancel: ['CANCELING'] });
    expect(await cancel(slow.http)).toMatchObject({ state: 'CANCELING', canResubmit: false });
    // The PATCH went through, so a failed read afterwards is not a failed cancel.
    const blind = fakeHttp([{ id: 's1', state: 'WAITING_FOR_REVIEW' }], { pollFails: true });
    expect(await cancel(blind.http)).toMatchObject({ canResubmit: false });
  });

  it.each(['READY_FOR_REVIEW', 'UNRESOLVED_ISSUES', 'CANCELING'])('refuses a %s submission and sends nothing', async (state) => {
    const { http, writes } = fakeHttp([{ id: 's1', state }]);
    await expect(cancel(http)).rejects.toThrow(new RegExp(`nothing to cancel[^]*${state}`));
    expect(writes).toEqual([]);
  });

  it('asks which one when two are in review, and takes the answer', async () => {
    const subs = [{ id: 's1', state: 'WAITING_FOR_REVIEW' }, { id: 's2', state: 'IN_REVIEW', platform: 'MAC_OS' }];
    const { http, writes } = fakeHttp(subs);
    await expect(cancel(http)).rejects.toThrow(/submission_id/);
    expect(writes).toEqual([]);
    expect(await cancel(http, { submission_id: 's2' })).toMatchObject({ submissionId: 's2', platform: 'MAC_OS' });
    await expect(cancel(http, { submission_id: 'nope' })).rejects.toThrow(/no submission nope/);
  });

  it('writes nothing without approval, after a change, or on a dry run', async () => {
    const { http, writes } = fakeHttp([{ id: 's1', state: 'WAITING_FOR_REVIEW' }]);
    await expect(cancel(http, {}, { requireApprovedPlan: true })).rejects.toThrow(/snapshot is missing/);
    await expect(cancel(http, {}, { approvedPlanFingerprint: 'stale' })).rejects.toThrow(/changed since confirmation/);
    expect(await cancel(http, {}, { dryRun: true })).toMatchObject({ dryRun: true });
    expect(writes).toEqual([]);
    const { planFingerprint } = await releaseWritePreviewArgs('release__cancel_submission', { app: '1' }, http);
    await cancel(http, {}, { requireApprovedPlan: true, approvedPlanFingerprint: planFingerprint });
    expect(writes).toHaveLength(1);
  });

  it('names the app, the version and everything withdrawn in the dialog', async () => {
    const { http } = fakeHttp([{ id: 's1', state: 'IN_REVIEW' }]);
    const dialog = releaseDialog('release__cancel_submission', await releaseWritePreviewArgs('release__cancel_submission', { app: '1' }, http))!;
    expect(dialog.title).toBe('Withdraw Example 2.0 from App Review?');
    expect(dialog.body).toMatch(/This will withdraw version 2\.0 and an in-app event\./);
    expect(dialog.body).toMatch(/already started reviewing/);
  });
});

describe('a refused submission says what to fix', () => {
  // Words from real Apple responses.
  const refused = (associatedErrors: Record<string, any[]>) => [{
    code: 'STATE_ERROR.ENTITY_STATE_INVALID', title: "appStoreVersions with id 'v1' is not in valid state.",
    detail: 'This resource cannot be reviewed, please check associated errors to see why.', meta: { associatedErrors },
  }];

  it('lists each associated error with the tool that fixes it', () => {
    const hint = hintFor(409, refused({
      '/v1/ageRatingDeclarations/a1': [{ code: 'ENTITY_ERROR.ATTRIBUTE.REQUIRED', detail: "You must provide a value for the attribute 'socialMedia' with this request" }],
      '/v1/appInfos/i1': [{ detail: 'Cannot submit version due to unfulfilled compliance requirement.' }],
    }))!;
    expect(hint).toMatch(/socialMedia.*age_rating_declarations__update/);
    expect(hint).toMatch(/unfulfilled compliance requirement.*App Information page/);
  });

  it.each([
    ['appStoreVersions with id v1 was already added to another reviewSubmission with id s2', /release__submission_status/],
    ['There is another reviewSubmissions with id s2 still in progress.', /release__cancel_submission/],
    ['maximum limit=5 of concurrency has reached', /empty drafts count/],
    ['Resource is not in cancellable state', /waiting for review or in review/],
    ['reviewSubmission state does not allow adding more items.', /release__submit_items/],
  ])('%s', (detail, fix) => {
    expect(hintFor(409, [{ code: 'STATE_ERROR', title: 'Resource state is invalid.', detail }])).toMatch(fix);
  });

  it('still helps when Apple leaves the reasons out, and stays out of other errors', () => {
    expect(hintFor(409, refused({}))).toMatch(/preflight__check_version/);
    expect(hintFor(409, [{ title: 'Something else' }])).toMatch(/current resource state/);
  });

  it('names only tools that exist', () => {
    const names = new Set([...OPERATIONS.map((o) => toolNameFor(o)), ...MACRO_TOOLS.map((t) => t.name)]);
    const text = [...Object.values(FIX_BY_RESOURCE), ...RELEASE_TOOLS.map((t) => t.description), ...(hintFor(409, refused({})) ?? '').split(' ')].join(' ');
    for (const [name] of text.matchAll(/[a-z0-9_]+__[a-z0-9_]+/g)) expect(names.has(name), name).toBe(true);
  });
});
