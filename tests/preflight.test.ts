/**
 * `preflight__check_version` — the checklist, not the calls.
 *
 * Each of these gaps is one field on one resource, and each one comes back as
 * a rejection or a stalled version days after the submission. What is worth
 * testing is that the tool reads the field Apple actually enforces, and that a
 * blank that is *supposed* to be blank does not become a finding: a preflight
 * that cries wolf is one the reader learns to skip.
 */
import { describe, it, expect, vi } from 'vitest';
import { executePreflightTool, PREFLIGHT_TOOLS } from '../src/tools/preflight.js';
import { RELEASE_TOOLS } from '../src/tools/release.js';
import { METADATA_I18N_TOOLS } from '../src/tools/metadata-i18n.js';
import { AscApiError } from '../src/core/errors.js';
import { readFileSync } from 'node:fs';
import { OPERATIONS } from '../src/generated/operations.js';
import { encodeToolName, toolNameFor } from '../src/core/registry.js';

interface Overrides {
  version?: Record<string, unknown>;
  build?: Record<string, unknown> | null;
  review?: Record<string, unknown> | null;
  localizations?: Record<string, unknown>[];
  screenshots?: Record<string, unknown>[];
  placements?: Record<string, unknown>[];
  submission?: boolean;
}

/** A version with nothing wrong with it, which each test then breaks one way. */
function fakeHttp(o: Overrides = {}) {
  const included: any[] = [];
  const relationships: any = {};

  if (o.build !== null) {
    included.push({
      type: 'builds',
      id: 'b-1',
      attributes: { version: '412', processingState: 'VALID', expired: false, usesNonExemptEncryption: false, ...o.build },
    });
    relationships.build = { data: { id: 'b-1' } };
  }
  if (o.review !== null) {
    included.push({
      type: 'appStoreReviewDetails',
      id: 'r-1',
      attributes: {
        contactFirstName: 'Eray', contactLastName: 'Endes',
        contactPhone: '+90...', contactEmail: 'x@example.com',
        demoAccountRequired: false, ...o.review,
      },
    });
    relationships.appStoreReviewDetail = { data: { id: 'r-1' } };
  }

  const localizations = o.localizations ?? [
    { locale: 'en-US', description: 'A description.', keywords: 'quran,islam', whatsNew: 'Fixes.' },
  ];

  const get = vi.fn(async (path: string) => {
    if (path === '/v1/apps') {
      return { data: [{ id: '6636549188', attributes: { name: 'Ask Quran', bundleId: 'com.milowda.askquranai' } }] };
    }
    if (path.endsWith('/placements')) return { data: o.placements ?? [] };
    if (path.includes('/appStoreVersionLocalizations')) {
      return {
        data: localizations.map((l, i) => ({
          id: `l-${i}`,
          attributes: l,
          relationships: { appScreenshotSets: { data: i === 0 ? [{ id: 'set-1' }] : [] } },
        })),
        included: [{ type: 'appScreenshotSets', id: 'set-1', attributes: { screenshotDisplayType: 'APP_IPHONE_67' } }],
      };
    }
    if (path.includes('/appStoreVersions')) {
      return {
        data: [
          {
            id: 'v-320',
            attributes: { versionString: '3.2.0', appStoreState: 'PREPARE_FOR_SUBMISSION', ...o.version },
            relationships,
          },
        ],
        included,
      };
    }
    if (path.includes('/appScreenshots')) {
      return { data: o.screenshots ?? [{ id: 's-1', attributes: { assetDeliveryState: { state: 'COMPLETE' } } }] };
    }
    if (path.includes('/reviewSubmissions')) {
      return o.submission
        ? { data: [{ id: 'sub-1' }], included: [{ type: 'reviewSubmissionItems', id: 'i-1', relationships: {} }] }
        : { data: [] };
    }
    return { data: [] };
  });
  return { get } as any;
}

const run = (o: Overrides = {}) =>
  executePreflightTool('preflight__check_version', { app: 'Ask Quran' }, { http: fakeHttp(o) }) as Promise<any>;

describe('preflight__check_version', () => {
  it('is read-only and says so, since a client decides what to auto-approve from that', () => {
    expect(PREFLIGHT_TOOLS[0].annotations?.readOnlyHint).toBe(true);
  });

  it('passes a complete version and lists what it looked at', async () => {
    const res = await run();
    expect(res.ready).toBe(true);
    expect(res.blocking).toEqual([]);
    // Ready never covers what the API cannot see; those are named every time.
    expect(res.manualChecks.map((c: any) => c.check)).toEqual(['App Privacy', 'EU trader status', 'Agreements, tax and banking']);
    expect(res.checked).toContain('export compliance answered');
    expect(res.version).toBe('3.2.0');
  });

  it('catches a build that is still processing, and says to wait rather than to act', async () => {
    const res = await run({ build: { processingState: 'PROCESSING' } });
    expect(res.ready).toBe(false);
    const gap = res.blocking.find((b: any) => b.check === 'build');
    expect(gap.problem).toContain('PROCESSING');
    expect(gap.fixWith).toContain('wait');
  });

  it('catches the unanswered export compliance question, which has no error of its own', async () => {
    // null, not false: false is an answer. Apple parks the version at
    // WAITING_FOR_EXPORT_COMPLIANCE and reports nothing.
    const res = await run({ build: { usesNonExemptEncryption: null } });
    expect(res.ready).toBe(false);
    expect(res.blocking.map((b: any) => b.check)).toContain('export compliance');
  });

  it('asks for a demo account only when the app says one is required', async () => {
    const notRequired = await run({ review: { demoAccountRequired: false, demoAccountName: '', demoAccountPassword: '' } });
    expect(notRequired.ready).toBe(true);

    const required = await run({ review: { demoAccountRequired: true, demoAccountName: '', demoAccountPassword: '' } });
    expect(required.ready).toBe(false);
    expect(required.blocking[0].problem).toContain('demoAccountName and demoAccountPassword');
  });

  it('blocks on a missing description and only warns about missing keywords', async () => {
    const res = await run({
      localizations: [
        { locale: 'en-US', description: 'A description.', keywords: 'quran' },
        { locale: 'tr', description: '', keywords: '' },
      ],
    });
    expect(res.blocking.map((b: any) => b.check)).toContain('localizations');
    expect(res.blocking.map((b: any) => b.problem).join()).toContain('tr');
    expect(res.warnings.join()).toContain('keywords');
  });

  it('catches a screenshot set that holds no images, and one that failed to deliver', async () => {
    const empty = await run({ screenshots: [] });
    expect(empty.blocking.map((b: any) => b.problem).join()).toMatch(/No locale has screenshot images/);

    const failed = await run({ screenshots: [{ id: 's-1', attributes: { assetDeliveryState: { state: 'FAILED' } } }] });
    expect(failed.blocking.map((b: any) => b.problem).join()).toContain('failed to deliver');
  });

  it('counts library image placements and reports a failed placement', async () => {
    const image = { id: 'placement-1', attributes: { placementType: 'APP_SCREENSHOT', state: 'PARENT_APPROVED' }, relationships: { image: { data: { id: 'asset-1' } } } };
    const ready = await run({ screenshots: [], placements: [image] });
    expect(ready.blocking.filter((b: any) => b.check === 'screenshots')).toEqual([]);
    const failed = await run({ screenshots: [], placements: [{ ...image, attributes: { ...image.attributes, state: 'FAILED' } }] });
    expect(failed.blocking).toEqual(expect.arrayContaining([expect.objectContaining({ check: 'screenshots', fixWith: 'media__upload' })]));
    const processing = await run({ screenshots: [], placements: [{ ...image, attributes: { ...image.attributes, state: 'ASSET_PROCESSING' } }] });
    expect(processing.blocking).toEqual(expect.arrayContaining([expect.objectContaining({ check: 'screenshots', fixWith: 'media__list' })]));
  });

  it('says an open review submission does not carry this version', async () => {
    const res = await run({ submission: true });
    expect(res.warnings.join()).toContain('not one of them');
  });

  it('refuses to grade a version that has moved past editing', async () => {
    // Reporting "ready: true" on a version already in review would be a true
    // sentence answering a question nobody asked.
    const res = await run({ version: { appStoreState: 'IN_REVIEW' } });
    expect(res.ready).toBe(false);
    expect(res.blocking).toEqual([]);
    expect(res.checked).toEqual([]);
    expect(res.warnings[0]).toContain('IN_REVIEW');
    // Required by the output schema, so a strict client accepts this answer too.
    expect(res.manualChecks.map((c: any) => c.check)).toContain('App Privacy');
  });
});

// Every route below is an actual relationship in the checked-in Apple spec.
// Unrecognised reads fail so a typo cannot masquerade as an empty catalog.
const subscriptionTool = 'preflight__check_subscription';
const catalogSubscription = (id = 's1') => ({
  id, type: 'subscriptions', attributes: {
    name: 'Monthly', productId: `com.example.${id}`, state: 'READY_TO_SUBMIT',
    subscriptionPeriod: 'ONE_MONTH', familySharable: false, reviewNote: 'Open Settings to subscribe.',
  },
});
const catalogGroup = (id = 'g1') => ({ id, attributes: { referenceName: 'Premium' } });
const subscriptionLocale = (locale = 'en-US') => ({ id: locale, attributes: { locale, name: 'Premium', description: 'Full access.' } });
const groupLocale = (locale = 'en-US') => ({ id: locale, attributes: { locale, name: 'Premium' } });
function catalogHttp(overrides: Record<string, any> = {}) {
  const routes: Record<string, any> = {
    '/v1/apps/1': { data: { id: '1', attributes: { name: 'Example' } } },
    '/v1/apps': { data: [{ id: '1', attributes: { name: 'Example', bundleId: 'com.example' } }] },
    '/v1/apps/1/subscriptionGroups': { data: [catalogGroup()] },
    '/v1/subscriptionGroups/g1/subscriptions': { data: [catalogSubscription()] },
    '/v1/subscriptionGroups/g1/versions': { data: [{ id: 'gv1', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } }] },
    '/v1/subscriptionGroupVersions/gv1/localizations': { data: [groupLocale()] },
    ...overrides,
  };
  const get = vi.fn(async (path: string, _params?: any) => {
    const fallback: Record<string, any> = {
      versions: { data: [{ id: 'sv1', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } }] },
      localizations: { data: [subscriptionLocale()] },
      prices: { data: [{ id: 'price1' }] },
      planAvailabilities: { data: [{ id: 'plan1' }] },
      availableTerritories: { data: [{ id: 'USA' }] },
      appStoreReviewScreenshot: { data: { id: 'shot1', attributes: { assetDeliveryState: { state: 'COMPLETE' } } } },
    };
    const response = Object.hasOwn(routes, path) ? routes[path] :
      path.match(/^\/v1\/subscriptions\/[^/]+\/versions$/) ? fallback.versions : fallback[path.split('/').at(-1)!];
    if (response instanceof Error) throw response;
    if (!response) throw new Error(`Unexpected read: ${path}`);
    return response;
  });
  return { get } as any;
}
const runCatalog = (overrides: Record<string, any> = {}, args: Record<string, unknown> = { app: '1', subscription: 'com.example.s1' }) =>
  executePreflightTool(subscriptionTool, args, { http: catalogHttp(overrides) }) as Promise<any>;

describe(subscriptionTool, () => {
  it('does not tell an approved group to create an undeletable new draft', async () => {
    const result = await runCatalog({ '/v1/subscriptionGroups/g1/versions': { data: [{ id: 'approved-group', attributes: { version: 1, state: 'APPROVED' } }] } });
    expect(result.subscriptions[0].findings.some((f: any) => f.fixWith === 'sub_group_vers__create')).toBe(false);
    expect(result.subscriptions[0].ready).toBe(true);
  });
  it('gives an actionable group-draft ambiguity error without suggesting version_id', async () => {
    const versions = { data: [
      { id: 'gv1', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } },
      { id: 'gv2', attributes: { version: 2, state: 'DEVELOPER_REJECTED' } },
    ] };
    await expect(runCatalog({ '/v1/subscriptionGroups/g1/versions': versions }, { app: '1', group: 'g1' }))
      .rejects.toThrow(/Resolve the duplicate group drafts in App Store Connect/);
    await expect(runCatalog({ '/v1/subscriptionGroups/g1/versions': versions }, { app: '1', group: 'g1' }))
      .rejects.not.toThrow(/Pass version_id/);
  });
  it('uses current spec endpoints, valid sparse fields and explicit one-page limits', async () => {
    const http = catalogHttp();
    await executePreflightTool(subscriptionTool, { app: '1', group: 'g1' }, { http });
    const spec = JSON.parse(readFileSync('spec/openapi.json', 'utf8'));
    for (const [path, params] of http.get.mock.calls) {
      const route = Object.keys(spec.paths).find((p) => new RegExp(`^${p.replaceAll('{id}', '[^/]+')}$`).test(path));
      expect(route, path).toBeTruthy();
      const operation = spec.paths[route!].get;
      expect(operation.deprecated).not.toBe(true);
      expect(JSON.parse(readFileSync('spec/deprecated-overrides.json', 'utf8')).some((x: any) => x.operationId === operation.operationId)).toBe(false);
      const parameters = operation.parameters ?? [];
      if (parameters.some((p: any) => p.name === 'limit')) expect(params.limit, path).toBeGreaterThan(0);
      for (const [name, value] of Object.entries(params ?? {})) {
        const parameter = parameters.find((p: any) => p.name === name);
        expect(parameter, `${path}: ${name}`).toBeTruthy();
        if (name.startsWith('fields[')) {
          for (const field of String(value).split(',')) expect(parameter.schema.items.enum).toContain(field);
        }
      }
    }
  });
  it('every finding names an existing current fix tool in the curation sheet', async () => {
    const sub = catalogSubscription();
    Object.assign(sub.attributes, { name: '', productId: '', subscriptionPeriod: '', familySharable: null, reviewNote: '' });
    const result = await runCatalog({
      '/v1/subscriptionGroups/g1/subscriptions': { data: [sub] },
      '/v1/subscriptionGroupVersions/gv1/localizations': { data: [] },
      '/v1/subscriptionVersions/sv1/localizations': { data: [] },
      '/v1/subscriptions/s1/prices': { data: [] },
      '/v1/subscriptions/s1/planAvailabilities': { data: [] },
      '/v1/subscriptions/s1/appStoreReviewScreenshot': { data: null },
    }, { app: '1', subscription: 's1' });
    const csv = readFileSync('spec/profiles.csv', 'utf8');
    const fixes = [...result.subscriptions[0].findings.map((f: any) => f.fixWith),
      'sub_locs_v2__update', 'sub_group_locs_v2__update',
      'sub_plan_avails__available_terrs__replace'];
    for (const fix of fixes) {
      if (fix === 'media__upload') {
        expect(csv).toMatch(/core,,media__upload,/);
        continue;
      }
      const op = OPERATIONS.find((o) => toolNameFor(o) === fix);
      expect(op, fix).toBeTruthy();
      expect(op!.readOnly, fix).toBe(false);
      expect(csv).toMatch(new RegExp(`monetization,subscription,${encodeToolName(op!.name)},`));
    }
  });
  it('treats only screenshot 404 as absence and propagates other API errors', async () => {
    const result = await runCatalog({ '/v1/subscriptions/s1/appStoreReviewScreenshot': new AscApiError('missing', 404) });
    expect(result.subscriptions[0].ready).toBe(false);
    for (const status of [401, 403, 429, 500]) {
      const error = new AscApiError('API failure', status);
      await expect(runCatalog({ '/v1/subscriptions/s1/appStoreReviewScreenshot': error })).rejects.toBe(error);
    }
    const error = new AscApiError('forbidden', 403);
    await expect(runCatalog({ '/v1/subscriptions/s1/planAvailabilities': error })).rejects.toBe(error);
  });
  it('blocks a failed review screenshot upload', async () => {
    const result = await runCatalog({ '/v1/subscriptions/s1/appStoreReviewScreenshot': { data: { id: 'shot1', attributes: { assetDeliveryState: { state: 'FAILED' } } } } });
    expect(result.subscriptions[0].ready).toBe(false);
    expect(result.subscriptions[0].findings[0].problem).toContain('failed asset delivery');
  });
  it('is idempotent and read-only, and accepts a ready subscription with family sharing disabled', async () => {
    expect(PREFLIGHT_TOOLS.find((t) => t.name === subscriptionTool)?.annotations).toEqual({ readOnlyHint: true, idempotentHint: true });
    const result = await runCatalog();
    expect(result.subscriptions).toEqual([{
      id: 's1', productId: 'com.example.s1', name: 'Monthly', state: 'READY_TO_SUBMIT',
      version: { id: 'sv1', number: 1, state: 'PREPARE_FOR_SUBMISSION' }, otherVersions: [],
      ready: true, findings: [], truncated: [],
    }]);
    expect(result.group).toBeUndefined();
    expect(result.note).toContain('Apple approval is not predicted');
  });

  it.each(['s1', 'com.example.s1', 'Monthly'])('resolves subscription selector %s within the app', async (subscription) => {
    expect((await runCatalog({}, { app: '1', subscription })).subscriptions[0].id).toBe('s1');
  });
  it.each(['Example', 'com.example', '1'])('resolves app selector %s', async (app) => {
    expect((await runCatalog({}, { app, subscription: 's1' })).app).toBe('Example (1)');
  });
  it.each([
    ['localizations', 'localizations', 'sub_locs_v2__create'],
    ['prices', 'price', 'sub_prices__create'],
    ['planAvailabilities', 'availability', 'sub_plan_avails__create'],
    ['appStoreReviewScreenshot', 'review screenshot', 'media__upload'],
  ])('blocks on empty %s', async (relationship, check, fixWith) => {
    const result = await runCatalog({ [relationship === 'localizations' ? '/v1/subscriptionVersions/sv1/localizations' : `/v1/subscriptions/s1/${relationship}`]: { data: relationship === 'appStoreReviewScreenshot' ? null : [] } });
    expect(result.subscriptions[0].ready).toBe(false);
    expect(result.subscriptions[0].findings).toContainEqual(expect.objectContaining({ check, severity: 'blocking', fixWith }));
  });
  it('blocks on no available territories, including multiple empty plans', async () => {
    const result = await runCatalog({
      '/v1/subscriptions/s1/planAvailabilities': { data: [{ id: 'plan1' }, { id: 'plan2' }] },
      '/v1/subscriptionPlanAvailabilities/plan1/availableTerritories': { data: [] },
      '/v1/subscriptionPlanAvailabilities/plan2/availableTerritories': { data: [] },
    });
    expect(result.subscriptions[0].findings).toContainEqual(expect.objectContaining({ check: 'territories', severity: 'blocking', fixWith: 'sub_plan_avails__available_terrs__replace' }));
  });
  it('checks more than the first plan before concluding there are no territories', async () => {
    const result = await runCatalog({
      '/v1/subscriptions/s1/planAvailabilities': { data: [{ id: 'plan1' }, { id: 'plan2' }] },
      '/v1/subscriptionPlanAvailabilities/plan1/availableTerritories': { data: [] },
    });
    expect(result.subscriptions[0].ready).toBe(true);
  });
  it.each(['name', 'productId', 'subscriptionPeriod'])('blocks on missing %s', async (field) => {
    const sub = catalogSubscription();
    (sub.attributes as any)[field] = null;
    const result = await runCatalog({ '/v1/subscriptionGroups/g1/subscriptions': { data: [sub] } }, { app: '1', subscription: 's1' });
    expect(result.subscriptions[0].findings).toContainEqual(expect.objectContaining({ check: field, severity: 'blocking' }));
    expect(result.subscriptions[0].ready).toBe(false);
  });
  it('warns about missing review note and family-sharing value without claiming they are required', async () => {
    const sub = catalogSubscription();
    Object.assign(sub.attributes, { reviewNote: '  ', familySharable: null, state: 'MISSING_METADATA' });
    const result = (await runCatalog({ '/v1/subscriptionGroups/g1/subscriptions': { data: [sub] } })).subscriptions[0];
    expect(result.ready).toBe(true);
    expect(result.state).toBe('MISSING_METADATA');
    expect(result.findings.map((f: any) => [f.check, f.severity])).toEqual([['family sharing', 'warning'], ['review note', 'warning']]);
  });
  it.each(['name', 'description'])('blocks on a localization missing %s', async (field) => {
    const loc = subscriptionLocale();
    (loc.attributes as any)[field] = ' ';
    const result = await runCatalog({ '/v1/subscriptionVersions/sv1/localizations': { data: [loc] } });
    expect(result.subscriptions[0].findings).toContainEqual(expect.objectContaining({ severity: 'blocking', problem: `Localization en-US is missing ${field}.`, fixWith: 'sub_locs_v2__update' }));
  });
  it('warns on locales present on the group but missing on the subscription', async () => {
    const result = await runCatalog({ '/v1/subscriptionGroupVersions/gv1/localizations': { data: [groupLocale(), groupLocale('tr')] } });
    expect(result.subscriptions[0].ready).toBe(true);
    expect(result.subscriptions[0].findings).toEqual([expect.objectContaining({ check: 'locale coverage', severity: 'warning', problem: expect.stringContaining('tr') })]);
  });
  it('blocks both the group and each subscription when group localizations are absent', async () => {
    const result = await runCatalog({ '/v1/subscriptionGroupVersions/gv1/localizations': { data: [] } }, { app: '1', group: 'Premium' });
    expect(result.group.ready).toBe(false);
    expect(result.group.findings).toEqual([expect.objectContaining({ check: 'group localizations', severity: 'blocking', fixWith: 'sub_group_locs_v2__create' })]);
    expect(result.subscriptions[0].ready).toBe(false);
  });
  it('blocks on a group localization missing its display name', async () => {
    const result = await runCatalog({ '/v1/subscriptionGroupVersions/gv1/localizations': { data: [{ id: 'gl1', attributes: { locale: 'tr', name: '' } }] } });
    expect(result.subscriptions[0].findings).toContainEqual(expect.objectContaining({ severity: 'blocking', fixWith: 'sub_group_locs_v2__update' }));
  });
  it('checks every subscription in a group up to the cap and never follows next', async () => {
    const http = catalogHttp({ '/v1/subscriptionGroups/g1/subscriptions': { data: Array.from({ length: 21 }, (_, i) => catalogSubscription(`s${i}`)), links: { next: '/do-not-follow' } } });
    const result: any = await executePreflightTool(subscriptionTool, { app: '1', group: 'g1' }, { http });
    expect(result.subscriptions).toHaveLength(20);
    expect(result.group.checkedSubscriptions).toBe(20);
    expect(result.group.truncated.join()).toContain('20 rows');
    expect(http.get.mock.calls.filter(([p]: [string]) => p.endsWith('/prices'))).toHaveLength(20);
    expect(http.get.mock.calls.some(([p]: [string]) => p.includes('s20/'))).toBe(false);
  });
  it('blocks an empty group', async () => {
    const result = await runCatalog({ '/v1/subscriptionGroups/g1/subscriptions': { data: [] } }, { app: '1', group: 'g1' });
    expect(result.group.ready).toBe(false);
    expect(result.group.findings[0].fixWith).toBe('subs__create');
  });
  it('makes group ready false if any member has a blocking finding', async () => {
    const result = await runCatalog({
      '/v1/subscriptionGroups/g1/subscriptions': { data: [catalogSubscription(), catalogSubscription('s2')] },
      '/v1/subscriptions/s2/prices': { data: [] },
    }, { app: '1', group: 'g1' });
    expect(result.subscriptions.map((s: any) => s.ready)).toEqual([true, false]);
    expect(result.group.ready).toBe(false);
  });
  it('selects an editable draft by state and reports approved versions separately', async () => {
    const result = await runCatalog({ '/v1/subscriptions/s1/versions': { data: [
      { id: 'approved', attributes: { version: 9, state: 'APPROVED' } },
      { id: 'sv1', attributes: { version: 2, state: 'PREPARE_FOR_SUBMISSION' } },
    ] } });
    expect(result.subscriptions[0].version).toEqual({ id: 'sv1', number: 2, state: 'PREPARE_FOR_SUBMISSION' });
    expect(result.subscriptions[0].otherVersions).toEqual([{ id: 'approved', number: 9, state: 'APPROVED' }]);
  });
  it('accepts an explicit version_id and rejects multiple editable drafts', async () => {
    const versions = { data: [
      { id: 'sv1', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } },
      { id: 'sv2', attributes: { version: 2, state: 'DEVELOPER_REJECTED' } },
    ] };
    const overrides = { '/v1/subscriptions/s1/versions': versions };
    await expect(runCatalog(overrides)).rejects.toThrow(/Multiple editable/);
    const result = await runCatalog(overrides, { app: '1', subscription: 's1', version_id: 'sv1' });
    expect(result.subscriptions[0].version.id).toBe('sv1');
  });
  it('suggests only creating a version when no draft exists and never marks a truncated result ready', async () => {
    const result = await runCatalog({ '/v1/subscriptions/s1/versions': { data: [{ id: 'approved', attributes: { version: 1, state: 'APPROVED' } }] } });
    expect(result.subscriptions[0].ready).toBe(false);
    expect(result.subscriptions[0].findings.filter((f: any) => f.check === 'version').map((f: any) => f.fixWith)).toEqual(['sub_vers__create']);
    expect(result.subscriptions[0].otherVersions[0].state).toBe('APPROVED');
    const truncated = await runCatalog({ '/v1/subscriptionVersions/sv1/localizations': { data: [subscriptionLocale()], links: { next: '/more' } } });
    expect(truncated.subscriptions[0].ready).toBe(false);
  });

  it('rejects absent and ambiguous subscriptions rather than selecting the first', async () => {
    await expect(runCatalog({}, { app: '1', subscription: 'unknown' })).rejects.toThrow('No subscription matching');
    await expect(runCatalog({ '/v1/subscriptionGroups/g1/subscriptions': { data: [catalogSubscription(), catalogSubscription('s2')] } }, { app: '1', subscription: 'Monthly' })).rejects.toThrow('ambiguous');
  });
  it('rejects ambiguous matches across groups, and scopes subscription IDs to the app', async () => {
    await expect(runCatalog({
      '/v1/apps/1/subscriptionGroups': { data: [catalogGroup(), catalogGroup('g2')] },
      '/v1/subscriptionGroups/g2/subscriptions': { data: [catalogSubscription('s2')] },
    }, { app: '1', subscription: 'Monthly' })).rejects.toThrow('ambiguous');
    await expect(runCatalog({}, { app: '1', subscription: 'foreign-subscription-id' })).rejects.toThrow('No subscription matching');
  });
  it('rejects absent and ambiguous groups', async () => {
    await expect(runCatalog({}, { app: '1', group: 'Unknown' })).rejects.toThrow('No group matching');
    await expect(runCatalog({ '/v1/apps/1/subscriptionGroups': { data: [catalogGroup(), catalogGroup('g2')] } }, { app: '1', group: 'Premium' })).rejects.toThrow('ambiguous');
  });
  it.each([
    {}, { app: ' ' }, { app: '1' }, { app: '1', subscription: 's1', group: 'g1' },
    { app: '1', subscription: '' }, { app: '1', group: 1 }, { app: '1', subscription: null },
  ])('rejects invalid input before reading: %j', async (args) => {
    const http = catalogHttp();
    await expect(executePreflightTool(subscriptionTool, args, { http })).rejects.toThrow();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('reports truncation for inspected lists and does not infer missing unseen locales', async () => {
    const more = { next: '/unread' };
    const result = await runCatalog({
      '/v1/subscriptionGroupVersions/gv1/localizations': { data: [groupLocale('tr')], links: more },
      '/v1/subscriptionVersions/sv1/localizations': { data: [subscriptionLocale()], links: more },
      '/v1/subscriptions/s1/prices': { data: [{ id: 'price1' }], meta: { paging: { total: 10 } } },
      '/v1/subscriptions/s1/planAvailabilities': { data: [{ id: 'plan1' }], links: more },
      '/v1/subscriptionPlanAvailabilities/plan1/availableTerritories': { data: [{ id: 'USA' }], links: more },
    });
    // Only full-list checks carry truncation debt; presence is conclusive.
    expect(result.subscriptions[0].truncated).toHaveLength(3);
    expect(result.subscriptions[0].ready).toBe(false);
    expect(result.subscriptions[0].truncated.join()).not.toMatch(/prices|availableTerritories/);
    expect(result.subscriptions[0].findings).toEqual([]);
  });
  it('names each missing group locale once, though Apple lists a draft beside the approved copy', async () => {
    const result = await runCatalog({
      '/v1/subscriptionGroupVersions/gv1/localizations': { data: [groupLocale('tr'), groupLocale('tr'), groupLocale('en-US')] },
      '/v1/subscriptionVersions/sv1/localizations': { data: [subscriptionLocale()] },
    });
    const coverage = result.subscriptions[0].findings.find((f: any) => f.check === 'locale coverage');
    expect(coverage?.problem.match(/\btr\b/g)).toHaveLength(1);
  });
  it('never claims no availability or localizations when the cap hides rows', async () => {
    const result = await runCatalog({
      '/v1/subscriptions/s1/planAvailabilities': { data: [{ id: 'plan1' }], links: { next: '/unread' } },
      '/v1/subscriptionPlanAvailabilities/plan1/availableTerritories': { data: [] },
      '/v1/subscriptionVersions/sv1/localizations': { data: [], links: { next: '/unread' } },
    });
    expect(result.subscriptions[0].findings).toEqual([]);
    expect(result.subscriptions[0].truncated).toHaveLength(2);
    expect(result.subscriptions[0].ready).toBe(false);
  });
  it('reports truncated resolution, and refuses to claim an unambiguous name in a partial catalog', async () => {
    const overrides = { '/v1/apps/1/subscriptionGroups': { data: [catalogGroup()], links: { next: '/unread' } } };
    expect((await runCatalog(overrides)).truncated.join()).toContain('20 rows');
    await expect(runCatalog(overrides, { app: '1', subscription: 'unknown' })).rejects.toThrow('Search truncated');
    await expect(runCatalog(overrides, { app: '1', subscription: 'Monthly' })).rejects.toThrow('cannot establish');
    await expect(runCatalog({ '/v1/subscriptionGroups/g1/subscriptions': { data: [catalogSubscription()], meta: { paging: { total: 100 } } } }, { app: '1', subscription: 'Monthly' })).rejects.toThrow('Search truncated');
  });
});

describe('subscription preflight review regressions', () => {
  it('treats prices and available territories as presence checks even with more pages', async () => {
    const result = await runCatalog({
      '/v1/subscriptions/s1/prices': { data: [{ id: 'price' }], links: { next: '/unread' }, meta: { paging: { total: 175 } } },
      '/v1/subscriptionPlanAvailabilities/plan1/availableTerritories': { data: [{ id: 'USA' }], links: { next: '/unread' } },
    });
    expect(result.subscriptions[0]).toMatchObject({ ready: true, truncated: [], findings: [] });
  });
  it('does not claim absence or readiness from an empty partial price page', async () => {
    const result = await runCatalog({ '/v1/subscriptions/s1/prices': { data: [], links: { next: '/unread' } } });
    expect(result.subscriptions[0].ready).toBe(false);
    expect(result.subscriptions[0].truncated).toHaveLength(1);
    expect(result.subscriptions[0].findings.some((f: any) => f.check === 'price')).toBe(false);
  });
  it.each(['REJECTED', 'WAITING_FOR_REVIEW', 'IN_REVIEW'])('reports subscription %s without suggesting another draft', async (state) => {
    for (const explicit of [false, true]) {
      const result = await runCatalog({ '/v1/subscriptions/s1/versions': { data: [{ id: 'sv1', attributes: { version: 1, state } }] } }, { app: '1', subscription: 's1', ...(explicit ? { version_id: 'sv1' } : {}) });
      expect(result.subscriptions[0].version.state).toBe(state);
      expect(result.subscriptions[0].ready).toBe(false);
      expect(result.subscriptions[0].findings).toContainEqual(expect.objectContaining({ check: 'version state', problem: expect.stringContaining(state), fixWith: 'sub_vers__get' }));
      expect(result.subscriptions[0].findings.some((f: any) => f.fixWith === 'sub_vers__create')).toBe(false);
    }
  });
  it.each(['REJECTED', 'WAITING_FOR_REVIEW', 'IN_REVIEW'])('reports group %s without suggesting another draft', async (state) => {
    const result = await runCatalog({ '/v1/subscriptionGroups/g1/versions': { data: [{ id: 'gv1', attributes: { version: 1, state } }] } }, { app: '1', group: 'g1' });
    expect(result.group.version.state).toBe(state);
    expect(result.group.ready).toBe(false);
    expect(result.group.findings).toContainEqual(expect.objectContaining({ check: 'group version state', problem: expect.stringContaining(state), fixWith: 'sub_group_vers__get' }));
    expect(result.group.findings.some((f: any) => f.fixWith === 'sub_group_vers__create')).toBe(false);
  });
});

describe('shared version lookup in preflight', () => {
  it('checks a version on the second page with its included build and refuses hidden pages', async () => {
    const http = fakeHttp({ version: { platform: 'IOS' } });
    const original = http.get.getMockImplementation()!;
    const versionPage = await original('/v1/apps/6636549188/appStoreVersions');
    http.get.mockImplementation(async (path: string) => path.endsWith('/appStoreVersions')
      ? { data: [], links: { next: '/next-version' } } as any
      : path === '/next-version' ? versionPage : original(path));
    expect((await executePreflightTool('preflight__check_version', { app: 'Ask Quran' }, { http }) as any).ready).toBe(true);
    http.get.mockImplementation(async (path: string) => path.endsWith('/appStoreVersions')
      ? { ...versionPage, meta: { paging: { total: 2 } } } as any : original(path));
    await expect(executePreflightTool('preflight__check_version', { app: 'Ask Quran' }, { http })).rejects.toThrow(/truncated/);
  });
});

describe('distribution:version write and check descriptions', () => {
  it('says ready: true leaves App Privacy, EU trader status and agreements to manualChecks', () => {
    const d = PREFLIGHT_TOOLS.find((t) => t.name === 'preflight__check_version')!.description;
    expect(d).toMatch(/ready: true does not cover App Privacy, EU trader status or agreements/);
    expect(d).toMatch(/manualChecks/);
  });

  it('flags submitting and writing store text as destructive writes', () => {
    const writes = [...RELEASE_TOOLS.filter((t) => !t.annotations?.readOnlyHint), ...METADATA_I18N_TOOLS.filter((t) => t.name === 'metadata_ai__apply_localizations')];
    expect(writes.map((t) => t.name)).toEqual(['release__submit', 'release__submit_items', 'release__cancel_submission', 'metadata_ai__apply_localizations']);
    for (const t of writes) expect(t.annotations, t.name).toEqual({ readOnlyHint: false, destructiveHint: true, idempotentHint: false });
  });
});

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('preflight bounded concurrency and deterministic ordering', () => {
  it('preflight__check_version runs reviewSubmissions and locale reads concurrently within the cap of 8', async () => {
    const locales = Array.from({ length: 12 }, (_, i) => ({
      locale: `loc-${i}`,
      description: 'Desc.',
      keywords: 'kw',
      whatsNew: 'Notes.',
    }));
    let inFlight = 0;
    let maxInFlight = 0;
    let locsInFlight = false;
    let reviewSubmissionsOverlappedWithLocs = false;

    const get = vi.fn(async (path: string) => {
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      if (path.includes('/appStoreVersionLocalizations')) locsInFlight = true;
      if (path.includes('/reviewSubmissions') && locsInFlight) reviewSubmissionsOverlappedWithLocs = true;
      try {
        await delay(10);
        if (path === '/v1/apps') {
          return { data: [{ id: '1', attributes: { name: 'Example', bundleId: 'com.example' } }] };
        }
        if (path.endsWith('/placements')) return { data: [] };
        if (path.includes('/appStoreVersionLocalizations')) {
          return {
            data: locales.map((l, i) => ({
              id: `l-${i}`,
              attributes: l,
              relationships: { appScreenshotSets: { data: [{ id: `set-${i}-a` }, { id: `set-${i}-b` }] } },
            })),
          };
        }
        if (path.includes('/appStoreVersions')) {
          return {
            data: [{
              id: 'v-1',
              attributes: { versionString: '1.0.0', appStoreState: 'PREPARE_FOR_SUBMISSION', platform: 'IOS' },
              relationships: {
                build: { data: { id: 'b-1' } },
                appStoreReviewDetail: { data: { id: 'r-1' } },
              },
            }],
            included: [
              { type: 'builds', id: 'b-1', attributes: { version: '1', processingState: 'VALID', expired: false, usesNonExemptEncryption: false } },
              { type: 'appStoreReviewDetails', id: 'r-1', attributes: { contactFirstName: 'A', contactLastName: 'B', contactPhone: '+1', contactEmail: 'a@b.c', demoAccountRequired: false } },
            ],
          };
        }
        if (path.includes('/appScreenshots')) {
          return { data: [{ id: 's-1', attributes: { assetDeliveryState: { state: 'COMPLETE' } } }] };
        }
        if (path.includes('/reviewSubmissions')) return { data: [] };
        throw new Error(`Unexpected path: ${path}`);
      } finally {
        if (path.includes('/appStoreVersionLocalizations')) locsInFlight = false;
        inFlight--;
      }
    });

    const res: any = await executePreflightTool('preflight__check_version', { app: 'Example' }, { http: { get } as any });
    expect(res.ready).toBe(true);
    expect(reviewSubmissionsOverlappedWithLocs).toBe(true);
    expect(maxInFlight).toBeGreaterThan(1);
    expect(maxInFlight).toBeLessThanOrEqual(8);
  });

  it('preflight__check_version preserves deterministic blocking and warnings order when later locales resolve first', async () => {
    const locales = [
      { locale: 'en-US', description: '', keywords: '', whatsNew: 'New' },
      { locale: 'de-DE', description: 'Desc', keywords: 'kw', whatsNew: '' },
      { locale: 'fr-FR', description: 'Desc', keywords: 'kw', whatsNew: 'New' },
    ];
    const get = vi.fn(async (path: string) => {
      if (path === '/v1/apps') {
        return { data: [{ id: '1', attributes: { name: 'Example', bundleId: 'com.example' } }] };
      }
      if (path.includes('/l-0/') && path.endsWith('/placements')) {
        await delay(30);
        return { data: [{ id: 'p-0', attributes: { placementType: 'APP_SCREENSHOT', state: 'FAILED' }, relationships: { image: { data: { id: 'img-0' } } } }] };
      }
      if (path.includes('/l-1/') && path.endsWith('/placements')) {
        await delay(15);
        return { data: [{ id: 'p-1', attributes: { placementType: 'APP_SCREENSHOT', state: 'ASSET_PROCESSING' }, relationships: { image: { data: { id: 'img-1' } } } }] };
      }
      if (path.includes('/l-2/') && path.endsWith('/placements')) {
        await delay(2);
        return { data: [{ id: 'p-2', attributes: { placementType: 'APP_SCREENSHOT', state: 'FAILED' }, relationships: { image: { data: { id: 'img-2' } } } }] };
      }
      if (path.includes('/appStoreVersionLocalizations')) {
        return {
          data: locales.map((l, i) => ({
            id: `l-${i}`,
            attributes: l,
            relationships: { appScreenshotSets: { data: [{ id: `set-${i}-0` }, { id: `set-${i}-1` }] } },
          })),
        };
      }
      if (path.includes('/appStoreVersions')) {
        return {
          data: [{
            id: 'v-1',
            attributes: { versionString: '1.0.0', appStoreState: 'PREPARE_FOR_SUBMISSION', platform: 'IOS' },
            relationships: {
              build: { data: { id: 'b-1' } },
              appStoreReviewDetail: { data: { id: 'r-1' } },
            },
          }],
          included: [
            { type: 'builds', id: 'b-1', attributes: { version: '1', processingState: 'VALID', expired: false, usesNonExemptEncryption: false } },
            { type: 'appStoreReviewDetails', id: 'r-1', attributes: { contactFirstName: 'A', contactLastName: 'B', contactPhone: '+1', contactEmail: 'a@b.c', demoAccountRequired: false } },
          ],
        };
      }
      if (path.includes('/appScreenshotSets/set-')) {
        // Reverse delay so later sets and later locales finish earlier.
        const match = path.match(/set-(\d+)-(\d+)/)!;
        const locIdx = Number(match[1]);
        const setIdx = Number(match[2]);
        await delay((2 - locIdx) * 12 + (1 - setIdx) * 5);
        return {
          data: [{ id: `s-${locIdx}-${setIdx}`, attributes: { assetDeliveryState: { state: setIdx === 0 ? 'FAILED' : 'COMPLETE' } } }],
        };
      }
      if (path.includes('/reviewSubmissions')) {
        await delay(1);
        return { data: [{ id: 'sub-1' }], included: [{ type: 'reviewSubmissionItems', id: 'i-1', relationships: {} }] };
      }
      throw new Error(`Unexpected path: ${path}`);
    });

    const res: any = await executePreflightTool('preflight__check_version', { app: 'Example' }, { http: { get } as any });
    expect(res.ready).toBe(false);
    expect(res.blocking.map((b: any) => b.problem)).toEqual([
      'No description in 1 locale(s): en-US.',
      'Screenshot placement p-0 in en-US failed.',
      '1 screenshot(s) in en-US failed to deliver.',
      'Screenshot placement p-1 in de-DE is still processing; Apple refuses the submission until it finishes. Check again later, and replace it if it stays stuck.',
      '1 screenshot(s) in de-DE failed to deliver.',
      'Screenshot placement p-2 in fr-FR failed.',
      '1 screenshot(s) in fr-FR failed to deliver.',
    ]);
    expect(res.warnings).toEqual([
      'No keywords in 1 locale(s): en-US. Apple accepts this; it costs search placement.',
      `"What's New" is filled in for some locales and empty in 1: de-DE. Required only on an update, and inconsistent here.`,
      'An open review submission exists with 1 item(s), and this version is not one of them.',
    ]);
  });

  it('preflight__check_subscription bounds concurrency between 2 and 8 in group mode and single-subscription mode', async () => {
    const subs = Array.from({ length: 10 }, (_, i) => catalogSubscription(`s${i + 1}`));
    let inFlight = 0;
    let maxInFlight = 0;
    const baseHttp = catalogHttp({
      '/v1/subscriptionGroups/g1/subscriptions': { data: subs },
      ...Object.fromEntries(subs.map((s) => [
        `/v1/subscriptions/${s.id}/planAvailabilities`,
        { data: [{ id: `${s.id}-p1` }, { id: `${s.id}-p2` }, { id: `${s.id}-p3` }] },
      ])),
    });
    const delayedHttp = {
      get: vi.fn(async (path: string, params?: any) => {
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        try {
          await delay(8);
          return await baseHttp.get(path, params);
        } finally {
          inFlight--;
        }
      }),
    } as any;

    const groupRes: any = await executePreflightTool(subscriptionTool, { app: '1', group: 'g1' }, { http: delayedHttp });
    expect(groupRes.group.ready).toBe(true);
    expect(groupRes.subscriptions).toHaveLength(10);
    expect(delayedHttp.get).toHaveBeenCalledTimes(85);
    expect(maxInFlight).toBeGreaterThan(1);
    expect(maxInFlight).toBeLessThanOrEqual(8);

    // Single-subscription mode across 12 groups.
    inFlight = 0;
    maxInFlight = 0;
    const manyGroups = Array.from({ length: 12 }, (_, i) => catalogGroup(`g${i + 1}`));
    const singleBase = catalogHttp({
      '/v1/apps/1/subscriptionGroups': { data: manyGroups },
      ...Object.fromEntries(manyGroups.map((g, i) => [
        `/v1/subscriptionGroups/${g.id}/subscriptions`,
        { data: i === 10 ? [catalogSubscription('target')] : [] },
      ])),
      '/v1/subscriptionGroups/g11/versions': { data: [{ id: 'gv11', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } }] },
      '/v1/subscriptionGroupVersions/gv11/localizations': { data: [groupLocale()] },
    });
    const singleHttp = {
      get: vi.fn(async (path: string, params?: any) => {
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        try {
          await delay(8);
          return await singleBase.get(path, params);
        } finally {
          inFlight--;
        }
      }),
    } as any;

    const singleRes: any = await executePreflightTool(subscriptionTool, { app: '1', subscription: 'com.example.target' }, { http: singleHttp });
    expect(singleRes.subscriptions[0].id).toBe('target');
    expect(singleRes.subscriptions[0].ready).toBe(true);
    expect(maxInFlight).toBeGreaterThan(1);
    expect(maxInFlight).toBeLessThanOrEqual(8);
  });

  it('preflight__check_subscription preserves deterministic order when later groups, subscriptions, plans, and branches resolve first', async () => {
    // 1) Group mode: later subscriptions and faster branches (screenshot/prices/plans) resolve before versions/localizations.
    const subs = [catalogSubscription('s1'), catalogSubscription('s2'), catalogSubscription('s3')];
    const baseGroupHttp = catalogHttp({
      '/v1/subscriptionGroups/g1/subscriptions': { data: subs, links: { next: '/more-subs' } },
      '/v1/subscriptionGroupVersions/gv1/localizations': { data: [groupLocale('en-US')], links: { next: '/more-glocs' } },
      '/v1/subscriptions/s1/versions': { data: [{ id: 'sv1', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } }] },
      '/v1/subscriptions/s2/versions': { data: [{ id: 'sv2', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } }] },
      '/v1/subscriptions/s3/versions': { data: [{ id: 'sv3', attributes: { version: 1, state: 'PREPARE_FOR_SUBMISSION' } }] },
      '/v1/subscriptionVersions/sv1/localizations': { data: [], links: { next: '/more-slocs-1' } },
      '/v1/subscriptionVersions/sv2/localizations': { data: [] },
      '/v1/subscriptionVersions/sv3/localizations': { data: [] },
      '/v1/subscriptions/s1/prices': { data: [], links: { next: '/more-prices-1' } },
      '/v1/subscriptions/s2/prices': { data: [] },
      '/v1/subscriptions/s3/prices': { data: [] },
      '/v1/subscriptions/s1/planAvailabilities': { data: [{ id: 'p1' }, { id: 'p2' }], links: { next: '/more-plans-1' } },
      '/v1/subscriptionPlanAvailabilities/p1/availableTerritories': { data: [], links: { next: '/more-t1' } },
      '/v1/subscriptionPlanAvailabilities/p2/availableTerritories': { data: [], links: { next: '/more-t2' } },
      '/v1/subscriptions/s1/appStoreReviewScreenshot': new AscApiError('missing', 404),
      '/v1/subscriptions/s2/appStoreReviewScreenshot': { data: null },
      '/v1/subscriptions/s3/appStoreReviewScreenshot': { data: null },
    });
    const outOfOrderGroupHttp = {
      get: vi.fn(async (path: string, params?: any) => {
        if (path.includes('/subscriptionGroups/g1/subscriptions')) await delay(25);
        else if (path.includes('/subscriptions/s1/versions')) await delay(35);
        else if (path.includes('/subscriptions/s2/versions')) await delay(18);
        else if (path.includes('/subscriptions/s3/versions')) await delay(2);
        else if (path.includes('/p1/availableTerritories')) await delay(25);
        else if (path.includes('/p2/availableTerritories')) await delay(2);
        else if (path.endsWith('/appStoreReviewScreenshot')) await delay(1);
        else if (path.endsWith('/prices')) await delay(3);
        return baseGroupHttp.get(path, params);
      }),
    } as any;

    const groupRes: any = await executePreflightTool(subscriptionTool, { app: '1', group: 'g1' }, { http: outOfOrderGroupHttp });
    expect(groupRes.subscriptions.map((s: any) => s.id)).toEqual(['s1', 's2', 's3']);
    // Group truncation order: subscriptions before group localizations.
    expect(groupRes.group.truncated).toEqual([
      '/v1/subscriptionGroups/g1/subscriptions: truncated at one page (20 rows); additional rows were not inspected.',
      '/v1/subscriptionGroupVersions/gv1/localizations: truncated at one page (200 rows); additional rows were not inspected.',
    ]);
    // Per-subscription truncation order: groupTruncated -> localizations -> prices -> planAvailabilities -> p1 -> p2.
    expect(groupRes.subscriptions[0].truncated).toEqual([
      '/v1/subscriptionGroups/g1/subscriptions: truncated at one page (20 rows); additional rows were not inspected.',
      '/v1/subscriptionGroupVersions/gv1/localizations: truncated at one page (200 rows); additional rows were not inspected.',
      '/v1/subscriptionVersions/sv1/localizations: truncated at one page (200 rows); additional rows were not inspected.',
      '/v1/subscriptions/s1/prices: truncated at one page (1 rows); additional rows were not inspected.',
      '/v1/subscriptions/s1/planAvailabilities: truncated at one page (5 rows); additional rows were not inspected.',
      '/v1/subscriptionPlanAvailabilities/p1/availableTerritories: truncated at one page (1 rows); additional rows were not inspected.',
      '/v1/subscriptionPlanAvailabilities/p2/availableTerritories: truncated at one page (1 rows); additional rows were not inspected.',
    ]);
    // Findings order within s2: localizations -> locale coverage -> price -> review screenshot (even though screenshot resolved first).
    expect(groupRes.subscriptions[1].findings.map((f: any) => f.check)).toEqual([
      'localizations',
      'locale coverage',
      'price',
      'review screenshot',
    ]);
    // 404 on s1 review screenshot produced a missing screenshot finding.
    expect(groupRes.subscriptions[0].findings.map((f: any) => f.check)).toEqual(['review screenshot']);

    // 2) Single-subscription mode: later groups resolve before earlier groups; truncated and ambiguity IDs follow groups.rows order.
    const groups = [catalogGroup('g1'), catalogGroup('g2'), catalogGroup('g3')];
    const baseSingleHttp = catalogHttp({
      '/v1/apps/1/subscriptionGroups': { data: groups },
      '/v1/subscriptionGroups/g1/subscriptions': { data: [catalogSubscription('s1')], links: { next: '/more-g1' } },
      '/v1/subscriptionGroups/g2/subscriptions': { data: [], links: { next: '/more-g2' } },
      '/v1/subscriptionGroups/g3/subscriptions': { data: [catalogSubscription('s3')], links: { next: '/more-g3' } },
    });
    const outOfOrderSingleHttp = {
      get: vi.fn(async (path: string, params?: any) => {
        if (path.includes('/g1/subscriptions')) await delay(30);
        else if (path.includes('/g2/subscriptions')) await delay(15);
        else if (path.includes('/g3/subscriptions')) await delay(2);
        return baseSingleHttp.get(path, params);
      }),
    } as any;

    // Ambiguous name 'Monthly' matches s1 (g1) and s3 (g3) — IDs must be listed in groups.rows order (s1, s3).
    await expect(executePreflightTool(subscriptionTool, { app: '1', subscription: 'Monthly' }, { http: outOfOrderSingleHttp }))
      .rejects.toThrow('"Monthly" is ambiguous: s1, s3.');

    // Exact productId lookup succeeds and reports truncated notes in groups.rows order (g1, g2, g3).
    const singleRes: any = await executePreflightTool(subscriptionTool, { app: '1', subscription: 'com.example.s1' }, { http: outOfOrderSingleHttp });
    expect(singleRes.truncated).toEqual([
      '/v1/subscriptionGroups/g1/subscriptions: truncated at one page (50 rows); additional rows were not inspected.',
      '/v1/subscriptionGroups/g2/subscriptions: truncated at one page (50 rows); additional rows were not inspected.',
      '/v1/subscriptionGroups/g3/subscriptions: truncated at one page (50 rows); additional rows were not inspected.',
    ]);
  });

  it('propagates 401, 403, 429, and 500 on appStoreReviewScreenshot while treating 404 as absence under concurrent execution', async () => {
    const subs = [catalogSubscription('s1'), catalogSubscription('s2')];
    for (const status of [401, 403, 429, 500]) {
      const error = new AscApiError(`API failure ${status}`, status);
      const base = catalogHttp({
        '/v1/subscriptionGroups/g1/subscriptions': { data: subs },
        '/v1/subscriptions/s1/appStoreReviewScreenshot': new AscApiError('missing', 404),
        '/v1/subscriptions/s2/appStoreReviewScreenshot': error,
      });
      const http = {
        get: vi.fn(async (path: string, params?: any) => {
          await delay(5);
          return base.get(path, params);
        }),
      } as any;
      await expect(executePreflightTool(subscriptionTool, { app: '1', group: 'g1' }, { http })).rejects.toBe(error);
    }
  });
});
