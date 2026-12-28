/**
 * Submitting for review, as one call instead of three that must go in order.
 *
 * Apple's names hide a dance and the descriptions in `scripts/describe.ts`
 * already say so: `review_submissions.create` takes an *app*, not a version,
 * and makes an EMPTY container. The version arrives as a separate item. And
 * nothing reaches Apple until `submitted` is patched true on the submission.
 *
 * An agent that stops after the POST reports a release it did not ship. That
 * is not a hypothetical — it is why those three descriptions are worded the
 * way they are, each naming the next call. This closes the gap instead of
 * describing it, which is the test the issue sets for a workflow macro:
 * deterministic order, and one approval instead of three.
 *
 * It also refuses to submit something that will bounce. `preflight__check_version`
 * already knows what Apple enforces — a build still processing, an unanswered
 * export-compliance question, a locale with no description — and running it
 * first is the one thing no chain of raw calls remembers to do.
 */
import type { McpToolDefinition } from '../core/registry.js';
import type { AscHttpClient } from '../core/http.js';
import { AscApiError } from '../core/errors.js';
import { resolveApp, type ResolvedApp } from '../core/resolve-app.js';
import { createHash } from 'node:crypto';
import { PLATFORMS, PLATFORM_NAMES, EDITABLE_STATES, executePreflightTool, pickVersion, readAppStoreVersions } from './preflight.js';
import { verdictFor } from './account.js';
import { APPROVED_STATES, PRODUCT_APPROVED_STATES } from '../core/review-states.js';
import type { DialogText } from '../core/native-confirm.js';
import { appLabel, listText } from './pricing.js';

/** Relationship names accepted by Apple's ReviewSubmissionItemCreateRequest. */
export const REVIEW_ITEM_TYPES = [
  'appCustomProductPageVersion', 'appStoreVersionExperiment', 'appStoreVersionExperimentV2',
  'appEvent', 'appAssetLibraryImage', 'appAssetLibraryVideo', 'backgroundAssetVersion',
  'gameCenterAchievementVersion', 'gameCenterActivityVersion', 'gameCenterChallengeVersion',
  'gameCenterLeaderboardVersion', 'gameCenterLeaderboardSetVersion',
  'inAppPurchaseVersion', 'subscriptionVersion', 'subscriptionGroupVersion', 'retentionMessageVersion',
] as const;
// Apple answers 400 when one request includes both experiment relationships; V2 is the live one.
const ITEM_INCLUDES = ['appStoreVersion', ...REVIEW_ITEM_TYPES.filter((t) => t !== 'appStoreVersionExperiment')].join(',');
type ReviewItem = { type: string; id: string };
export const REVIEW_RESOURCE_TYPES: Record<string, string> = {
  appCustomProductPageVersion: 'appCustomProductPageVersions',
  appStoreVersionExperiment: 'appStoreVersionExperiments',
  appStoreVersionExperimentV2: 'appStoreVersionExperiments',
  appEvent: 'appEvents', appAssetLibraryImage: 'appAssetLibraryImages',
  appAssetLibraryVideo: 'appAssetLibraryVideos', backgroundAssetVersion: 'backgroundAssetVersions',
  gameCenterAchievementVersion: 'gameCenterAchievementVersions',
  gameCenterActivityVersion: 'gameCenterActivityVersions',
  gameCenterChallengeVersion: 'gameCenterChallengeVersions',
  gameCenterLeaderboardVersion: 'gameCenterLeaderboardVersions',
  gameCenterLeaderboardSetVersion: 'gameCenterLeaderboardSetVersions',
  inAppPurchaseVersion: 'inAppPurchaseVersions', subscriptionVersion: 'subscriptionVersions',
  subscriptionGroupVersion: 'subscriptionGroupVersions', retentionMessageVersion: 'retentionMessageVersions',
  appStoreVersion: 'appStoreVersions',
};
const RESOURCE_TYPES = REVIEW_RESOURCE_TYPES;
const VERSIONED_ITEMS = new Set([
  'appCustomProductPageVersion', 'backgroundAssetVersion', 'gameCenterActivityVersion',
  'gameCenterChallengeVersion', 'inAppPurchaseVersion', 'subscriptionVersion',
  'subscriptionGroupVersion',
  'gameCenterAchievementVersion', 'gameCenterLeaderboardVersion', 'gameCenterLeaderboardSetVersion',
]);
function itemKey(item: ReviewItem): string { return `${item.type}/${item.id}`; }
function itemFromResource(row: any): ReviewItem | undefined {
  const found: ReviewItem[] = [];
  for (const type of ['appStoreVersion', ...REVIEW_ITEM_TYPES]) {
    const id = row?.relationships?.[type]?.data?.id;
    if (id) found.push({ type, id: String(id) });
  }
  return found.length === 1 ? found[0] : undefined;
}
function listedItems(rows: any[]): ReviewItem[] {
  return rows.map((row) => {
    const item = itemFromResource(row);
    if (!item) throw new AscApiError(`Review submission item ${row?.id ?? '(no id)'} has no unique included relationship; refusing to submit unseen content.`, 0);
    return item;
  });
}
function planFingerprint(appId: string, platform: string, submissionId: string | undefined, items: ReviewItem[]): string {
  return createHash('sha256').update(JSON.stringify([appId, platform, submissionId ?? null, items.map(itemKey).sort()])).digest('base64url');
}
function completeRows(res: any, what: string): any[] {
  const rows = res?.data;
  if (!Array.isArray(rows) || res?.links?.next || Number(res?.meta?.paging?.total ?? 0) > rows.length) {
    throw new AscApiError(`${what} response is missing or truncated; refusing to choose or submit.`, 0);
  }
  return rows;
}

/** Max concurrent read requests issued during release companion checks and history scans. */
export const RELEASE_READ_CONCURRENCY = 5;

function createLimiter(limit: number) {
  let active = 0;
  const queue: Array<() => void> = [];
  return async <T>(fn: () => Promise<T>): Promise<T> => {
    if (active >= limit) {
      await new Promise<void>((resolve) => queue.push(resolve));
    }
    active++;
    try {
      return await fn();
    } finally {
      active--;
      const next = queue.shift();
      if (next) next();
    }
  };
}

function limitedReader(http: AscHttpClient, limit = RELEASE_READ_CONCURRENCY): AscHttpClient {
  const run = createLimiter(limit);
  return {
    get: ((path: string, query?: any) => run(() => http.get(path, query))) as AscHttpClient['get'],
  } as AscHttpClient;
}

function memo<T>(cache: Map<string, Promise<T>>, key: string, load: () => Promise<T>): Promise<T> {
  let pending = cache.get(key);
  if (!pending) {
    pending = load();
    cache.set(key, pending);
  }
  return pending;
}

export const RELEASE_TOOLS: McpToolDefinition[] = [
  {
    name: 'release__submit',
    description:
      'Send an App Store version to Apple for review in one call — it opens the submission, ' +
      'puts the version in it, and hands it over. Checks first that the version is actually ' +
      'submittable and refuses rather than submitting something that will bounce. Use this ' +
      'instead of opening an empty review submission by hand, which by itself sends nothing.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID (com.example.app) or numeric Apple ID.' },
        version: {
          type: 'string',
          description: 'Version string (e.g. "3.2.0"). Defaults to the newest editable version.',
        },
        platform: {
          type: 'string',
          enum: PLATFORMS,
          description: 'Which platform’s version. Needed when the app has one on more than one platform.',
        },
        skip_preflight: {
          type: 'boolean',
          description:
            'Submit even when the pre-flight finds blocking gaps. Off by default, and worth ' +
            'leaving off: every gap it reports is one Apple enforces.',
        },
      },
      required: ['app'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string' },
        version: { type: 'string' },
        platform: { type: 'string' },
        submissionId: { type: 'string' },
        state: { type: 'string' },
        steps: {
          type: 'array',
          description: 'What was done, in order, so a partial run says where it stopped.',
          items: { type: 'string' },
        },
        preflight: { type: 'object' },
      },
      required: ['app', 'version', 'steps'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
  {
    name: 'release__submit_items',
    description: 'Submit reviewable product, retention message, marketing, Game Center or asset versions to Apple in one call. Set with_app_version=true when the first item needs the platform’s editable App Store version in the same submission. The confirmation lists every existing and new item before submission.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID or numeric Apple ID.' },
        platform: { type: 'string', enum: PLATFORMS, description: 'Review platform. Required when the app has more than one eligible platform.' },
        with_app_version: { type: 'boolean', description: 'Add the platform’s single editable App Store version to the same submission.' },
        items: { type: 'array', minItems: 1, items: {
          type: 'object', properties: {
            type: { type: 'string', enum: [...REVIEW_ITEM_TYPES] },
            id: { type: 'string', minLength: 1 },
          }, required: ['type', 'id'], additionalProperties: false,
        } },
      }, required: ['app', 'items'],
    },
    outputSchema: {
      type: 'object', properties: {
        app: { type: 'string' }, platform: { type: 'string' }, submissionId: { type: 'string' },
        state: { type: 'string' }, steps: { type: 'array', items: { type: 'string' } },
        items: { type: 'array', items: { type: 'object', properties: { type: { type: 'string' }, id: { type: 'string' } }, required: ['type', 'id'] } },
      }, required: ['app', 'platform', 'steps', 'items'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
  {
    name: 'release__submission_status',
    description:
      'Show where an app stands in App Review: each open submission and the latest finished one, with its ' +
      'state, how long ago it was sent, every item in it and whose move it is. For a version not sent ' +
      'yet, lists what blocks it. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID or numeric Apple ID.' },
        platform: { type: 'string', enum: PLATFORMS, description: 'Only this platform. Defaults to all of them.' },
      },
      required: ['app'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string' },
        submissions: { type: 'array', items: { type: 'object', properties: {
          id: { type: 'string' }, platform: { type: 'string' }, state: { type: 'string' },
          submittedDate: { type: 'string' },
          hoursSinceSubmitted: { type: 'number', description: 'Since it was sent, not since the state last changed: Apple does not give that time.' },
          waitingOn: { type: 'string', description: 'you, Apple, or nobody.' },
          next: { type: 'string' },
          items: { type: 'array', items: { type: 'object', properties: {
            type: { type: 'string' }, id: { type: 'string' }, itemId: { type: 'string', description: 'The review submission item, for review_submission_items__update.' },
            state: { type: 'string', description: 'Apple’s decision on this item.' },
            version: { type: 'string' }, versionState: { type: 'string' },
          } } },
        } } },
        drafts: { type: 'array', description: 'App versions that are not in review.', items: { type: 'object', properties: {
          version: { type: 'string' }, platform: { type: 'string' }, state: { type: 'string' }, next: { type: 'string' },
          blocking: { type: 'array', items: { type: 'object', properties: {
            check: { type: 'string' }, problem: { type: 'string' }, fixWith: { type: 'string' },
          } } },
        } } },
        notes: { type: 'array', items: { type: 'string' } },
      },
      required: ['app', 'submissions', 'drafts', 'notes'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'release__cancel_submission',
    description:
      'Withdraw a submission from App Review while it is waiting for review or in review, then say when ' +
      'it can be submitted again. Everything in the submission is withdrawn together, and a new ' +
      'submission starts review from the beginning.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID or numeric Apple ID.' },
        platform: { type: 'string', enum: PLATFORMS, description: 'Needed when submissions are in review on more than one platform.' },
        submission_id: { type: 'string', description: 'Needed when one platform has more than one submission in review.' },
      },
      required: ['app'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string' }, platform: { type: 'string' }, submissionId: { type: 'string' }, state: { type: 'string' },
        canResubmit: { type: 'boolean' }, next: { type: 'string' },
        items: { type: 'array', items: { type: 'object', properties: { type: { type: 'string' }, id: { type: 'string' } }, required: ['type', 'id'] } },
      },
      required: ['app', 'platform', 'submissionId', 'items'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
];

export const RELEASE_TOOL_NAMES: ReadonlySet<string> = new Set(RELEASE_TOOLS.map((t) => t.name));

interface ReleaseContext {
  http: AscHttpClient;
  dryRun?: boolean;
  approvedPlanFingerprint?: string;
  requireApprovedPlan?: boolean;
  sleep?: (ms: number) => Promise<void>;
  signal?: AbortSignal;
}

export async function executeReleaseTool(
  name: string,
  args: Record<string, unknown>,
  ctx: ReleaseContext
): Promise<unknown> {
  if (!RELEASE_TOOL_NAMES.has(name)) throw new Error(`Unknown release tool: ${name}`);
  if (!args.app || typeof args.app !== 'string') throw new AscApiError('"app" is required.', 0);
  if (args.platform !== undefined && !PLATFORMS.includes(String(args.platform))) throw new AscApiError(`Unknown platform ${args.platform}.`, 0);
  if (name === 'release__submit_items') return submitItems(args, ctx);
  if (name === 'release__submission_status') return submissionStatus(args, ctx.http);
  if (name === 'release__cancel_submission') return cancelSubmission(args, ctx);

  const http = ctx.http;
  const app = await resolveApp(http, String(args.app));

  // The pre-flight resolves the version itself, and its answer names the one
  // it looked at — so this is also how the version gets chosen, rather than
  // resolving it twice and risking two different answers.
  let resolvedVersion: { id: string; versionString?: string; platform?: string } | undefined;
  const preflight = (await executePreflightTool(
    'preflight__check_version',
    {
      app: String(args.app),
      ...(args.version ? { version: args.version } : {}),
      ...(args.platform ? { platform: args.platform } : {}),
    },
    {
      http,
      resolvedApp: app,
      onVersionResolved: (v) => { resolvedVersion = v; },
    }
  )) as { version: string; platform: string; state: string; ready: boolean; blocking: Array<{ check: string; problem: string; fixWith: string }> };

  if (!preflight.ready && args.skip_preflight !== true) {
    throw new AscApiError(
      `${app.name} ${preflight.version} was not submitted — nothing was sent to Apple.\n` +
        preflight.blocking.map((b) => `  - ${b.check}: ${b.problem}\n    fix with ${b.fixWith}`).join('\n') +
        (preflight.blocking.length
          ? '\nEvery one of these is enforced by Apple. Pass skip_preflight=true to submit anyway.'
          : `\nVersion ${preflight.version} is ${preflight.state}, which is past the point of submitting.`),
      0
    );
  }

  // Reuse the version id and platform already resolved by preflight__check_version
  // instead of repeating readAppStoreVersions. Fall back only if preflight did not report an id.
  let versionId = resolvedVersion?.id;
  let versionPlatform = resolvedVersion?.platform ?? '';
  if (!versionId) {
    const versions = await readAppStoreVersions(http, app.id, preflight.version, preflight.platform, {
      // platform is load-bearing: the submission below is created for it, and a
      // sparse fieldset that omits it makes every macOS, tvOS and visionOS
      // submission silently claim to be iOS.
      'fields[appStoreVersions]': 'versionString,appStoreState,platform',
    });
    const version = versions.data.find(
      (v: any) =>
        String(v.attributes?.versionString ?? '') === preflight.version && v.attributes?.platform === preflight.platform
    );
    if (!version) throw new AscApiError(`Version ${preflight.version} disappeared between calls.`, 0);
    versionId = String(version.id);
    versionPlatform = String(version.attributes?.platform ?? '');
  }

  // Refused rather than defaulted. A submission carries a platform, and
  // guessing IOS for a macOS or visionOS version creates the submission
  // against the wrong one — which Apple accepts and nobody notices until the
  // release does not appear where it was meant to.
  if (!versionPlatform) {
    throw new AscApiError(
      `Apple returned no platform for version ${preflight.version}, and a review submission ` +
        `has to name one. Read the version with asvs__get to see what Apple ` +
        `reports, then try again — submitting without it would guess, and a submission ` +
        `created for the wrong platform is accepted and silently wrong.`,
      0
    );
  }

  const plan = await planSubmission(http, app.id, versionPlatform, [{ type: 'appStoreVersion', id: versionId }]);
  const submitted = await submitPlan(http, app.id, versionPlatform, plan, Boolean(ctx.dryRun), ctx.approvedPlanFingerprint, ctx.requireApprovedPlan);
  return {
    ...submitted, app: `${app.name} (${app.id})`, version: preflight.version,
    preflight: { ready: preflight.ready, warnings: (preflight as any).warnings ?? [] },
  };
}

/**
 * What the confirmation shows for `release__submit`: the app by name and the
 * version and platform it will pick, which the arguments may leave out. The
 * same rule as the submission itself, so the prompt cannot name one version
 * and submit another; an ambiguous call fails here, before anyone is asked.
 */
export async function releasePreviewArgs(
  args: Record<string, unknown>,
  http: AscHttpClient
): Promise<Record<string, unknown>> {
  const app = await resolveApp(http, String(args.app ?? ''));
  const versions = await readAppStoreVersions(http, app.id,
    args.version ? String(args.version).trim() : undefined, args.platform ? String(args.platform) : undefined);
  const version = pickVersion(
    app.name,
    versions.data,
    args.version ? String(args.version).trim() : undefined,
    args.platform ? String(args.platform) : undefined
  );
  const platform = String(version.attributes?.platform ?? '');
  const plan = await planSubmission(http, app.id, platform, [{ type: 'appStoreVersion', id: String(version.id) }]);
  await checkCompanions(http, app.id, platform, plan);
  return {
    app: `${app.name} (${app.id})`,
    version: version.attributes?.versionString,
    platform: PLATFORM_NAMES[platform] ?? platform,
    items: plan.items,
    existingItems: plan.existing,
    itemNames: { [itemKey({ type: 'appStoreVersion', id: String(version.id) })]: `Version ${version.attributes?.versionString}` },
    planFingerprint: planFingerprint(app.id, platform, plan.submission?.id, plan.items),
    ...(args.skip_preflight === true ? { skip_preflight: true } : {}),
  };
}

interface SubmissionPlan {
  submission?: any;
  existing: ReviewItem[];
  requested: ReviewItem[];
  items: ReviewItem[];
}
async function planSubmission(http: AscHttpClient, appId: string, platform: string, requested: ReviewItem[]): Promise<SubmissionPlan> {
  const open: any = await http.get(`/v1/apps/${encodeURIComponent(appId)}/reviewSubmissions`, {
    'filter[state]': 'READY_FOR_REVIEW', 'filter[platform]': platform, include: 'items', limit: 5,
  });
  const openRows = completeRows(open, 'Open review submissions');
  if (openRows.length > 1) throw new AscApiError('Open review submissions are ambiguous.', 0);
  const submission = openRows[0];
  let rows: any[] = [];
  if (submission) {
    const listed: any = await http.get(`/v1/reviewSubmissions/${encodeURIComponent(submission.id)}/items`, { include: ITEM_INCLUDES, limit: 200 });
    rows = completeRows(listed, 'Review submission items');
    const linked = submission.relationships?.items?.data;
    if (Array.isArray(linked) && linked.some((i: any) => !rows.some((r) => String(r.id) === String(i.id)))) {
      throw new AscApiError(`Review submission ${submission.id} lists an item absent from its items response.`, 0);
    }
  }
  const existing = [...new Map(listedItems(rows).map((i) => [itemKey(i), i])).values()];
  const oldAppVersion = existing.find((i) => i.type === 'appStoreVersion');
  const newAppVersion = requested.find((i) => i.type === 'appStoreVersion');
  if (oldAppVersion && newAppVersion && oldAppVersion.id !== newAppVersion.id) {
    throw new AscApiError(`Open submission ${submission.id} already contains app version ${oldAppVersion.id}; refusing to add a different app version ${newAppVersion.id}.`, 0);
  }
  const items = [...new Map([...existing, ...requested].map((i) => [itemKey(i), i])).values()];
  return { submission, existing, requested, items };
}

/** Source: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase
 * The first approved product of each IAP type / auto-renewable subscription is
 * an APP-level rule, not version === 1 on each product. A subscription only
 * needs its group version alongside it when that group has no approved version.
 * These reads precede every POST, including when a submission is reused. */
const HISTORICAL_STATES = 'WAITING_FOR_REVIEW,IN_REVIEW,UNRESOLVED_ISSUES,COMPLETING,COMPLETE';
const VERSION_PARENTS: Record<string, { relationship: string; path: string }> = {
  appCustomProductPageVersion: { relationship: 'appCustomProductPage', path: '/v1/appCustomProductPages/{id}/appCustomProductPageVersions' },
  backgroundAssetVersion: { relationship: 'backgroundAsset', path: '/v1/backgroundAssets/{id}/versions' },
  inAppPurchaseVersion: { relationship: 'inAppPurchase', path: '/v2/inAppPurchases/{id}/versions' },
  subscriptionVersion: { relationship: 'subscription', path: '/v1/subscriptions/{id}/versions' },
  subscriptionGroupVersion: { relationship: 'subscriptionGroup', path: '/v1/subscriptionGroups/{id}/versions' },
};
/** Source: https://developer.apple.com/help/app-store-connect/manage-subscriptions/configure-retention-messages
 * "You can submit a retention message as soon as you add text": no app version, first time or not. */
const STANDALONE_ITEMS = new Set(['retentionMessageVersion']);
interface CompanionReadCache {
  parentVersions: Map<string, Promise<any>>;
  productApproval: Map<string, Promise<boolean | undefined>>;
  historyList: Map<string, Promise<any>>;
  submissionItems: Map<string, Promise<any[]>>;
  historyByType: Map<string, Promise<boolean | undefined>>;
  subscriptions: Map<string, Promise<any>>;
  groupVersions: Map<string, Promise<any>>;
}

async function hasEarlierApprovedVersion(
  http: AscHttpClient,
  type: string,
  current: any,
  parentVersionsCache?: Map<string, Promise<any>>
): Promise<boolean | undefined> {
  const parent = VERSION_PARENTS[type];
  const id = parent && current?.relationships?.[parent.relationship]?.data?.id;
  if (!id) return undefined;
  const path = parent.path.replace('{id}', encodeURIComponent(id));
  const load = () => http.get(path, { limit: 100, ...(type === 'backgroundAssetVersion' ? { include: 'appStoreRelease' } : {}) });
  const res: any = parentVersionsCache ? await memo(parentVersionsCache, `${type}/${id}`, load) : await load();
  return approvedPresence(res, (row) => row.id !== current.id && versionApproved(type, row, res.included));
}

function versionApproved(type: string, row: any, included: any[] = []): boolean {
  if (type !== 'backgroundAssetVersion') return APPROVED_STATES.has(String(row?.attributes?.state ?? ''));
  const releaseId = row?.relationships?.appStoreRelease?.data?.id;
  return included.some((r) => r.type === 'backgroundAssetVersionAppStoreReleases' && r.id === releaseId && APPROVED_STATES.has(r.attributes?.state));
}
function approvedPresence(res: any, matches: (row: any) => boolean): boolean | undefined {
  if (!Array.isArray(res?.data)) return undefined;
  if (res.data.some(matches)) return true;
  if (res.links?.next || Number(res.meta?.paging?.total ?? 0) > res.data.length) return undefined;
  return false;
}
async function appHasApprovedProduct(http: AscHttpClient, appId: string, type: string, product: any): Promise<boolean | undefined> {
  if (type === 'inAppPurchaseVersion') {
    const productType = product?.attributes?.inAppPurchaseType;
    if (!productType) return undefined;
    const res: any = await http.get(`/v1/apps/${encodeURIComponent(appId)}/inAppPurchasesV2`, {
      'filter[state]': PRODUCT_APPROVED_STATES, 'filter[inAppPurchaseType]': productType,
      'fields[inAppPurchases]': 'state,inAppPurchaseType', limit: 1,
    });
    return approvedPresence(res, (r) => r.attributes?.inAppPurchaseType === productType && APPROVED_STATES.has(r.attributes?.state));
  }
  if (type === 'subscriptionVersion') {
    // This filter selects groups containing an approved subscription, across
    // the whole app; a new subscription can belong to a different group.
    const res: any = await http.get(`/v1/apps/${encodeURIComponent(appId)}/subscriptionGroups`, {
      'filter[subscriptions.state]': PRODUCT_APPROVED_STATES, limit: 1,
    });
    return approvedPresence(res, () => true);
  }
  return undefined;
}
async function previouslySubmitted(
  http: AscHttpClient,
  appId: string,
  platform: string,
  currentId: string | undefined,
  type: string,
  cache?: Pick<CompanionReadCache, 'historyList' | 'submissionItems'>
): Promise<boolean | undefined> {
  const loadHistory = () => http.get(`/v1/apps/${encodeURIComponent(appId)}/reviewSubmissions`, {
    'filter[platform]': platform, 'filter[state]': HISTORICAL_STATES, include: 'items', limit: 200,
  });
  const history: any = cache
    ? await memo(cache.historyList, `${appId}/${platform}`, loadHistory)
    : await loadHistory();
  const submissions = completeRows(history, 'Filtered review submission history')
    .filter((row) => String(row.id) !== currentId && HISTORICAL_STATES.split(',').includes(row.attributes?.state)
      && row.attributes?.platform === platform && Boolean(row.attributes?.submittedDate));
  const included = new Map((history?.included ?? []).filter((row: any) => row.type === 'reviewSubmissionItems').map((row: any) => [String(row.id), row]));
  // Apple may omit nested relationship data from included items. Read at most
  // MAX_HISTORY_READS eligible submissions in bounded batches, stopping at the
  // first batch containing an accepted match.
  const MAX_HISTORY_READS = 10;
  const limit = Math.min(submissions.length, MAX_HISTORY_READS);
  const loadSubmissionItems = (submissionId: string) => {
    const fetchItems = async () =>
      completeRows(
        await http.get(`/v1/reviewSubmissions/${encodeURIComponent(submissionId)}/items`, { include: ITEM_INCLUDES, limit: 200 }),
        'Historical review submission items'
      );
    return cache ? memo(cache.submissionItems, submissionId, fetchItems) : fetchItems();
  };
  for (let start = 0; start < limit; start += RELEASE_READ_CONCURRENCY) {
    const batch = submissions.slice(start, Math.min(start + RELEASE_READ_CONCURRENCY, limit));
    const settled = await Promise.allSettled(
      batch.map((submission) => {
        const linked: any[] | undefined = submission.relationships?.items?.data;
        const embedded = linked?.map((ref) => included.get(String(ref.id)));
        if (linked && embedded?.every((row) => row && itemFromResource(row))) {
          return Promise.resolve(embedded);
        }
        return loadSubmissionItems(String(submission.id));
      })
    );
    for (const result of settled) {
      if (result.status === 'rejected') throw result.reason;
      for (const row of result.value ?? []) {
        const item = itemFromResource(row);
        if (!item) throw new AscApiError(`Historical review submission item ${row?.id ?? '(no id)'} cannot be identified.`, 0);
        if (!row.attributes?.state) throw new AscApiError(`Historical review submission item ${row.id} has no state; cannot use it as first-submission evidence.`, 0);
        if (item.type === type && APPROVED_STATES.has(row.attributes?.state)) return true;
      }
    }
  }
  if (submissions.length > MAX_HISTORY_READS) {
    throw new AscApiError(`More than ${MAX_HISTORY_READS} historical submissions; cannot determine whether ${type} was previously submitted.`, 0);
  }
  // An empty v2 history is not proof that a product was never approved through
  // Apple's older submission resources.
  return undefined;
}
async function checkCompanions(http: AscHttpClient, appId: string, platform: string, plan: SubmissionPlan): Promise<void> {
  const hasAppVersion = plan.items.some((i) => i.type === 'appStoreVersion');
  const reader = limitedReader(http, RELEASE_READ_CONCURRENCY);
  const cache: CompanionReadCache = {
    parentVersions: new Map(),
    productApproval: new Map(),
    historyList: new Map(),
    submissionItems: new Map(),
    historyByType: new Map(),
    subscriptions: new Map(),
    groupVersions: new Map(),
  };

  const validateItem = async (item: ReviewItem): Promise<void> => {
    if (item.type === 'appStoreVersion' || STANDALONE_ITEMS.has(item.type)) return;
    let first: boolean | undefined;
    let version: any;
    let product: any;
    const isProduct = item.type === 'inAppPurchaseVersion' || item.type === 'subscriptionVersion';
    if (VERSIONED_ITEMS.has(item.type)) {
      const include = VERSION_PARENTS[item.type]?.relationship;
      const api = ['gameCenterAchievementVersion', 'gameCenterLeaderboardVersion', 'gameCenterLeaderboardSetVersion'].includes(item.type) ? 'v2' : 'v1';
      version = await reader.get(`/${api}/${RESOURCE_TYPES[item.type]}/${encodeURIComponent(item.id)}`,
        include ? { include: item.type === 'backgroundAssetVersion' ? `${include},appStoreRelease` : include } : undefined);
      product = (version?.included ?? []).find((row: any) => row.id === version?.data?.relationships?.[include ?? '']?.data?.id);
      if (APPROVED_STATES.has(String(product?.attributes?.state ?? '')) ||
        versionApproved(item.type, version?.data, version?.included)) first = false;
      else if (!hasAppVersion && !isProduct) {
        const earlier = await hasEarlierApprovedVersion(reader, item.type, version?.data, cache.parentVersions);
        if (earlier) first = false;
      }
    }
    if (first === undefined && !hasAppVersion && isProduct) {
      const key = `${item.type}/${product?.attributes?.inAppPurchaseType ?? ''}`;
      const approved = await memo(cache.productApproval, key, () => appHasApprovedProduct(reader, appId, item.type, product));
      if (approved === true) {
        first = false;
      } else {
        const earlier = await hasEarlierApprovedVersion(reader, item.type, version?.data, cache.parentVersions);
        if (earlier) first = false;
        else if (approved !== undefined) first = !approved;
      }
    }
    if (first === undefined && !hasAppVersion && !isProduct) {
      const historyKey = `${appId}/${platform}/${item.type}`;
      const found = await memo(cache.historyByType, historyKey, () => previouslySubmitted(reader, appId, platform, plan.submission?.id, item.type, cache));
      if (found === true) first = false;
    }
    if (first === undefined && !hasAppVersion) {
      throw new AscApiError(`Cannot establish whether ${itemKey(item)} is the first of its type. Add with_app_version=true or provide an open submission containing an editable app version.`, 0);
    }
    if (first && !hasAppVersion) throw new AscApiError(`First ${itemKey(item)} requires a new app version in the same review submission. Use with_app_version=true.`, 0);
    if (item.type === 'subscriptionVersion') {
      const subscriptionId = version?.data?.relationships?.subscription?.data?.id;
      if (!subscriptionId) throw new AscApiError(`Cannot verify the group for subscription version ${item.id}.`, 0);
      const subscription: any = await memo(cache.subscriptions, String(subscriptionId), () =>
        reader.get(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { include: 'group' })
      );
      const groupId = subscription?.data?.relationships?.group?.data?.id;
      if (!groupId) throw new AscApiError(`Cannot verify the group for subscription version ${item.id}.`, 0);
      const groupVersions: any = await memo(cache.groupVersions, String(groupId), () =>
        reader.get(`/v1/subscriptionGroups/${encodeURIComponent(groupId)}/versions`, { limit: 100 })
      );
      if (approvedPresence(groupVersions, (v) => APPROVED_STATES.has(v.attributes?.state))) return;
      const groupIds = new Set(completeRows(groupVersions, 'Subscription group versions').map((v: any) => String(v.id)));
      if (!plan.items.some((i) => i.type === 'subscriptionGroupVersion' && groupIds.has(i.id))) {
        throw new AscApiError(`First subscription version ${item.id} requires its subscription group version in the same review submission.`, 0);
      }
    }
  };

  let nextIndex = 0;
  let earliestErrorIndex = Infinity;
  const errors = new Map<number, unknown>();
  const worker = async () => {
    while (true) {
      const idx = nextIndex;
      if (idx >= plan.items.length || idx >= earliestErrorIndex) break;
      nextIndex++;
      try {
        await validateItem(plan.items[idx]);
      } catch (err) {
        errors.set(idx, err);
        if (idx < earliestErrorIndex) earliestErrorIndex = idx;
      }
    }
  };
  const workerCount = Math.min(RELEASE_READ_CONCURRENCY, plan.items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  if (earliestErrorIndex < Infinity) throw errors.get(earliestErrorIndex);
}

async function submitPlan(http: AscHttpClient, appId: string, platform: string, plan: SubmissionPlan, dryRun: boolean, approvedFingerprint?: string, requireApproval = false) {
  if (requireApproval && !approvedFingerprint) throw new AscApiError('The approved review item snapshot is missing; no write was sent.', 0);
  if (approvedFingerprint && approvedFingerprint !== planFingerprint(appId, platform, plan.submission?.id, plan.items)) {
    throw new AscApiError('Review submission changed since confirmation; no write was sent. Confirm the current item list again.', 0);
  }
  await checkCompanions(http, appId, platform, plan);
  const steps: string[] = [];
  if (dryRun) return {
    dryRun: true, platform, items: plan.items,
    wouldDo: [
      plan.submission ? `reuse review submission ${plan.submission.id}` : `open a review submission for app ${appId}`,
      `add ${plan.requested.filter((i) => !plan.existing.some((e) => itemKey(e) === itemKey(i))).length} missing items`,
      'patch submitted=true, which is the step that reaches Apple',
    ], steps,
  };
  let submission = plan.submission;
  const added: ReviewItem[] = [];
  let stoppedAt = 'opening the review submission';
  try {
    if (submission) steps.push(`Reused the open review submission ${submission.id}.`);
    else {
      const created: any = await http.request('POST', '/v1/reviewSubmissions', {
        body: { data: { type: 'reviewSubmissions', attributes: { platform }, relationships: { app: { data: { type: 'apps', id: appId } } } } },
      });
      submission = created?.data;
      if (!submission?.id) throw new AscApiError('Apple accepted the submission POST and returned no id.', 0);
      steps.push(`Opened review submission ${submission.id} — empty, and nothing sent yet.`);
    }
    for (const item of plan.requested) {
      if (plan.existing.some((e) => itemKey(e) === itemKey(item))) {
        steps.push(`${item.type} ${item.id} was already an item on it.`);
        continue;
      }
      stoppedAt = `adding ${itemKey(item)}`;
      await http.request('POST', '/v1/reviewSubmissionItems', {
        body: { data: { type: 'reviewSubmissionItems', relationships: {
          reviewSubmission: { data: { type: 'reviewSubmissions', id: submission.id } },
          [item.type]: { data: { type: RESOURCE_TYPES[item.type], id: item.id } },
        } } },
      });
      added.push(item);
      steps.push(`Added ${item.type} ${item.id} to it. Still nothing sent.`);
    }
    stoppedAt = 'verifying the final item list';
    const finalRead: any = await http.get(`/v1/reviewSubmissions/${encodeURIComponent(submission.id)}/items`, { include: ITEM_INCLUDES, limit: 200 });
    const actual = listedItems(completeRows(finalRead, 'Final review submission items')).map(itemKey).sort();
    const expected = plan.items.map(itemKey).sort();
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new AscApiError(`Final item list changed: expected ${expected.join(', ') || 'none'}; found ${actual.join(', ') || 'none'}.`, 0);
    }
    stoppedAt = 'setting submitted=true';
    const handed: any = await http.request('PATCH', `/v1/reviewSubmissions/${encodeURIComponent(submission.id)}`, {
      body: { data: { type: 'reviewSubmissions', id: submission.id, attributes: { submitted: true } } },
    });
    steps.push('Handed it to Apple (submitted=true). This is the step that starts the queue.');
    return { platform, items: plan.items, submissionId: String(submission.id), state: handed?.data?.attributes?.state ?? 'SUBMITTED', steps };
  } catch (err) {
    throw new AscApiError(
      `Review submission ${submission?.id ?? '(id not returned)'} stopped while ${stoppedAt}. ` +
      `Items confirmed added: ${added.map(itemKey).join(', ') || 'none'}. ` +
      `Steps: ${steps.join(' ') || 'none'}. The failed request may have reached Apple; inspect this submission before retrying. ` +
      `Cause: ${err instanceof Error ? err.message : String(err)}`,
      0
    );
  }
}

function parseRequested(value: unknown): ReviewItem[] {
  if (!Array.isArray(value) || !value.length) throw new AscApiError('items must be a non-empty array.', 0);
  const parsed = value.map((row: any) => {
    if (!row || !REVIEW_ITEM_TYPES.includes(row.type) || typeof row.id !== 'string' || !row.id.trim()) {
      throw new AscApiError('Each item needs a supported type and non-empty id.', 0);
    }
    return { type: row.type, id: row.id.trim() };
  });
  return [...new Map(parsed.map((item: ReviewItem) => [itemKey(item), item])).values()] as ReviewItem[];
}
async function itemTarget(http: AscHttpClient, app: ResolvedApp, requested: string | undefined, withAppVersion: boolean): Promise<{ platform: string; appVersion?: ReviewItem; version?: string; otherPlatforms?: string[] }> {
  if (requested && !PLATFORMS.includes(requested)) throw new AscApiError(`Unknown platform ${requested}.`, 0);
  if (requested && !withAppVersion) return { platform: requested };
  const { data: versions } = await readAppStoreVersions(http, app.id, undefined, requested);
  const selected = pickVersion(app.id, versions, undefined, requested);
  const platform = String(requested ?? selected.attributes?.platform ?? '');
  if (!platform) throw new AscApiError('Platform is missing; pass platform explicitly.', 0);
  if (!withAppVersion) {
    // Inferred from the one editable version: an app live elsewhere with no
    // draft there would not show. Said, not refused — the user sees it before
    // approving and can pass platform.
    const otherPlatforms: string[] = [];
    if (!requested) {
      const candidates = PLATFORMS.filter((p) => p !== platform);
      const probed = await Promise.all(
        candidates.map(async (other) => {
          const found: any = await http.get(`/v1/apps/${encodeURIComponent(app.id)}/appStoreVersions`,
            { 'filter[platform]': other, 'fields[appStoreVersions]': 'platform', limit: 1 });
          return found?.data?.length ? other : undefined;
        })
      );
      for (const other of probed) {
        if (other) otherPlatforms.push(other);
      }
    }
    return { platform, ...(otherPlatforms.length ? { otherPlatforms } : {}) };
  }
  const editable = versions.filter((v: any) => v.attributes?.platform === platform &&
    EDITABLE_STATES.has(v.attributes?.appStoreState));
  if (editable.length !== 1) throw new AscApiError(`Expected exactly one editable App Store version on ${platform}; found ${editable.length}. Pass a platform with one editable version or prepare one first.`, 0);
  const version = String(editable[0].attributes?.versionString ?? '');
  const preflight: any = await executePreflightTool(
    'preflight__check_version',
    { app: app.id, platform, version },
    { http, expectedVersionId: String(editable[0].id), resolvedApp: app }
  );
  if (!preflight.ready) throw new AscApiError(`App version ${version} cannot accompany these items: ${preflight.blocking.map((b: any) => `${b.check}: ${b.problem} (fix with ${b.fixWith})`).join('; ') || preflight.state}. Nothing was submitted.`, 0);
  return { platform, version, appVersion: { type: 'appStoreVersion', id: String(editable[0].id) } };
}
/** Said wherever the platform was guessed while the app has others. */
const platformNote = (platform: string, others?: string[]): string | undefined => others?.length
  ? `Goes to ${PLATFORM_NAMES[platform] ?? platform}, guessed from its editable version; the app also has ${others.map((o) => PLATFORM_NAMES[o] ?? o).join(', ')}. Pass platform to choose another.`
  : undefined;

async function submitItems(args: Record<string, unknown>, ctx: { http: AscHttpClient; dryRun?: boolean; approvedPlanFingerprint?: string; requireApprovedPlan?: boolean }) {
  const requested = parseRequested(args.items);
  const app = await resolveApp(ctx.http, String(args.app));
  const target = await itemTarget(ctx.http, app, args.platform ? String(args.platform) : undefined, args.with_app_version === true);
  if (target.appVersion) requested.unshift(target.appVersion);
  const plan = await planSubmission(ctx.http, app.id, target.platform, requested);
  const result = await submitPlan(ctx.http, app.id, target.platform, plan, Boolean(ctx.dryRun), ctx.approvedPlanFingerprint, ctx.requireApprovedPlan);
  const note = platformNote(target.platform, target.otherPlatforms);
  return { ...result, app: `${app.name} (${app.id})`, ...(note ? { platformNote: note } : {}) };
}

export async function releaseItemsPreviewArgs(args: Record<string, unknown>, http: AscHttpClient): Promise<Record<string, unknown>> {
  const requested = parseRequested(args.items);
  const app = await resolveApp(http, String(args.app ?? ''));
  const target = await itemTarget(http, app, args.platform ? String(args.platform) : undefined, args.with_app_version === true);
  if (target.appVersion) requested.unshift(target.appVersion);
  const plan = await planSubmission(http, app.id, target.platform, requested);
  await checkCompanions(http, app.id, target.platform, plan);
  return { app: `${app.name} (${app.id})`, platform: PLATFORM_NAMES[target.platform] ?? target.platform, items: plan.items,
    existingItems: plan.existing,
    ...(target.appVersion ? { version: target.version, itemNames: { [itemKey(target.appVersion)]: `Version ${target.version}` } } : {}),
    ...(target.otherPlatforms ? { platformNote: platformNote(target.platform, target.otherPlatforms) } : {}),
    planFingerprint: planFingerprint(app.id, target.platform, plan.submission?.id, plan.items) };
}

/** What the confirmation shows, for whichever release write is being asked about. */
export function releaseWritePreviewArgs(name: string, args: Record<string, unknown>, http: AscHttpClient): Promise<Record<string, unknown>> {
  if (name === 'release__submit_items') return releaseItemsPreviewArgs(args, http);
  if (name === 'release__cancel_submission') return cancelPreviewArgs(args, http);
  return releasePreviewArgs(args, http);
}

const OPEN_STATES = 'READY_FOR_REVIEW,WAITING_FOR_REVIEW,IN_REVIEW,UNRESOLVED_ISSUES,CANCELING,COMPLETING';
const CANCELLABLE_STATES = new Set(['WAITING_FOR_REVIEW', 'IN_REVIEW']);

/** Whose move a submission is, and what the move is. */
const SUBMISSION_VERDICTS: Record<string, { waitingOn: 'you' | 'Apple' | 'nobody'; next: string }> = {
  READY_FOR_REVIEW: { waitingOn: 'you', next: 'Never sent to Apple. Send it with release__submit (app version) or release__submit_items (anything else).' },
  WAITING_FOR_REVIEW: { waitingOn: 'Apple', next: 'In the queue; review has not started. To change something, withdraw it with release__cancel_submission.' },
  IN_REVIEW: { waitingOn: 'Apple', next: 'Apple is reviewing it. It can still be withdrawn with release__cancel_submission.' },
  UNRESOLVED_ISSUES: {
    waitingOn: 'you',
    next: 'Apple rejected at least one item. Read why in App Store Connect and fix it, mark each rejected item with ' +
      'review_submission_items__update (resolved: true), then send the same submission again with review_submissions__update (submitted: true).',
  },
  CANCELING: { waitingOn: 'Apple', next: 'Being withdrawn. Submit again once it is COMPLETE.' },
  COMPLETING: { waitingOn: 'Apple', next: 'Review is over and Apple is closing it. Nothing to do.' },
  COMPLETE: { waitingOn: 'nobody', next: 'Finished: reviewed or withdrawn. The item states say which.' },
};
const REJECTION_NOTE = 'Apple does not give the rejection text through the API. The user can read it, and reply, on the App Review page in App Store Connect.';

async function readSubmissionItems(http: AscHttpClient, id: string) {
  const res: any = await http.get(`/v1/reviewSubmissions/${encodeURIComponent(id)}/items`, { include: ITEM_INCLUDES, limit: 200 });
  return { rows: completeRows(res, 'Review submission items'), included: (res.included ?? []) as any[] };
}

async function submissionStatus(args: Record<string, unknown>, http: AscHttpClient) {
  const app = await resolveApp(http, String(args.app));
  const platform = args.platform ? String(args.platform) : undefined;
  const reader = limitedReader(http);
  const path = `/v1/apps/${encodeURIComponent(app.id)}/reviewSubmissions`;
  const scope = { ...(platform ? { 'filter[platform]': platform } : {}), limit: 200 };
  const [open, finished, versions] = await Promise.all([
    reader.get(path, { ...scope, 'filter[state]': OPEN_STATES }) as Promise<any>,
    reader.get(path, { ...scope, 'filter[state]': 'COMPLETE' }) as Promise<any>,
    readAppStoreVersions(reader, app.id, undefined, platform),
  ]);

  const latest = new Map<string, any>();
  for (const row of finished?.data ?? []) {
    const key = String(row.attributes?.platform ?? '');
    const best = latest.get(key);
    if (!best || String(row.attributes?.submittedDate ?? '') > String(best.attributes?.submittedDate ?? '')) latest.set(key, row);
  }

  const submissions = await Promise.all([...completeRows(open, 'Open review submissions'), ...latest.values()].map(async (row) => {
    const { rows, included } = await readSubmissionItems(reader, String(row.id));
    const items = rows.map((item) => {
      const target = itemFromResource(item);
      const version = target?.type === 'appStoreVersion'
        ? included.find((i) => i.type === 'appStoreVersions' && i.id === target.id)?.attributes : undefined;
      return {
        type: target?.type ?? 'unknown', id: target?.id ?? String(item.id), itemId: String(item.id), state: String(item.attributes?.state ?? 'unknown'),
        ...(version ? { version: String(version.versionString ?? ''), versionState: String(version.appStoreState ?? '') } : {}),
      };
    });
    const state = String(row.attributes?.state ?? 'unknown');
    const sent = row.attributes?.submittedDate as string | undefined;
    const verdict = SUBMISSION_VERDICTS[state] ?? { waitingOn: 'nobody' as const, next: `Apple reports ${state}.` };
    // A finished review can still leave the version waiting on a person: approved and held for release.
    const held = state === 'COMPLETE' ? items.find((i) => i.versionState === 'PENDING_DEVELOPER_RELEASE') : undefined;
    const move = held ? verdictFor(held.versionState, held.version) : undefined;
    return {
      id: String(row.id), platform: String(row.attributes?.platform ?? ''), state,
      ...(sent ? { submittedDate: sent, hoursSinceSubmitted: Math.max(0, Math.round((Date.now() - Date.parse(sent)) / 360_000) / 10) } : {}),
      waitingOn: move?.waitingOn ?? verdict.waitingOn,
      next: move?.action ?? verdict.next,
      items,
    };
  }));

  // A version in an unsent or rejected submission is still the user's to fix; one Apple has is not editable.
  const drafts = await Promise.all(versions.data
    .filter((v: any) => EDITABLE_STATES.has(String(v.attributes?.appStoreState ?? '')))
    .map(async (v: any) => {
      const version = String(v.attributes?.versionString ?? '');
      const on = String(v.attributes?.platform ?? '');
      const state = String(v.attributes?.appStoreState ?? '');
      const check: any = await executePreflightTool('preflight__check_version',
        { app: app.id, version, ...(on ? { platform: on } : {}) },
        { http, resolvedApp: app, expectedVersionId: String(v.id) });
      return { version, platform: on, state, next: verdictFor(state, version).action, blocking: check.blocking };
    }));

  const rejected = submissions.some((s) => s.state === 'UNRESOLVED_ISSUES' || s.items.some((i) => i.state === 'REJECTED')) ||
    drafts.some((d) => ['REJECTED', 'METADATA_REJECTED'].includes(d.state));
  return {
    app: `${app.name} (${app.id})`, submissions, drafts,
    notes: [
      ...(rejected ? [REJECTION_NOTE] : []),
      ...(finished?.links?.next ? ['Only the first 200 finished submissions were read, so the latest one may be missing.'] : []),
    ],
  };
}

async function planCancel(args: Record<string, unknown>, http: AscHttpClient) {
  const app = await resolveApp(http, String(args.app ?? ''));
  const open: any = await http.get(`/v1/apps/${encodeURIComponent(app.id)}/reviewSubmissions`, {
    'filter[state]': OPEN_STATES, ...(args.platform ? { 'filter[platform]': String(args.platform) } : {}), limit: 200,
  });
  const rows = completeRows(open, 'Open review submissions')
    .filter((r) => !args.submission_id || String(r.id) === String(args.submission_id));
  const describe = (r: any) => `${r.id} (${PLATFORM_NAMES[r.attributes?.platform] ?? r.attributes?.platform}, ${r.attributes?.state})`;
  const candidates = rows.filter((r) => CANCELLABLE_STATES.has(r.attributes?.state));
  if (!candidates.length) {
    const why = rows.map((r) => `\n  - ${describe(r)}: ${SUBMISSION_VERDICTS[r.attributes?.state]?.next ?? 'cannot be cancelled in this state.'}`).join('');
    throw new AscApiError(`${app.name} has no ${args.submission_id ? `submission ${args.submission_id} that is` : 'submission'} waiting for review or in review, so there is nothing to cancel. Nothing was changed.${why}`, 0);
  }
  if (candidates.length > 1) {
    throw new AscApiError(`${app.name} has more than one submission in review: ${candidates.map(describe).join(', ')}. Say which with submission_id. Nothing was changed.`, 0);
  }
  const submission = candidates[0];
  const { rows: itemRows, included } = await readSubmissionItems(http, String(submission.id));
  const items = listedItems(itemRows);
  const versionId = items.find((i) => i.type === 'appStoreVersion')?.id;
  const version = included.find((i) => i.type === 'appStoreVersions' && i.id === versionId)?.attributes?.versionString as string | undefined;
  return { app, submission, items, platform: String(submission.attributes?.platform ?? ''), version };
}

async function cancelPreviewArgs(args: Record<string, unknown>, http: AscHttpClient): Promise<Record<string, unknown>> {
  const { app, submission, items, platform, version } = await planCancel(args, http);
  return {
    app: `${app.name} (${app.id})`, platform: PLATFORM_NAMES[platform] ?? platform, state: submission.attributes?.state,
    submission_id: String(submission.id), items, existingItems: items,
    ...(version ? { version, itemNames: { [itemKey(items.find((i) => i.type === 'appStoreVersion')!)]: `Version ${version}` } } : {}),
    planFingerprint: planFingerprint(app.id, platform, String(submission.id), items),
  };
}

const CANCEL_POLL_MS = 5_000;
const CANCEL_POLLS = 6;

async function cancelSubmission(args: Record<string, unknown>, ctx: ReleaseContext) {
  const { http } = ctx;
  const { app, submission, items, platform } = await planCancel(args, http);
  const id = String(submission.id);
  if (ctx.requireApprovedPlan && !ctx.approvedPlanFingerprint) throw new AscApiError('The approved review item snapshot is missing; no write was sent.', 0);
  if (ctx.approvedPlanFingerprint && ctx.approvedPlanFingerprint !== planFingerprint(app.id, platform, id, items)) {
    throw new AscApiError('Review submission changed since confirmation; no write was sent. Confirm the current item list again.', 0);
  }
  const base = { app: `${app.name} (${app.id})`, platform, submissionId: id, items };
  if (ctx.dryRun) return { ...base, dryRun: true, wouldDo: [`patch canceled=true on review submission ${id}`] };

  const path = `/v1/reviewSubmissions/${encodeURIComponent(id)}`;
  const sent: any = await http.request('PATCH', path, { body: { data: { type: 'reviewSubmissions', id, attributes: { canceled: true } } } });
  let state = String(sent?.data?.attributes?.state ?? 'CANCELING');
  const sleep = ctx.sleep ?? ((ms: number) => new Promise<void>((done) => setTimeout(done, ms)));
  for (let i = 0; i < CANCEL_POLLS && state !== 'COMPLETE' && !ctx.signal?.aborted; i++) {
    await sleep(CANCEL_POLL_MS);
    try {
      const read: any = await http.get(path);
      state = String(read?.data?.attributes?.state ?? state);
    } catch {
      // The cancellation is already with Apple; a failed read must not report it as failed.
      break;
    }
  }
  const canResubmit = state === 'COMPLETE';
  return {
    ...base, state, canResubmit,
    next: canResubmit
      ? 'Withdrawn. Make the changes, then submit again with release__submit (app version) or release__submit_items (anything else).'
      : 'Apple is still withdrawing it. Check with release__submission_status and submit again once this submission is COMPLETE.',
  };
}

const ITEM_NOUNS: Record<string, string> = {
  appStoreVersion: 'app version', appCustomProductPageVersion: 'custom product page',
  appStoreVersionExperiment: 'product page test', appStoreVersionExperimentV2: 'product page test',
  appEvent: 'in-app event', appAssetLibraryImage: 'library image', appAssetLibraryVideo: 'library video',
  backgroundAssetVersion: 'background asset', gameCenterAchievementVersion: 'Game Center achievement',
  gameCenterActivityVersion: 'Game Center activity', gameCenterChallengeVersion: 'Game Center challenge',
  gameCenterLeaderboardVersion: 'Game Center leaderboard', gameCenterLeaderboardSetVersion: 'Game Center leaderboard set',
  inAppPurchaseVersion: 'in-app purchase', subscriptionVersion: 'subscription', subscriptionGroupVersion: 'subscription group',
  retentionMessageVersion: 'retention message',
};
/** Items by name where the preview carries one, else counted by kind ("2 in-app purchases"); never by id. */
function itemPhrases(items: ReviewItem[], shown: Record<string, unknown>): string[] {
  const names = (shown.itemNames ?? {}) as Record<string, string>;
  const named: string[] = [];
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.type === 'appStoreVersion' && shown.version) named.push(`version ${String(shown.version)}`);
    else if (names[itemKey(item)]) named.push(names[itemKey(item)]);
    else counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  return [...named, ...[...counts].map(([type, n]) => {
    const noun = ITEM_NOUNS[type] ?? 'item';
    return n === 1 ? `${/^[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun}` : `${n} ${noun}s`;
  })];
}

/**
 * The macOS dialog for a submission, from what releasePreviewArgs or
 * releaseItemsPreviewArgs resolved: items by name or kind, items already in the
 * open submission said apart, no ids or states.
 */
export function releaseDialog(name: string, shown: Record<string, unknown>): DialogText | undefined {
  if (name !== 'release__submit' && name !== 'release__submit_items' && name !== 'release__cancel_submission') return undefined;
  const app = appLabel(shown.app);
  const items = (Array.isArray(shown.items) ? shown.items : []) as ReviewItem[];
  if (name === 'release__cancel_submission') {
    return {
      title: `Withdraw ${[app, shown.version].filter(Boolean).join(' ')} from App Review?`,
      body: [
        [app, shown.platform].filter(Boolean).join(' · '),
        `This will withdraw ${new Intl.ListFormat('en').format(itemPhrases(items, shown))}.`,
        ...(shown.state === 'IN_REVIEW' ? ['⚠️ Apple has already started reviewing this submission.'] : []),
        '', "If you withdraw it, you'll lose your place in the queue, and a new submission will start review from the beginning.",
      ].join('\n'),
      action: 'Withdraw',
    };
  }
  const existing = new Set((Array.isArray(shown.existingItems) ? shown.existingItems as ReviewItem[] : []).map(itemKey));
  const added = items.filter((i) => !existing.has(itemKey(i)));
  // The version is in the title of release__submit; it is not news when it was already there.
  const along = items.filter((i) => existing.has(itemKey(i)) && !(name === 'release__submit' && i.type === 'appStoreVersion'));
  const going = itemPhrases(added.length ? added : items, shown);
  const title = name === 'release__submit'
    ? `Submit ${[app, shown.version].filter(Boolean).join(' ')} for App Review?`
    : `Submit ${listText(going)} for App Review?`;
  // The title shortens a long list to "and 2 more"; the body names every item.
  const lines = [
    [app, shown.platform].filter(Boolean).join(' · '),
    ...(name !== 'release__submit' && going.length > 3 ? [`Going: ${going.join(', ')}`] : []),
    ...(along.length && (name === 'release__submit' || added.length) ? [`Already in the open submission and going too: ${itemPhrases(along, shown).join(', ')}`] : []),
    ...(typeof shown.platformNote === 'string' ? [`⚠️ ${shown.platformNote}`] : []),
    ...(shown.skip_preflight === true ? ['Submitted even if the pre-flight finds blocking gaps.'] : []),
  ];
  const last = items.length > 1
    ? 'Apple starts reviewing the submission; you can withdraw it until review begins.'
    : 'Apple starts reviewing it; you can withdraw it until review begins.';
  return { title, body: [...lines, '', last].join('\n'), action: 'Submit' };
}
