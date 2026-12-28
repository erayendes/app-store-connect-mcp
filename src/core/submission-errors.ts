/**
 * What to do when Apple refuses an App Review submission.
 *
 * The refusal that matters is a 409 whose title only says the item "is not in
 * valid state"; the reasons sit beside it, in `meta.associatedErrors`, keyed by
 * the path of the resource each one is about. Without them the caller learns
 * that something is wrong and not what. Every message matched here was seen in
 * a real Apple response, including those other tools published.
 */
import type { AscApiErrorDetail } from './errors.js';

/** The tool that edits each resource Apple names in an associated error's path. */
export const FIX_BY_RESOURCE: Readonly<Record<string, string>> = {
  ageRatingDeclarations: 'age_rating_declarations__update',
  appInfos: 'app_infos__update',
  appInfoLocalizations: 'app_info_locs__update',
  appPriceSchedules: 'app_price_schedules__create',
  apps: 'apps__update',
  appScreenshotSets: 'media__upload',
  appScreenshots: 'media__upload',
  appStoreReviewDetails: 'review_details__update',
  appStoreVersionLocalizations: 'asv_locs__update',
  appStoreVersions: 'asvs__update (asvs__build__set when the build is missing)',
  builds: 'builds__update',
  subscriptions: 'preflight__check_subscription, which lists what the subscription is missing',
  subscriptionVersions: 'preflight__check_subscription, which lists what the subscription is missing',
};

const BY_MESSAGE: ReadonlyArray<{ match: RegExp; remedy: string }> = [
  {
    match: /already added to another reviewSubmission|another reviewSubmissions? with id \S+ still in progress/i,
    remedy:
      'Another review submission already holds this item or is still in progress. See it with ' +
      'release__submission_status. If it is waiting for review, withdraw it with ' +
      'release__cancel_submission; if it was never sent, take the item out of it with ' +
      'review_submission_items__delete. Then submit again.',
  },
  {
    match: /maximum limit=\d+ of concurrency/i,
    remedy:
      'The app has as many open review submissions as Apple allows, and empty drafts count. A draft ' +
      'cannot be cancelled: list them with release__submission_status and reuse one instead of opening another.',
  },
  {
    match: /not in cancell?able state/i,
    remedy:
      'Only a submission that is waiting for review or in review can be cancelled. Read its state ' +
      'with release__submission_status.',
  },
  {
    match: /does not allow adding more items/i,
    remedy:
      'That submission was already sent, so it takes no more items. Submit with release__submit or ' +
      'release__submit_items, which use an unsent submission or open a new one.',
  },
  {
    match: /unfulfilled compliance requirement/i,
    remedy:
      'A compliance question is unanswered. The API does not say which one: the user has to open the ' +
      "app's App Information page in App Store Connect and complete what it asks for.",
  },
];

const MAX_CAUSES = 10;

/** The way out of a refused submission, or undefined when the error is about something else. */
export function submissionHint(errors: AscApiErrorDetail[]): string | undefined {
  const remedyFor = (e: AscApiErrorDetail) =>
    BY_MESSAGE.find((r) => r.match.test(`${e.title ?? ''} ${e.detail ?? ''}`))?.remedy;

  const causes = errors.flatMap((e) =>
    Object.entries(e.meta?.associatedErrors ?? {}).flatMap(([path, list]) =>
      (Array.isArray(list) ? list : []).map((cause) => {
        const resource = path.split('/').filter(Boolean)[1] ?? '';
        const tool = FIX_BY_RESOURCE[resource];
        const said = cause.detail || cause.title || cause.code || 'no reason given';
        const fix = remedyFor(cause) ?? (tool ? `Fix with ${tool}.` : undefined);
        return `- ${resource || path}: ${said}${fix ? ` ${fix}` : ''}`;
      })
    )
  );
  if (causes.length) {
    const shown = [...new Set(causes)];
    return [
      'Apple cannot review this item yet. Fix each cause, then submit again:',
      ...shown.slice(0, MAX_CAUSES),
      ...(shown.length > MAX_CAUSES ? [`- and ${shown.length - MAX_CAUSES} more`] : []),
    ].join('\n');
  }

  const direct = errors.map(remedyFor).find(Boolean);
  if (direct) return direct;
  if (errors.some((e) => /cannot be reviewed, please check associated errors/i.test(e.detail ?? ''))) {
    return (
      'Apple did not say why this item cannot be reviewed. Run preflight__check_version for an app ' +
      'version or preflight__check_subscription for a subscription, and release__submission_status to ' +
      'see whether another submission already holds it.'
    );
  }
  return undefined;
}
