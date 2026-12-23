import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import { TokenProvider } from '../src/core/jwt.js';
import { RateLimiter } from '../src/core/rate-limit.js';
import { AscHttpClient, backoffMs, encodePathSegment } from '../src/core/http.js';
import { AscApiError } from '../src/core/errors.js';
import { mediaPath } from '../src/tools/media-catalog.js';
import { ToolRegistry, encodeToolName, decodeToolName, toMcpTool, toolNameFor, compressToolName, isToolNameOf, toolNameBudget, readableToolName } from '../src/core/registry.js';
import { OPERATIONS } from '../src/generated/operations.js';
import { PROFILE_DATA } from '../src/generated/profiles-data.js';
import { MACRO_COVERED } from '../src/profiles.js';

const { privateKey, publicKey } = generateKeyPairSync('ec', {
  namedCurve: 'P-256',
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

const creds = {
  keyId: 'ABCD123456',
  issuerId: '11111111-2222-3333-4444-555555555555',
  privateKey,
};

function decodeSegment(segment: string): any {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
}

describe('TokenProvider', () => {
  it('signs a verifiable ES256 token with the fields Apple requires', () => {
    const token = new TokenProvider(creds).getToken();
    const [header, payload, signature] = token.split('.');

    expect(decodeSegment(header)).toEqual({
      alg: 'ES256',
      kid: creds.keyId,
      typ: 'JWT',
    });

    const claims = decodeSegment(payload);
    expect(claims.iss).toBe(creds.issuerId);
    expect(claims.aud).toBe('appstoreconnect-v1');
    expect(claims.exp - claims.iat).toBe(1200); // Apple's 20-minute maximum

    const verifier = createVerify('SHA256');
    verifier.update(`${header}.${payload}`);
    verifier.end();
    const ok = verifier.verify(
      { key: publicKey, dsaEncoding: 'ieee-p1363' },
      Buffer.from(signature, 'base64url')
    );
    expect(ok).toBe(true);
  });

  it('reuses a cached token until it nears expiry', () => {
    const provider = new TokenProvider(creds);
    expect(provider.getToken()).toBe(provider.getToken());
    expect(provider.status().cached).toBe(true);
  });

  it('mints a new token after refresh()', () => {
    const provider = new TokenProvider(creds);
    const first = provider.getToken();
    vi.setSystemTime(new Date(Date.now() + 2000));
    expect(provider.refresh()).not.toBe(first);
    vi.useRealTimers();
  });

  it('rejects a missing key with an actionable message', () => {
    // The key loads lazily (construction stays cheap so tools/list works
    // without credentials); the actionable error surfaces on the first mint.
    const provider = new TokenProvider({ keyId: 'A', issuerId: 'B' });
    expect(() => provider.getToken()).toThrow(/ASC_PRIVATE_KEY_PATH/);
  });
});

describe('AscHttpClient pagination host pinning', () => {
  const client = new AscHttpClient(new TokenProvider(creds));

  it('accepts Apple pagination URLs', () => {
    const url = client.resolvePaginationUrl(
      'https://api.appstoreconnect.apple.com/v1/apps?cursor=abc'
    );
    expect(url.host).toBe('api.appstoreconnect.apple.com');
  });

  it.each([
    'https://evil.example.com/v1/apps',
    'http://api.appstoreconnect.apple.com/v1/apps',
    'https://api.appstoreconnect.apple.com.evil.com/v1/apps',
    'https://api.appstoreconnect.apple.com/v1/apps/../customerReviews',
    'https://api.appstoreconnect.apple.com/v1/apps/%2e%2e/customerReviews',
    'https://api.appstoreconnect.apple.com/v1/apps/.%2e/customerReviews',
    'https://api.appstoreconnect.apple.com/v1/apps/%2E./customerReviews',
    'https://api.appstoreconnect.apple.com/v1/customerReviews/.',
    'https://api.appstoreconnect.apple.com/v1/customerReviews/%2e',
  ])('refuses to follow %s', (bad) => {
    expect(() => client.resolvePaginationUrl(bad)).toThrow(AscApiError);
  });

  it('allows pagination URLs with dots in query params or inside a segment', () => {
    expect(
      client.resolvePaginationUrl('https://api.appstoreconnect.apple.com/v1/apps/com.example.app?cursor=..').pathname
    ).toBe('/v1/apps/com.example.app');
  });
});

describe('AscHttpClient central dot-segment rejection', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    '/v1/apps/../customerReviews',
    '/v1/apps/%2e%2e/customerReviews',
    '/v1/apps/%2E%2E/customerReviews',
    '/v1/apps/.%2e/customerReviews',
    '/v1/apps/%2e./customerReviews',
    '/v1/customerReviews/.',
    '/v1/customerReviews/%2e',
    '/v1/apps/..',
    '/v1/apps/..\\customerReviews',
    '/v1/customerReviews/.?limit=10',
  ])('rejects %s with AscApiError(status 0) before token minting or fetch', async (badPath) => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    // TokenProvider with no private key throws if getToken() is ever reached.
    const tokens = new TokenProvider({ keyId: 'A', issuerId: 'B' });
    const getTokenSpy = vi.spyOn(tokens, 'getToken');
    const client = new AscHttpClient(tokens, { maxRetries: 0 });
    const acquireSpy = vi.spyOn(client.limiter, 'acquire');

    const err = await client.request('GET', badPath).catch((e) => e);
    expect(err).toBeInstanceOf(AscApiError);
    expect(err.status).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(getTokenSpy).not.toHaveBeenCalled();
    expect(acquireSpy).not.toHaveBeenCalled();
  });

  it.each([
    '/v1/apps/com.example.app',
    '/v1/appStoreVersions/1.2.3',
    '/v1/apps?cursor=..',
  ])('allows valid path %s containing embedded dots or query dots', async (goodPath) => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: {} }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 0 });

    await client.request('GET', goodPath);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('encodePathSegment and mediaPath', () => {
  it('encodes valid strings, finite numbers, and IDs containing internal dots', () => {
    expect(encodePathSegment('com.example.app', 'id')).toBe('com.example.app');
    expect(encodePathSegment('1.2.3', 'version')).toBe('1.2.3');
    expect(encodePathSegment(12345, 'id')).toBe('12345');
    expect(encodePathSegment('a/b', 'id')).toBe('a%2Fb');
  });

  it.each([
    '.',
    '..',
    '%2e',
    '%2E',
    '%2e%2e',
    '%2E%2E',
    '.%2e',
    '%2e.',
    ['..'],
    { toString: () => '..' },
    null,
    undefined,
    '',
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ])('rejects invalid path segment %j with AscApiError(status 0)', (bad) => {
    let caught: unknown;
    try {
      encodePathSegment(bad, 'id', 'test__tool');
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(AscApiError);
    expect((caught as AscApiError).status).toBe(0);
  });

  it('rejects dot segments and non-strings in mediaPath', () => {
    for (const bad of ['.', '..', '%2e%2e', '.%2e', ['..']]) {
      expect(() => mediaPath('apps.asset_library.get', bad)).toThrow(AscApiError);
    }
    expect(mediaPath('apps.asset_library.get', 'com.example.app')).toContain('/com.example.app/');
  });
});

describe('AscHttpClient custom base URL (ASC_BASE_URL fixture mode)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends requests to the custom origin', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), {
      baseUrl: 'http://localhost:4010',
    });

    await client.get('/v1/apps');
    expect(String(fetchMock.mock.calls[0][0])).toBe('http://localhost:4010/v1/apps');
  });

  it('pins pagination to the custom origin — protocol included', () => {
    const client = new AscHttpClient(new TokenProvider(creds), {
      baseUrl: 'http://localhost:4010',
    });
    // The fixture's own http next-link is fine…
    expect(client.resolvePaginationUrl('http://localhost:4010/v1/apps?cursor=x').host).toBe(
      'localhost:4010'
    );
    // …anything else — other hosts, even Apple itself — is not.
    expect(() => client.resolvePaginationUrl('https://localhost:4010/v1/apps')).toThrow();
    expect(() =>
      client.resolvePaginationUrl('https://api.appstoreconnect.apple.com/v1/apps')
    ).toThrow();
  });
});

describe('AscHttpClient retry policy (a resent write can duplicate a resource)', () => {
  const ok = () =>
    new Response(JSON.stringify({ data: [] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  const fail = (status: number) =>
    new Response(JSON.stringify({ errors: [] }), {
      status,
      headers: { 'content-type': 'application/json' },
    });

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Kick off the request, flush every backoff sleep, then hand back the result. */
  async function settle<T>(p: Promise<T>): Promise<T> {
    p.catch(() => {}); // avoid an unhandled rejection while timers drain
    await vi.runAllTimersAsync();
    return p;
  }

  it('retries a GET that hits a 500', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(fail(500)).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 2 });

    await settle(client.get('/v1/apps'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does NOT retry a POST that hits a 500 — Apple may have processed it', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(fail(500)).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 2 });

    await expect(settle(client.post('/v1/appStoreVersions', {}))).rejects.toThrow(/500/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('retries a POST on 429 — rejected before processing, so resending is safe', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(fail(429)).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 2 });

    await settle(client.post('/v1/appStoreVersions', {}));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('reports an unknown outcome when a POST dies on the network, without retrying', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('fetch failed'));
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 2 });

    await expect(settle(client.post('/v1/appStoreVersions', {}))).rejects.toThrow(
      /may or may not have been processed/
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('still retries a GET through a network error', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('fetch failed'))
      .mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 2 });

    await settle(client.get('/v1/apps'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    [403, /Finance role|lacks permission/],
    [409, /resource state|locked/],
    [401, /ASC_KEY_ID/],
  ])('appends an actionable hint to a %s error', async (status, pattern) => {
    const fetchMock = vi.fn().mockResolvedValue(fail(status as number));
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 0 });

    await expect(settle(client.post('/v1/apps', {}))).rejects.toThrow(pattern as RegExp);
  });

  it('tells an invalid value apart from a locked state on 409', async () => {
    const body = { errors: [{ status: '409', code: 'ENTITY_ERROR.ATTRIBUTE.INVALID', title: 'The provided entity includes an attribute with an invalid value' }] };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status: 409, headers: { 'content-type': 'application/json' } })));
    const client = new AscHttpClient(new TokenProvider(creds), { maxRetries: 0 });

    const error: any = await settle(client.post('/v1/apps', {})).catch((e) => e);
    expect(error.message).toMatch(/refused a value/);
    expect(error.message).not.toMatch(/locked/);
  });

  it('understands both Retry-After forms: delay-seconds and HTTP-date', () => {
    expect(backoffMs(0, '7')).toBe(7000);
    const inTenSeconds = new Date(Date.now() + 10_000).toUTCString();
    const ms = backoffMs(0, inTenSeconds);
    expect(ms).toBeGreaterThan(8000);
    expect(ms).toBeLessThanOrEqual(10_000);
    // A date in the past falls back to exponential backoff, not a negative wait.
    expect(backoffMs(0, new Date(Date.now() - 5000).toUTCString())).toBeGreaterThan(0);
  });
});

describe('RateLimiter', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('admits requests up to the limit without waiting', async () => {
    const limiter = new RateLimiter({ requestsPerMinute: 3, requestsPerHour: 100 });
    await limiter.acquire();
    await limiter.acquire();
    await limiter.acquire();
    expect(limiter.status().minuteRemaining).toBe(0);
  });

  it('parses Apple rate-limit headers into its own accounting', () => {
    const limiter = new RateLimiter();
    limiter.observeHeader('user-hour-lim:3600;user-hour-rem:1200;');
    expect(limiter.status().hourRemaining).toBe(1200);
  });

  it('ignores a malformed header rather than corrupting state', () => {
    const limiter = new RateLimiter();
    const before = limiter.status().hourRemaining;
    limiter.observeHeader('nonsense');
    expect(limiter.status().hourRemaining).toBe(before);
  });
});

describe('tool name encoding', () => {
  it('round-trips dotted names through the MCP-safe form', () => {
    const original = 'apps.builds.list';
    expect(encodeToolName(original)).toBe('apps__builds__list');
    expect(decodeToolName(encodeToolName(original))).toBe(original);
  });

  it('produces names every MCP client will accept', () => {
    for (const op of OPERATIONS) {
      expect(encodeToolName(op.name)).toMatch(/^[a-zA-Z0-9_-]{1,128}$/);
    }
  });

  it('keeps every served tool name within 64 behind its longest `mcp__<server>__` prefix, without a hash', () => {
    const served = new Set(PROFILE_DATA.flatMap((p) => p.subProfiles.flatMap((s) => s.operations)));
    for (const op of OPERATIONS) {
      const name = toolNameFor(op);
      expect(name).toMatch(/^[a-zA-Z0-9_-]{1,64}$/);
      expect(name.length).toBeLessThanOrEqual(toolNameBudget(op.name));
      if (served.has(op.name)) expect(name, `${op.name} needs an ABBREVIATIONS entry`).toBe(readableToolName(op.name));
    }
    // ASC-BackgroundAssets is the longest server: `mcp__ASC-BackgroundAssets__` leaves 37.
    expect(toolNameBudget('background_asset_versions.create')).toBe(37);
  });

  it('abbreviates one word one way and drops the parent a nested segment repeats', () => {
    expect(toolNameFor({ name: 'app_store_versions.app_store_version_localizations.list' })).toBe('asvs__locs__list');
    expect(toolNameFor({ name: 'app_store_version_localizations.update' })).toBe('asv_locs__update');
    expect(toolNameFor({ name: 'subscription_groups.subscriptions.list' })).toBe('sub_groups__subs__list');
    expect(compressToolName('app_categories.app_category_subcategories.list')).toBe('app_categories__subcategories__list');
    expect(compressToolName('apps.builds.list')).toBe('apps__builds__list');
  });

  it('finds a loaded tool by the hash-cut name it had before 3.4.1', () => {
    const name = 'beta_groups.beta_recruitment_criterion_compatible_build_check.get';
    const registry = new ToolRegistry({ operations: [name], readOnly: false });
    expect(registry.get('beta_groups__beta_recruitment_criterion_compatible_build__1sdmx5')?.name).toBe(name);
  });

  it('still recognises the long name used before 3.4.1', () => {
    const op = { name: 'app_store_versions.app_store_version_localizations.list' };
    expect(isToolNameOf(op, 'app_store_versions__app_store_version_localizations__list')).toBe(true);
    expect(isToolNameOf(op, toolNameFor(op))).toBe(true);
    expect(isToolNameOf(op, op.name)).toBe(true);
  });

  it('produces unique public tool names across all operations', () => {
    const names = OPERATIONS.map((o) => toolNameFor(o));
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('generated operations', () => {
  it('assigns every operation to a real domain', () => {
    expect(OPERATIONS.filter((o) => o.domain === 'misc')).toHaveLength(0);
  });

  it('has no duplicate tool names', () => {
    const names = OPERATIONS.map((o) => o.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('declares path parameters for every templated segment', () => {
    for (const op of OPERATIONS) {
      const templated = [...op.path.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      expect(new Set(op.pathParams)).toEqual(new Set(templated));
    }
  });

  it('gives every operation a description that is not just the endpoint', () => {
    const lazy = OPERATIONS.filter((o) => /^(GET|POST|PATCH|DELETE|PUT) \//.test(o.description));
    expect(lazy).toHaveLength(0);
  });
});

describe('ToolRegistry', () => {
  it('loads everything when asked for "all"', () => {
    const registry = new ToolRegistry({
      operations: OPERATIONS.map((o) => o.name),
      readOnly: false,
    });
    // Every operation still hides the ones replaced by media macros.
    expect(registry.size).toBe(OPERATIONS.length - Object.keys(MACRO_COVERED).length);
  });

  it('exposes only GET operations in read-only mode', () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    for (const tool of registry.listTools()) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
    }
  });

  // The macros have always taken an app the way a person says one; the
  // generated tools took only the number, so the same request worked or 404'd
  // depending on which tool the model reached for.
  describe('an app named where an Apple ID belongs', () => {
    // Both entry points, because resolveApp calls `get` and the execute path
    // itself goes through `request`.
    const spy = (data: unknown) => {
      const paths: string[] = [];
      const record = async (path: string) => {
        paths.push(path);
        return data;
      };
      return {
        paths,
        http: {
          get: record,
          request: (_method: string, path: string) => record(path),
        } as never,
      };
    };

    it('resolves a bundle ID on an app-rooted path', async () => {
      const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: false });
      const { paths, http } = spy({ data: [{ id: '6636549188', attributes: { name: 'Ask Quran' } }] });
      await registry.execute('apps__get', { id: 'com.milowda.askquranai' }, http);
      expect(paths[0]).toBe('/v1/apps');
      expect(paths[1]).toBe('/v1/apps/6636549188');
    });

    it('spends no lookup on a value Apple would have accepted', async () => {
      const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: false });
      const { paths, http } = spy({ data: { id: '6636549188' } });
      await registry.execute('apps__get', { id: '6636549188' }, http);
      expect(paths).toEqual(['/v1/apps/6636549188']);
    });

    it('leaves a non-app id alone, however unlike a number it looks', async () => {
      // Most Apple ids are UUIDs. Resolving those as app names would turn a
      // working call into a search that finds nothing.
      const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: false });
      const { paths, http } = spy({ data: { id: 'x' } });
      await registry.execute('builds__get', { id: '8f0c-not-a-number' }, http);
      expect(paths).toEqual(['/v1/builds/8f0c-not-a-number']);
    });

    it('says so in the schema, since a tool nobody knows takes a name gets none', () => {
      const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: false });
      const appsGet = registry.listTools().find((t) => t.name === 'apps__get')!;
      const buildsGet = registry.listTools().find((t) => t.name === 'builds__get')!;
      expect((appsGet.inputSchema.properties as any).id.description).toContain('bundle ID');
      expect((buildsGet.inputSchema.properties as any).id.description).toBe('ID from the matching list call.');
    });
  });

  it('refuses to execute a mutating tool in read-only mode', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: false });
    const readOnly = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const mutating = registry.listTools().find((t) => t.annotations?.readOnlyHint === false)!;
    await expect(
      readOnly.execute(mutating.name, {}, {} as never)
    ).rejects.toThrow(/read-only|Unknown tool/);
  });

  it('forwards the non-JSON Accept header reports require', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const calls: Array<Record<string, unknown>> = [];
    const http = { request: (_m: string, _p: string, opts: Record<string, unknown>) => {
      calls.push(opts);
      return Promise.resolve({});
    } };

    const salesArgs = {
      filter_vendorNumber: '123456',
      filter_reportType: 'SALES',
      filter_reportSubType: 'SUMMARY',
      filter_frequency: 'DAILY',
    };
    await registry.execute(toolNameFor({ name: 'sales_reports.list' }), salesArgs, http as never);
    await registry.execute(toolNameFor({ name: 'apps.list' }), {}, http as never);

    expect(calls[0].accept).toBe('application/a-gzip');
    expect(calls[1].accept).toBeUndefined();
  });

  it('forwards the vendor JSON Accept header metrics and diagnostic logs require', () => {
    const acceptOf = (name: string) => OPERATIONS.find((o) => o.name === name)?.accept;
    expect(acceptOf('builds.perf_power_metrics.list')).toBe('application/vnd.apple.xcode-metrics+json');
    expect(acceptOf('apps.perf_power_metrics.list')).toBe('application/vnd.apple.xcode-metrics+json');
    expect(acceptOf('diagnostic_signatures.logs.list')).toBe('application/vnd.apple.diagnostic-logs+json');
  });

  it('marks and enforces query params Apple requires', async () => {
    const op = OPERATIONS.find((o) => o.name === 'sales_reports.list')!;
    expect(toMcpTool(op).inputSchema.required).toContain('filter_vendorNumber');

    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    await expect(
      registry.execute(toolNameFor(op), {}, {} as never)
    ).rejects.toThrow(/Missing required parameter "filter_vendorNumber"/);
  });

  it('rejects a call that omits a required path parameter', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.filter((o) => o.domain === 'apps').map((o) => o.name), readOnly: false });
    await expect(registry.execute('apps__get', {}, {} as never)).rejects.toThrow(
      /Missing required parameter "id"/
    );
  });

  it('refuses a dot segment, percent-encoded dot segment, or non-string as a path parameter', async () => {
    // URL resolution turns /v1/apps/.. into /v1/ — a different operation.
    const registry = new ToolRegistry({
      operations: ['apps.get', 'customer_reviews.get'],
      readOnly: false,
    });
    const request = vi.fn();
    const http = { request, get: vi.fn() } as never;

    for (const id of ['.', '..', '%2e', '%2e%2e', '.%2e', '%2E.', ['..'], { toString: () => '..' }]) {
      await expect(registry.execute('apps__get', { id }, http)).rejects.toThrow(/must be a.*resource ID/);
      await expect(registry.execute('customer_reviews__get', { id }, http)).rejects.toThrow(/must be a.*resource ID/);
    }
    expect(request).not.toHaveBeenCalled();
  });

  it('still accepts valid IDs with embedded dots and rejects dot segments returned by resolvePathValue', async () => {
    const registry = new ToolRegistry({
      operations: ['apps.get', 'customer_reviews.get'],
      readOnly: false,
    });
    const request = vi.fn().mockResolvedValue({ data: { id: '1.2.3' } });
    await registry.execute('customer_reviews__get', { id: '1.2.3' }, { request } as never);
    expect(request).toHaveBeenCalledWith('GET', '/v1/customerReviews/1.2.3', expect.any(Object));

    const poisonedHttp = {
      get: vi.fn().mockResolvedValue({ data: [{ id: '..', attributes: { name: 'Demo', bundleId: 'com.example.app' } }] }),
      request: vi.fn(),
    };
    await expect(registry.execute('apps__get', { id: 'com.example.app' }, poisonedHttp as never)).rejects.toThrow(
      /must be a resource ID/
    );
    expect(poisonedHttp.request).not.toHaveBeenCalled();
  });
});

describe('MCP tool schema', () => {
  it('marks path parameters as required', () => {
    const op = OPERATIONS.find((o) => o.name === 'apps.get')!;
    const tool = toMcpTool(op);
    expect(tool.inputSchema.required).toContain('id');
  });

  it('offers a pagination cursor on list tools', () => {
    const op = OPERATIONS.find((o) => o.name === 'apps.list')!;
    expect(toMcpTool(op).inputSchema.properties).toHaveProperty('next_url');
  });

  it('flags DELETE operations as destructive', () => {
    const op = OPERATIONS.find((o) => o.method === 'DELETE')!;
    expect(toMcpTool(op).annotations?.destructiveHint).toBe(true);
  });
});

describe('configured parameter defaults', () => {
  it('fills a required param from config and drops it from the schema', async () => {
    const op = OPERATIONS.find((o) => o.name === 'sales_reports.list')!;
    const defaults = { 'filter[vendorNumber]': '99999999' };

    expect(toMcpTool(op, defaults).inputSchema.required).not.toContain('filter_vendorNumber');

    const registry = new ToolRegistry({
      operations: OPERATIONS.map((o) => o.name),
      readOnly: true,
      paramDefaults: defaults,
    });
    let sent: Record<string, unknown> | undefined;
    const http = { request: (_m: string, _p: string, o: any) => { sent = o.query; return Promise.resolve({}); } };

    await registry.execute(
      toolNameFor(op),
      { filter_reportType: 'SALES', filter_reportSubType: 'SUMMARY', filter_frequency: 'DAILY' },
      http as never
    );
    expect(sent?.['filter[vendorNumber]']).toBe('99999999');
  });

  it('lets an explicit argument beat the configured default', async () => {
    const registry = new ToolRegistry({
      operations: OPERATIONS.map((o) => o.name),
      readOnly: true,
      paramDefaults: { 'filter[vendorNumber]': '99999999' },
    });
    let sent: Record<string, unknown> | undefined;
    const http = { request: (_m: string, _p: string, o: any) => { sent = o.query; return Promise.resolve({}); } };

    await registry.execute(
      toolNameFor({ name: 'sales_reports.list' }),
      { filter_vendorNumber: '999999', filter_reportType: 'SALES', filter_reportSubType: 'SUMMARY', filter_frequency: 'DAILY' },
      http as never
    );
    expect(sent?.['filter[vendorNumber]']).toBe('999999');
  });
});

describe('unloaded-domain guidance', () => {
  it('says a real tool is not loaded, without a flag that no longer exists', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.filter((o) => o.domain === 'apps').map((o) => o.name), readOnly: false });
    const live = OPERATIONS.find((o) => o.name === 'game_center_achievements_v2.update')!;
    await expect(
      registry.execute(toolNameFor(live), { id: 'x' }, {} as never)
    ).rejects.toThrow(/^Tool "gc_achievements_v2__update" is not loaded on this server\.$/);
  });

  it('still reports a genuinely unknown tool as unknown', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.filter((o) => o.domain === 'apps').map((o) => o.name), readOnly: false });
    await expect(
      registry.execute('not_a_real_tool__ever', {}, {} as never)
    ).rejects.toThrow(/Unknown tool/);
  });
});

describe('missing-tool diagnosis', () => {
  const mk = (o: any) => new ToolRegistry({ readOnly: false, ...o });

  it('blames read-only mode, not the domain, when the tool is hidden by --read-only', async () => {
    const mutating = OPERATIONS.find((o) => !o.readOnly && o.domain === 'apps')!;
    await expect(
      mk({ operations: OPERATIONS.map((o) => o.name), readOnly: true }).execute(toolNameFor(mutating), {}, {} as never)
    ).rejects.toThrow(/read-only mode/);
  });

  it('says the tool is not loaded here, and how to reach it', async () => {
    const live = OPERATIONS.find((o) => o.name === 'game_center_achievements_v2.update')!;
    await expect(
      mk({ operations: ['apps.list'], missingToolHint: () => 'Register ASC-GameCenter.' }).execute(toolNameFor(live), { id: 'x' }, {} as never)
    ).rejects.toThrow(/is not loaded on this server\. Register ASC-GameCenter\./);
  });

  it('loads exactly the listed operations when `operations` is given', () => {
    const empty = mk({ operations: [] });
    expect(empty.size).toBe(0);
    const one = mk({ operations: ['apps.list'] });
    expect(one.size).toBe(1);
    expect(one.get('apps__list')).toBeTruthy();
  });
});

describe('curated descriptions', () => {
  it('every curated key matches a real operation', async () => {
    const { CURATED } = await import('../scripts/describe.js');
    const names = new Set(OPERATIONS.map((o) => o.name));
    const orphans = Object.keys(CURATED).filter((k) => !names.has(k));
    // A stale key fails silently: the model quietly gets the generic sentence
    // instead of the hand-written one. sales_reports.get cost three days.
    expect(orphans).toEqual([]);
  });

  it('reaches the report tools, which carry the vendor-number requirement', () => {
    for (const n of ['sales_reports.list', 'finance_reports.list']) {
      const op = OPERATIONS.find((o) => o.name === n)!;
      expect(op.description).toMatch(/ASC_VENDOR_NUMBER/);
    }
  });
});

describe('id-only twin elimination', () => {
  it('generates no GET relationship endpoint whose full-object twin exists', () => {
    const paths = new Set(OPERATIONS.map((o) => `${o.method} ${o.path}`));
    const survivors = OPERATIONS.filter(
      (o) => o.method === 'GET' && o.path.includes('/relationships/')
    );
    // A surviving GET relationship endpoint is legitimate only when its twin
    // is absent from the spec (orphan guard).
    for (const s of survivors) {
      expect(paths.has(`GET ${s.path.replace('/relationships/', '/')}`)).toBe(false);
    }
  });

  it('keeps relationship write endpoints (link/unlink/replace)', () => {
    const writes = OPERATIONS.filter(
      (o) => o.path.includes('/relationships/') && o.method !== 'GET'
    );
    expect(writes.length).toBeGreaterThan(30);
  });
});

describe('AI-136: StoreKit discoverability in search', () => {
  it('surfaces StoreKit tools in asc__search_tools with an enable hint', async () => {
    const { executeMetaTool } = await import('../src/tools/meta.js');
    const registry = new ToolRegistry({ operations: OPERATIONS.filter((o) => o.domain === 'analytics').map((o) => o.name), readOnly: false });
    const res: any = await executeMetaTool(
      'asc__search_tools',
      { query: 'refund' },
      { registry, http: {} as never, tokens: {} as never, readOnly: false, loadedDomains: ['analytics'], storekitEnabled: false }
    );
    const sk = res.matches.filter((m: any) => m.domain === 'storekit');
    expect(sk.length).toBeGreaterThan(0);
    expect(sk.every((m: any) => m.loaded === false)).toBe(true);
    expect(res.hint).toMatch(/monetization:transactions/);
    expect(sk[0]).toMatchObject({ server: 'ASC-Monetization', subProfile: 'transactions' });
  });

  it('marks StoreKit as loaded when the server has it enabled', async () => {
    const { executeMetaTool } = await import('../src/tools/meta.js');
    const registry = new ToolRegistry({ operations: OPERATIONS.filter((o) => o.domain === 'analytics').map((o) => o.name), readOnly: false });
    const res: any = await executeMetaTool(
      'asc__search_tools',
      { query: 'transaction' },
      { registry, http: {} as never, tokens: {} as never, readOnly: false, loadedDomains: ['analytics'], storekitEnabled: true }
    );
    const sk = res.matches.filter((m: any) => m.domain === 'storekit');
    expect(sk.length).toBeGreaterThan(0);
    expect(sk.every((m: any) => m.loaded === true)).toBe(true);
  });
});

describe('unknown parameters are refused, not dropped', () => {
  const registry = new ToolRegistry({ operations: OPERATIONS.filter((o) => o.domain === 'apps').map((o) => o.name) });

  // The failure this prevents: apps.list ignored a misspelled bundle-id filter,
  // returned the account's first app with isError false, and every write that
  // followed landed on the wrong app. Silence was the bug, not the typo.
  it('names the accepted parameters instead of guessing', async () => {
    await expect(
      registry.execute('apps__list', { notARealParameter: 'x' }, {} as never)
    ).rejects.toThrow(/Unknown parameter.*notARealParameter.*accepts/s);
  });

  // Apple documents the bracketed spelling, the parameter description shows it,
  // and the JSON Schema cannot carry it — so both have to work.
  it('accepts Apple’s bracketed spelling and the sanitized one alike', () => {
    const tool = registry.listTools().find((t) => t.name === 'apps__list');
    const props = Object.keys(tool?.inputSchema?.properties ?? {});
    expect(props).toContain('filter_bundleId');
    expect(props.every((p) => /^[a-zA-Z0-9_.-]{1,64}$/.test(p))).toBe(true);
  });
});

describe('pagination is bound to the list the call names (GHSA-q25q-36fg-xc3v)', () => {
  const record = () => {
    const sent: Array<{ method: string; path: string }> = [];
    const http = {
      get: async () => ({ data: [] }),
      request: async (method: string, path: string) => {
        sent.push({ method, path });
        return { data: [] };
      },
    } as never;
    return { sent, http };
  };
  const all = OPERATIONS.map((o) => o.name);
  const next = 'https://api.appstoreconnect.apple.com/v1/apps/123/builds?cursor=Mg&limit=50';

  it('refuses next_url on a write in dry run, with nothing sent', async () => {
    const registry = new ToolRegistry({ operations: all, readOnly: false, dryRun: true });
    const { sent, http } = record();
    await expect(registry.execute('apps__update', { id: '123', body: {}, next_url: next }, http)).rejects.toThrow(/Unknown parameter.*next_url/);
    expect(sent).toEqual([]);
  });

  it('refuses it before approval, without the network', () => {
    const registry = new ToolRegistry({ operations: all, readOnly: false });
    expect(() => registry.checkArgs('builds__update', { id: '1', body: {}, next_url: next })).toThrow(/next_url/);
  });

  it('refuses a cursor for another endpoint or another resource', async () => {
    const registry = new ToolRegistry({ operations: all, readOnly: false });
    const { sent, http } = record();
    await expect(registry.execute('apps__builds__list', { id: '999', next_url: next }, http)).rejects.toThrow(/not \/v1\/apps\/999\/builds/);
    await expect(registry.execute('apps__list', { next_url: next }, http)).rejects.toThrow(/not \/v1\/apps\b/);
    expect(sent).toEqual([]);
  });

  it('follows Apple’s cursor for the same list', async () => {
    const registry = new ToolRegistry({ operations: all, readOnly: false });
    const { sent, http } = record();
    await registry.execute('apps__builds__list', { id: '123', next_url: next }, http);
    expect(sent).toEqual([{ method: 'GET', path: next }]);
  });
});

describe('AscHttpClient CDN transfers bypass API RateLimiter', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('does not decrement minute or hour counters on uploadAssetPart or downloadAsset', async () => {
    const fetchMock = vi.fn().mockImplementation(async (_url: URL, init?: RequestInit) => {
      if (init?.method === 'PUT') return new Response(null, { status: 200 });
      return new Response(new Uint8Array([1, 2, 3, 4]), {
        status: 200,
        headers: { 'content-length': '4' },
      });
    });
    vi.stubGlobal('fetch', fetchMock);
    const client = new AscHttpClient(new TokenProvider(creds), {
      rateLimit: { requestsPerMinute: 10, requestsPerHour: 100 },
    });

    const before = client.limiter.status();
    await client.uploadAssetPart(
      { method: 'PUT', url: 'https://store-030.blobstore.apple.com/part-1' },
      new Uint8Array([1, 2, 3, 4])
    );
    const downloaded = await client.downloadAsset('https://store-030.blobstore.apple.com/report.gz');
    expect(downloaded).toEqual(Buffer.from([1, 2, 3, 4]));

    const afterCdn = client.limiter.status();
    expect(afterCdn.minuteRemaining).toBe(before.minuteRemaining);
    expect(afterCdn.hourRemaining).toBe(before.hourRemaining);

    // Sanity check: regular API calls still consume limiter tokens.
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    );
    await client.get('/v1/apps');
    const afterApi = client.limiter.status();
    expect(afterApi.minuteRemaining).toBe(before.minuteRemaining - 1);
    expect(afterApi.hourRemaining).toBe(before.hourRemaining - 1);
  });
});
