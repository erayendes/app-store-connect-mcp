/**
 * HTTP client for the App Store Connect API.
 *
 * Two things this client is strict about:
 *  - every request goes to the pinned Apple host, including paginated follow-ups
 *  - transient failures are retried with exponential backoff + jitter, but only
 *    when a retry cannot duplicate a write: reads retry on 408/429/5xx, writes
 *    retry only on 429 (Apple rejected the request before processing it). A
 *    write that fails ambiguously (timeout, network drop, 5xx) is surfaced as
 *    an unknown outcome instead of being silently resent — resending a POST
 *    Apple already processed would create the resource twice.
 */
import { TokenProvider } from './jwt.js';
import { RateLimiter, type RateLimitOptions } from './rate-limit.js';
import { AscApiError, type AscApiErrorDetail } from './errors.js';
import { submissionHint } from './submission-errors.js';

export const ASC_HOST = 'api.appstoreconnect.apple.com';
export const ASC_BASE_URL = `https://${ASC_HOST}`;

const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);

export interface HttpOptions {
  /** Read every answer as JSON: Apple's Notary API labels its own application/octet-stream. */
  alwaysJson?: boolean;
  maxRetries?: number;
  timeoutMs?: number;
  rateLimit?: RateLimitOptions;
  baseUrl?: string;
}

export type Query = Record<string, string | number | boolean | string[] | undefined>;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Returns true if a single path segment is `.` or `..`, either literally or
 * after case-insensitive decoding of `%2e` (e.g. `%2e`, `%2E`, `%2e%2e`,
 * `.%2e`, `%2e.`). Valid IDs with embedded dots like `com.example.app` or
 * `1.2.3` return false.
 */
export function isDotSegment(segment: string): boolean {
  if (segment === '.' || segment === '..') return true;
  const decoded = segment.replace(/%2e/gi, '.');
  return decoded === '.' || decoded === '..';
}

/**
 * Rejects any raw path containing `.` or `..` (or percent-encoded equivalents)
 * in its path portion (before `?` or `#`) so URL normalization can never
 * traverse out of the intended endpoint.
 */
function assertNoDotSegments(rawPath: string, label = 'request path'): void {
  const pathOnly = rawPath.split(/[?#]/, 1)[0];
  for (const segment of pathOnly.split(/[/\\]/)) {
    if (isDotSegment(segment)) {
      throw new AscApiError(
        `Refusing ${label} containing dot segment "${segment}": path traversal is not allowed.`,
        0
      );
    }
  }
}

/**
 * Validates and encodes a single URL path segment from untrusted tool input.
 * Requires a non-empty string or finite number and rejects raw or
 * percent-encoded `.` / `..` segments before URI encoding.
 */
export function encodePathSegment(value: unknown, paramName: string, toolName?: string): string {
  const scope = toolName ? ` for ${toolName}` : '';
  if (value === undefined || value === null || value === '') {
    throw new AscApiError(`Missing required parameter "${paramName}"${scope}.`, 0);
  }
  if (typeof value !== 'string' && !(typeof value === 'number' && Number.isFinite(value))) {
    const actual = Array.isArray(value) ? 'array' : typeof value;
    throw new AscApiError(
      `Parameter "${paramName}"${scope} must be a string resource ID, got ${actual}.`,
      0
    );
  }
  const raw = String(value);
  if (isDotSegment(raw)) {
    throw new AscApiError(
      `Parameter "${paramName}"${scope} must be a resource ID, not "${raw}".`,
      0
    );
  }
  return encodeURIComponent(raw);
}

export class AscHttpClient {
  private readonly maxRetries: number;
  private readonly timeoutMs: number;
  private readonly alwaysJson: boolean;
  private readonly baseUrl: string;
  private readonly allowedHost: string;
  private readonly allowedProtocol: string;
  readonly limiter: RateLimiter;

  constructor(
    private readonly tokens: TokenProvider,
    opts: HttpOptions = {}
  ) {
    this.maxRetries = opts.maxRetries ?? 3;
    this.timeoutMs = opts.timeoutMs ?? 60_000;
    this.alwaysJson = opts.alwaysJson ?? false;
    this.baseUrl = (opts.baseUrl ?? ASC_BASE_URL).replace(/\/$/, '');
    const base = new URL(this.baseUrl);
    this.allowedHost = base.host;
    // Pin the protocol too: https against Apple (the default), but a local
    // fixture server (ASC_BASE_URL=http://localhost:…) paginates over http.
    this.allowedProtocol = base.protocol;
    this.limiter = new RateLimiter(opts.rateLimit);
  }

  /** The key and host this client signs for. */
  get account(): string {
    return `${this.tokens.identity}@${this.allowedHost}`;
  }

  /**
   * Resolves a `links.next` URL returned by Apple.
   * Rejects anything pointing off-host — a redirected pagination cursor must
   * never be able to walk our bearer token to a third party.
   */
  resolvePaginationUrl(raw: string): URL {
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      throw new AscApiError(`Malformed pagination URL: ${raw}`, 0);
    }
    if (url.protocol !== this.allowedProtocol || url.host !== this.allowedHost) {
      throw new AscApiError(
        `Refusing to follow pagination URL to unexpected host "${url.host}". ` +
          `Only ${this.allowedHost} is allowed.`,
        0
      );
    }
    const rawPathMatch = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^/?#\\]*(.*)$/.exec(raw);
    if (rawPathMatch?.[1]) {
      assertNoDotSegments(rawPathMatch[1], 'pagination URL');
    }
    return url;
  }

  async request<T = unknown>(
    method: string,
    path: string,
    opts: { query?: Query; body?: unknown; accept?: string } = {}
  ): Promise<T> {
    let url: URL;
    if (/^https?:\/\//.test(path)) {
      url = this.resolvePaginationUrl(path);
    } else {
      assertNoDotSegments(path, 'request path');
      url = new URL(this.baseUrl + (path.startsWith('/') ? path : `/${path}`));
    }

    if (opts.query) applyQuery(url, opts.query);

    // Writes may not be idempotent (a resent POST can create a second version,
    // IAP or price entry), so they only retry when Apple provably did not
    // process the request — a 429 rate rejection. Reads retry freely.
    const isWrite = method !== 'GET' && method !== 'HEAD';

    let lastError: unknown;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      await this.limiter.acquire();
      // Missing credentials are a local configuration error, not a network
      // failure to retry. Introspection-only default servers reach this path.
      const token = this.tokens.getToken();

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const res = await fetch(url, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: opts.accept ?? 'application/json',
            ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
          },
          body: opts.body ? JSON.stringify(opts.body) : undefined,
          signal: controller.signal,
        });

        this.limiter.observeHeader(res.headers.get('x-rate-limit'));

        if (res.ok) {
          if (res.status === 204) return undefined as T;
          const contentType = res.headers.get('content-type') ?? '';
          if (this.alwaysJson || contentType.includes('json')) return (await res.json()) as T;
          // Sales and finance reports come back as gzipped TSV.
          const buf = Buffer.from(await res.arrayBuffer());
          return { contentType, base64: buf.toString('base64') } as T;
        }

        const err = await toApiError(res);

        const retryable = RETRYABLE.has(res.status) && (!isWrite || res.status === 429);
        if (retryable && attempt < this.maxRetries) {
          await sleep(backoffMs(attempt, res.headers.get('retry-after')));
          lastError = err;
          continue;
        }
        throw err;
      } catch (err) {
        // A thrown AscApiError past the retry check is final.
        if (err instanceof AscApiError) throw err;

        const isAbort = (err as Error)?.name === 'AbortError';
        const message = isAbort
          ? `Request timed out after ${this.timeoutMs}ms`
          : `Network error: ${(err as Error).message}`;

        // No response means we cannot know whether Apple processed the
        // request. For a write, resending could apply it twice — report the
        // unknown outcome instead of retrying or pretending it failed cleanly.
        if (isWrite) {
          throw new AscApiError(
            `${message}. This ${method} request may or may not have been processed by ` +
              `Apple — verify whether the change was applied before sending it again.`,
            0
          );
        }

        if (attempt < this.maxRetries) {
          await sleep(backoffMs(attempt, null));
          lastError = new AscApiError(message, 0);
          continue;
        }
        throw new AscApiError(message, 0);
      } finally {
        clearTimeout(timer);
      }
    }

    throw lastError ?? new AscApiError('Request failed', 0);
  }

  get<T>(path: string, query?: Query) {
    return this.request<T>('GET', path, { query });
  }
  post<T>(path: string, body?: unknown) {
    return this.request<T>('POST', path, { body });
  }
  patch<T>(path: string, body?: unknown) {
    return this.request<T>('PATCH', path, { body });
  }
  delete<T>(path: string, body?: unknown) {
    return this.request<T>('DELETE', path, { body });
  }

  /**
   * PUTs one slice of an asset to an upload URL Apple handed back in an
   * `uploadOperations` array.
   *
   * Deliberately not `request()`. Every other call here carries the bearer
   * token; these must not. The upload URLs are pre-signed and arrive with their
   * own `requestHeaders`, so attaching our credential would hand it to a
   * different host than the one it was minted for.
   *
   * That is also why the host is checked. `uploadOperations` is API-supplied
   * data, not a user's input, and the body is a file off the user's disk — an
   * unchecked URL there is a request to POST local files wherever the response
   * says. Pagination already refuses to leave `allowedHost` for the same class
   * of reason; uploads legitimately go to Apple's asset hosts rather than the
   * API host, so the rule widens to Apple rather than disappearing. The base
   * host stays allowed so ASC_BASE_URL can point tests at a fixture server.
   */
  async uploadAssetPart(
    op: { method: string; url: string; requestHeaders?: Array<{ name?: string; value?: string }> },
    body: Uint8Array
  ): Promise<void> {
    let url: URL;
    try {
      url = new URL(op.url);
    } catch {
      throw new AscApiError(`Malformed upload URL: ${op.url}`, 0);
    }
    const appleHost = url.protocol === 'https:' && /(^|\.)apple\.com$/.test(url.hostname);
    const fixtureHost = url.protocol === this.allowedProtocol && url.host === this.allowedHost;
    if (!appleHost && !fixtureHost) {
      throw new AscApiError(
        `Refusing to upload to "${url.host}": an upload URL must be an https Apple host ` +
          `(or the configured ASC_BASE_URL). This one came back from the API — treat it ` +
          `as a sign the response was not what it claimed.`,
        0
      );
    }

    const headers: Record<string, string> = {};
    for (const h of op.requestHeaders ?? []) {
      if (h?.name && h.value !== undefined) headers[h.name] = String(h.value);
    }

    // Pre-signed CDN uploads target Apple's asset hosts rather than
    // api.appstoreconnect.apple.com, so they intentionally bypass this.limiter.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(url, {
        method: op.method || 'PUT',
        headers,
        body,
        signal: controller.signal,
      });
      // No retry. A half-uploaded asset is fixed by re-reserving the whole
      // thing, not by resending one slice into an unknown server-side state.
      if (!res.ok) throw await toApiError(res);
    } catch (err) {
      if (err instanceof AscApiError) throw err;
      const isAbort = (err as Error)?.name === 'AbortError';
      throw new AscApiError(
        isAbort
          ? `Upload timed out after ${this.timeoutMs}ms`
          : `Upload network error: ${(err as Error).message}`,
        0
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * GETs a pre-signed asset URL Apple handed back in a response body — an
   * analytics report segment, for instance, where the rows live at the URL and
   * not in the JSON.
   *
   * Same reasoning as `uploadAssetPart`: no bearer token, because the URL
   * already carries its own signature and is not on the API host, and a host
   * check because the URL is API-supplied data rather than something the user
   * typed. `alsoAllowed` names a host outside Apple where Apple keeps that file.
   */
  async downloadAsset(rawUrl: string, maxBytes = 64 * 1024 * 1024, alsoAllowed?: RegExp): Promise<Buffer> {
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      throw new AscApiError(`Malformed asset URL: ${rawUrl}`, 0);
    }
    const appleHost = url.protocol === 'https:' && (/(^|\.)apple\.com$/.test(url.hostname) || Boolean(alsoAllowed?.test(url.hostname)));
    const fixtureHost = url.protocol === this.allowedProtocol && url.host === this.allowedHost;
    if (!appleHost && !fixtureHost) {
      throw new AscApiError(
        `Refusing to download from "${url.host}": an asset URL must be an https Apple host ` +
          `(or the configured ASC_BASE_URL).`,
        0
      );
    }

    // Pre-signed CDN downloads target Apple's asset hosts rather than
    // api.appstoreconnect.apple.com, so they intentionally bypass this.limiter.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw await toApiError(res);

      // The cap has to bite before the bytes are in memory. Checking it after
      // `arrayBuffer()` reads like a limit but is only a report: the oversized
      // body has already been buffered by the time the number is known.
      const declared = Number(res.headers.get('content-length'));
      if (Number.isFinite(declared) && declared > maxBytes) throw tooBig(declared, maxBytes);

      if (!res.body) return Buffer.alloc(0);
      const reader = res.body.getReader();
      const chunks: Buffer[] = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          // Stop the transfer rather than draining the rest of a body we have
          // already refused.
          await reader.cancel().catch(() => {});
          throw tooBig(total, maxBytes);
        }
        chunks.push(Buffer.from(value));
      }
      return Buffer.concat(chunks);
    } catch (err) {
      if (err instanceof AscApiError) throw err;
      const isAbort = (err as Error)?.name === 'AbortError';
      throw new AscApiError(
        isAbort
          ? `Download timed out after ${this.timeoutMs}ms`
          : `Download network error: ${(err as Error).message}`,
        0
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Follows `links.next` until the collection is exhausted or `maxPages` is
   * hit. The result says whether it stopped early (`hasMore` + `nextUrl`), so
   * callers can't mistake a page-capped fetch for the complete collection.
   *
   * `enough` is for sorted collections where the caller can recognise the end
   * of what it wanted before Apple runs out — reviews past the start of a date
   * window, say. Without it the choice is a cap too low to be correct or one
   * too high to be cheap.
   */
  async collect<T = unknown>(
    path: string,
    query?: Query,
    maxPages = 10,
    enough?: (items: T[]) => boolean
  ): Promise<{ items: T[]; pagesFetched: number; hasMore: boolean; nextUrl?: string }> {
    const items: T[] = [];
    let next: string | undefined;
    let pagesFetched = 0;

    for (let page = 0; page < maxPages; page++) {
      const res: any = next
        ? await this.request('GET', next)
        : await this.get(path, query);
      pagesFetched++;

      if (Array.isArray(res?.data)) items.push(...res.data);
      else if (res?.data) items.push(res.data);

      next = res?.links?.next;
      if (!next) break;
      // Satisfied, not exhausted: `hasMore` stays true because Apple does have
      // more — the caller stopped wanting it.
      if (enough?.(items)) break;
    }
    return { items, pagesFetched, hasMore: Boolean(next), nextUrl: next };
  }
}

function tooBig(bytes: number, maxBytes: number): AscApiError {
  return new AscApiError(
    `Asset is at least ${bytes} bytes, over the ${maxBytes}-byte limit. Narrow the request.`,
    0
  );
}

function applyQuery(url: URL, query: Query): void {
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    url.searchParams.set(
      key,
      Array.isArray(value) ? value.join(',') : String(value)
    );
  }
}

/** Exported for tests; not part of the client's public surface. */
export function backoffMs(attempt: number, retryAfter: string | null): number {
  if (retryAfter) {
    // Retry-After is either delay-seconds or an HTTP-date (RFC 9110 §10.2.3).
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(seconds * 1000, 60_000);
    }
    const dateMs = Date.parse(retryAfter);
    if (!Number.isNaN(dateMs)) {
      const delta = dateMs - Date.now();
      if (delta > 0) return Math.min(delta, 60_000);
    }
  }
  const base = Math.min(1000 * 2 ** attempt, 30_000);
  return base + Math.random() * 250; // jitter, so parallel callers desynchronise
}

/**
 * Actionable hints for the Apple errors people actually hit, appended to the
 * error message so the fix travels with the failure (mirrors SUPPORT.md).
 */
export const STATUS_HINTS: Record<number, string> = {
  401: 'Check that ASC_KEY_ID, ASC_ISSUER_ID and the .p8 key match and are not revoked.',
  403:
    "The API key's role lacks permission for this operation: sales/finance reports need " +
    'the Finance role, user management needs Admin, and app creation is restricted on ' +
    'some accounts — create the app once in the App Store Connect web UI, then manage it here.',
  409:
    'App Store Connect rejected the change for the current resource state — a version in ' +
    'review or already released is locked, and many fields are only editable in specific ' +
    "states. Fetch the resource first to see its state; the issues[] entries name the " +
    'field when Apple provides one.',
  429:
    "Apple's rate limit was hit even though requests are paced locally — something else " +
    'may be sharing this API key.',
};

/**
 * The other 403. Apple returns the same status for "your key is scoped too
 * narrowly" and "nobody signed the current agreement", and the generic hint
 * sends the second case hunting through roles and fresh API keys — none of
 * which can fix it, because the block is on the account and not on the key.
 *
 * Only the Account Holder can clear it, only on the developer website, and
 * the "Agreements, Tax, and Banking" page in App Store Connect is a different
 * agreement that looks like the right place and is not.
 */
export const AGREEMENT_HINT =
  'This is not a permissions problem and a new API key will not fix it: the account has an ' +
  'unsigned or expired agreement. Only the Account Holder can accept it, by signing in at ' +
  'https://developer.apple.com/account and agreeing to the current Program License Agreement ' +
  '(the "Agreements, Tax, and Banking" page in App Store Connect is a different agreement). ' +
  'Every App Store Connect API call stays blocked until then.';

export const ENTITY_HINT =
  'App Store Connect refused a value in the request, not the resource state: the text above ' +
  'names the attribute or relationship. Fix that value; the issues[] entries carry the details.';

/**
 * What to do about an Apple error whose words say what went wrong but not the
 * way out, so the model fixes the call instead of retrying it or giving up.
 * Matched on Apple's own title and detail, which name the case more reliably
 * than the code does. Every entry was seen on a live account and has a test
 * with that error's words; add one the same way. Anything unmatched keeps the
 * status hint.
 */
export const REMEDIES: ReadonlyArray<{ match: RegExp; remedy: string }> = [
  {
    // asv_locs__create: "Entity with locale: en-US already exists. Try updating."
    // beta_build_locs__create: "There is an entity with same 'locale'."
    match: /locale[^.]*already exists|entity with same 'locale'/i,
    remedy:
      'That language already has a localization here. List the existing localizations, take the ' +
      'id of the one for this locale and update it, instead of creating a second one.',
  },
  {
    // sub_introductory_offers__create without a country.
    match: /missing a required relationship[^']*'territory'/i,
    remedy:
      'This is set one country at a time: add relationships.territory (e.g. USA). To set the ' +
      'offer in every country from one price, use pricing__make_offer.',
  },
  {
    // beta_app_review_submissions__create while another build of the version is in review.
    match: /already in beta review/i,
    remedy:
      'Only one build per version can be in TestFlight beta review at a time. Wait until that ' +
      'review finishes, then submit this build; or give testers the build already in review.',
  },
  {
    // subscription_groups__delete on a group that still holds subscriptions.
    match: /active subscriptions in this group/i,
    remedy:
      'A subscription group can be deleted only when it has no subscriptions left. List them ' +
      'with subscription_groups__subscriptions__list, delete each with subscriptions__delete, ' +
      'then delete the group.',
  },
];

/** The hint for an Apple error: by status, unless the error codes say the status hint is wrong. */
export function hintFor(status: number, errors: AscApiErrorDetail[]): string | undefined {
  // The agreement 403 is answered before the generic one: same status, and
  // the generic text would send the reader to the roles that cannot fix it.
  if (errors.some((e) => String(e.code ?? '').startsWith('FORBIDDEN.REQUIRED_AGREEMENTS'))) return AGREEMENT_HINT;
  const said = errors.map((e) => `${e.title ?? ''} ${e.detail ?? ''}`).join(' ');
  const known = REMEDIES.find((r) => r.match.test(said));
  if (known) return known.remedy;
  const refused = submissionHint(errors);
  if (refused) return refused;
  // Apple answers an invalid value with 409 too (ENTITY_ERROR); the locked-state
  // hint sent readers of those to check a version that was never the problem.
  // ENTITY_ERROR.ATTRIBUTE.INVALID.UNMODIFIABLE is the exception: "can not be
  // modified in the current state" is a locked state, so it keeps that hint.
  const code = (e: AscApiErrorDetail) => String(e.code ?? '');
  if (status === 409 && errors.length > 0 && errors.every((e) => code(e).startsWith('ENTITY_ERROR') && !code(e).endsWith('.UNMODIFIABLE'))) return ENTITY_HINT;
  return STATUS_HINTS[status];
}

async function toApiError(res: Response): Promise<AscApiError> {
  let errors: AscApiErrorDetail[] = [];
  let message = `App Store Connect API returned ${res.status}`;

  try {
    const body = (await res.json()) as any;
    if (Array.isArray(body?.errors)) {
      errors = body.errors;
      const first = body.errors[0];
      if (first?.detail || first?.title) {
        message = `${message}: ${first.title ?? ''}${first.detail ? ` — ${first.detail}` : ''}`.trim();
      }
    }
  } catch {
    // Non-JSON error body; the status line is all we have.
  }

  const hint = hintFor(res.status, errors);
  if (hint) message += `. ${hint}`;

  return new AscApiError(
    message,
    res.status,
    errors,
    res.headers.get('x-request-id') ?? undefined
  );
}
