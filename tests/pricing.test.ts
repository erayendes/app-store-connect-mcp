import { describe, it, expect, vi } from 'vitest';
import {
  PRICING_TOOLS,
  executePricingTool,
  buildPricingPreview,
  normalizePrice,
  type PricingContext,
} from '../src/tools/pricing.js';
import { AscApiError } from '../src/core/errors.js';
import { AscHttpClient } from '../src/core/http.js';
import { validateBody } from '../src/core/validate.js';
import { OPERATIONS } from '../src/generated/operations.js';
import { BODY_SCHEMAS } from '../src/generated/body-schemas.js';

/** Fake http covering the whole resolution chain for one app. */
function fakeHttp(opts: { subscriptionsOnSecondPage?: boolean; repriced?: boolean } = {}) {
  const get = vi.fn(async (path: string, query?: any) => {
    if (opts.repriced && path.startsWith('/v1/subscriptions/6639599999/prices')) {
      // A subscription that has been repriced keeps every past row, and Apple
      // does not promise an order. The oldest arrives first here.
      return {
        data: [
          { id: 'sp-old', attributes: { startDate: '2020-01-01' }, relationships: { subscriptionPricePoint: { data: { id: 'pp-199' } } } },
          { id: 'sp-now', attributes: { startDate: '2024-06-01' }, relationships: { subscriptionPricePoint: { data: { id: 'pp-499' } } } },
        ],
        included: [
          { type: 'subscriptionPricePoints', id: 'pp-199', attributes: { customerPrice: '1.99', proceeds: '1.69' } },
          { type: 'subscriptionPricePoints', id: 'pp-499', attributes: { customerPrice: '4.99', proceeds: '4.24' } },
        ],
      };
    }
    if (opts.subscriptionsOnSecondPage && path.startsWith('/v1/apps/6636549188/subscriptionGroups')) {
      return {
        data: [{ type: 'subscriptionGroups', id: 'g0' }],
        included: [
          { type: 'subscriptions', id: 'other', attributes: { name: 'unrelated', productId: 'unrelated.sub' } },
        ],
        links: { next: 'https://api.appstoreconnect.apple.com/v1/subscriptionGroups?cursor=2' },
      };
    }
    if (path === '/v1/apps' && query?.['filter[bundleId]']) {
      return { data: [{ id: '6636549188', attributes: { name: 'Ask Quran', bundleId: query['filter[bundleId]'] } }] };
    }
    if (path === '/v1/apps') {
      return {
        data: [
          { id: '6636549188', attributes: { name: 'Ask Quran: AI Islam Companion' } },
          { id: '6502901728', attributes: { name: 'AI Caption Generator: Postmate' } },
        ],
      };
    }
    if (path.startsWith('/v1/apps/6636549188/subscriptionGroups')) {
      return {
        data: [{ type: 'subscriptionGroups', id: 'g1' }],
        included: [
          { type: 'subscriptions', id: '6639599999', attributes: { name: 'ask quran base 1week', productId: 'askquran.base.1week' } },
          { type: 'subscriptions', id: '6639600093', attributes: { name: 'ask quran base 1month', productId: 'askquran.base.1month' } },
        ],
      };
    }
    if (path.startsWith('/v1/apps/6636549188')) {
      return { data: { id: '6636549188', attributes: { name: 'Ask Quran: AI Islam Companion' } } };
    }
    // The price lives on the included price point, never on the row itself —
    // the shape that makes an include-less read look like "no price set".
    if (path.startsWith('/v1/subscriptions/6639599999/prices')) {
      return {
        data: [
          { id: 'sp-1', attributes: { startDate: null }, relationships: { subscriptionPricePoint: { data: { id: 'pp-499' } } } },
          { id: 'sp-2', attributes: { startDate: '2099-01-01' }, relationships: { subscriptionPricePoint: { data: { id: 'pp-599' } } } },
        ],
        included: [
          { type: 'subscriptionPricePoints', id: 'pp-499', attributes: { customerPrice: '4.99', proceeds: '4.24' } },
          { type: 'subscriptionPricePoints', id: 'pp-599', attributes: { customerPrice: '5.99', proceeds: '5.09' } },
        ],
      };
    }
    if (path.startsWith('/v1/subscriptions/6639600093/prices')) {
      return { data: [], included: [] };
    }
    if (path.startsWith('/v1/subscriptions/6639599999/pricePoints')) {
      return {
        data: [
          { id: 'pp-94', attributes: { customerPrice: '94.99' } },
          { id: 'pp-99', attributes: { customerPrice: '99.99' } },
          { id: 'pp-104', attributes: { customerPrice: '104.99' } },
        ],
        links: {},
      };
    }
    return {};
  });
  const collect = vi.fn(async (path: string, query?: any) => {
    const res: any = await get(path, query);
    return { items: res?.data ?? [], pagesFetched: 1, hasMore: false, nextUrl: undefined };
  });
  // Pagination follow-ups go through request(); page two carries the real
  // subscriptions, so a single-page read reports them as missing.
  const request = vi.fn(async (_method: string, url: string) => {
    if (url.includes('cursor=2')) {
      return {
        data: [{ type: 'subscriptionGroups', id: 'g1' }],
        included: [
          { type: 'subscriptions', id: '6639599999', attributes: { name: 'ask quran base 1week', productId: 'askquran.base.1week' } },
        ],
      };
    }
    return {};
  });
  const post = vi.fn(async () => ({ data: { id: 'created' } }));
  return { get, collect, request, post };
}

function ctx(overrides: Partial<PricingContext> = {}): PricingContext & { http: any } {
  return { http: fakeHttp(), ...overrides } as any;
}

const goodArgs = {
  app: '6636549188',
  subscription: 'askquran.base.1week',
  territory: 'tur',
  price: '99,99', // comma on purpose — must normalize
  preserve_current_price: false,
};

describe('pricing__set_subscription_price', () => {
  it('resolves app, subscription and price point, then performs the one write', async () => {
    const c = ctx();
    const result: any = await executePricingTool('pricing__set_subscription_price', goodArgs, c);

    expect(result.ok).toBe(true);
    expect(result.changed.subscription).toBe('ask quran base 1week (askquran.base.1week)');
    expect(result.changed.price).toBe('99.99 (TUR)');

    const [path, body] = c.http.post.mock.calls[0];
    expect(path).toBe('/v1/subscriptionPrices');
    expect(body.data.relationships.subscriptionPricePoint.data.id).toBe('pp-99');
    expect(body.data.attributes.preserveCurrentPrice).toBe(false);
  });

  it('resolves the app by bundle ID and by (unique) name', async () => {
    const c1 = ctx();
    await executePricingTool(
      'pricing__set_subscription_price',
      { ...goodArgs, app: 'com.milowda.askquranai' },
      c1
    );
    expect(c1.http.post).toHaveBeenCalled();

    const c2 = ctx();
    await executePricingTool('pricing__set_subscription_price', { ...goodArgs, app: 'ask quran' }, c2);
    expect(c2.http.post).toHaveBeenCalled();
  });

  it('suggests the nearest available prices when the exact tier does not exist', async () => {
    const c = ctx();
    await expect(
      executePricingTool('pricing__set_subscription_price', { ...goodArgs, price: '97.50' }, c)
    ).rejects.toThrow(/nearest available: 94\.99, 99\.99/);
    expect(c.http.post).not.toHaveBeenCalled();
  });

  it('lists the available subscriptions when the product is not found', async () => {
    const c = ctx();
    await expect(
      executePricingTool('pricing__set_subscription_price', { ...goodArgs, subscription: 'nope' }, c)
    ).rejects.toThrow(/askquran\.base\.1week/);
  });

  it('refuses an ambiguous partial name rather than pricing the first match', async () => {
    // "ask quran base" is inside both products. Picking one would set a price
    // on a subscription nobody named.
    const c = ctx();
    await expect(
      executePricingTool(
        'pricing__set_subscription_price',
        { ...goodArgs, subscription: 'ask quran base' },
        c
      )
    ).rejects.toThrow(/matches 2 subscriptions/);
    expect(c.http.post).not.toHaveBeenCalled();
  });

  it('finds a subscription whose group is on the second page', async () => {
    const c = { http: fakeHttp({ subscriptionsOnSecondPage: true }) } as any;
    const result: any = await executePricingTool('pricing__set_subscription_price', goodArgs, c);
    expect(result.ok).toBe(true);
  });

  it('refuses to run without an explicit preserve_current_price decision', async () => {
    const { preserve_current_price: _omitted, ...args } = goodArgs;
    await expect(
      executePricingTool('pricing__set_subscription_price', args, ctx())
    ).rejects.toThrow(/preserve_current_price/);
    // And the schema enforces it too, so the model is told upfront.
    expect(PRICING_TOOLS[0].inputSchema.required).toContain('preserve_current_price');
  });

  it('dry-run resolves everything but never POSTs', async () => {
    const c = ctx({ dryRun: true });
    const result: any = await executePricingTool('pricing__set_subscription_price', goodArgs, c);

    expect(result.dryRun).toBe(true);
    expect(result.resolved.price).toBe('99.99 (TUR)');
    expect(result.wouldSend.body.data.relationships.subscriptionPricePoint.data.id).toBe('pp-99');
    expect(c.http.post).not.toHaveBeenCalled();
  });
});

describe('pricing__get_subscription_price', () => {
  const get = (args: Record<string, unknown>, c = ctx()) =>
    executePricingTool('pricing__get_subscription_price', args, c);

  it('answers with the price in effect, from one call', async () => {
    const c = ctx();
    const result: any = await get({ app: '6636549188', subscription: 'askquran.base.1week', territory: 'USA' }, c);

    expect(result.prices[0]).toMatchObject({
      subscription: 'askquran.base.1week',
      customerPrice: '4.99',
      proceeds: '4.24',
    });
    // A future-dated row is a scheduled change, not today's price. Reporting it
    // as current would tell someone their app costs 5.99 when it costs 4.99.
    expect(result.prices[0].scheduledChanges).toHaveLength(1);
    expect(result.prices[0].scheduledChanges[0].customerPrice).toBe('5.99');
  });

  it('reports the newest past price, not the first row Apple sends', async () => {
    const c = { http: fakeHttp({ repriced: true }) } as any;
    const result: any = await get(
      { app: '6636549188', subscription: 'askquran.base.1week', territory: 'USA' },
      c
    );
    expect(result.prices[0].customerPrice).toBe('4.99');
  });

  it('reads the price point, which is the only place the price exists', async () => {
    const c = ctx();
    await get({ app: '6636549188', subscription: 'askquran.base.1week', territory: 'USA' }, c);
    const pricesCall = c.http.get.mock.calls.find(([p]: [string]) => p.endsWith('/prices'));
    expect(pricesCall?.[1]).toMatchObject({
      'filter[territory]': 'USA',
      include: 'subscriptionPricePoint',
    });
  });

  it('covers every subscription when none is named', async () => {
    const result: any = await get({ app: '6636549188', territory: 'USA' });
    expect(result.prices.map((p: any) => p.subscription)).toEqual([
      'askquran.base.1week',
      'askquran.base.1month',
    ]);
    // No price in this territory is said out loud rather than returned as null.
    expect(result.prices[1].note).toMatch(/No price in effect/);
  });

  // Apple accepts "US" and answers 200 with an empty list, so the wrong code
  // reads as "this territory has no price". Stopping it here is the difference
  // between an error and a confident wrong answer.
  it('refuses a two-letter territory code instead of returning nothing', async () => {
    await expect(get({ app: '6636549188', territory: 'US' })).rejects.toThrow(/three letters/i);
  });

  it('is marked read-only, so it never asks for a write confirmation', () => {
    const tool = PRICING_TOOLS.find((t) => t.name === 'pricing__get_subscription_price');
    expect(tool?.annotations?.readOnlyHint).toBe(true);
  });
});

describe('schedule price reads', () => {
  function scheduleHttp(kind: 'app' | 'iap') {
    const root = kind === 'app' ? 'appPriceSchedules' : 'inAppPurchasePriceSchedules';
    const pointType = kind === 'app' ? 'appPricePoints' : 'inAppPurchasePricePoints';
    const pointRel = kind === 'app' ? 'appPricePoint' : 'inAppPurchasePricePoint';
    const price = (id: string, territory: string, amount: string, startDate: string | null = null,
      endDate: string | null = null) => ({
      data: [{ id, attributes: { startDate, endDate }, relationships: {
        territory: { data: { id: territory } }, [pointRel]: { data: { id: `p-${id}` } },
      } }],
      included: [
        { type: pointType, id: `p-${id}`, attributes: { customerPrice: amount, proceeds: '3.49' } },
        { type: 'territories', id: territory, attributes: { currency: territory === 'USA' ? 'USD' : 'TRY' } },
      ],
    });
    const get = vi.fn(async (path: string, query?: any): Promise<any> => {
      if (path === '/v1/apps/1') return { data: { id: '1', attributes: { name: 'Example' } } };
      if (path === '/v2/inAppPurchases/2') return { data: { id: '2', attributes: { productId: 'coins.100' } } };
      if (path.endsWith('PriceSchedule')) return { data: { id: 'schedule-1' } };
      if (path === `/v1/${root}/schedule-1/manualPrices`) {
        return { ...price('m1', 'USA', '4.99'), links: { next: 'https://api.appstoreconnect.apple.com/next-manual' } };
      }
      if (path === `/v1/${root}/schedule-1/automaticPrices`) return price('a1', 'TUR', '149.99', '2099-01-01');
      return {};
    });
    const request = vi.fn(async () => price('m2', 'TUR', '139.99'));
    const collect = vi.fn(async () => ({ items: [{ id: '2', attributes: { productId: 'coins.100', name: '100 coins' } }], hasMore: false }));
    return { get, request, collect, post: vi.fn() };
  }

  it.each([
    ['pricing__get_app_price', 'app', { app: '1' }, '/v1/apps/1/appPriceSchedule'],
    ['pricing__get_iap_price', 'iap', { iap: '2' }, '/v2/inAppPurchases/2/iapPriceSchedule'],
  ] as const)('%s reads both collections and their next pages', async (name, kind, args, schedulePath) => {
    const http = scheduleHttp(kind);
    const result: any = await executePricingTool(name, args, { http } as unknown as PricingContext);
    expect(http.get).toHaveBeenCalledWith(schedulePath);
    expect(http.request).toHaveBeenCalledWith('GET', 'https://api.appstoreconnect.apple.com/next-manual');
    expect(result.prices).toHaveLength(3);
    expect(result.prices).toContainEqual(expect.objectContaining({ territory: 'USA', currency: 'USD',
      customerPrice: '4.99', proceeds: '3.49', source: 'manual', status: 'current',
      startDate: null, endDate: null }));
    expect(result.prices).toContainEqual(expect.objectContaining({ territory: 'TUR',
      customerPrice: '149.99', source: 'automatic', status: 'scheduled' }));
    expect(http.post).not.toHaveBeenCalled();
    expect(PRICING_TOOLS.find((tool) => tool.name === name)?.annotations).toMatchObject({ readOnlyHint: true });
  });

  it('resolves an IAP product ID inside its app and filters both price collections', async () => {
    const http = scheduleHttp('iap');
    const result: any = await executePricingTool('pricing__get_iap_price',
      { app: '1', iap: 'coins.100', territory: 'TUR' }, { http } as unknown as PricingContext);
    expect(result.product).toBe('coins.100');
    expect(result.prices.map((p: any) => p.territory)).toEqual(['TUR', 'TUR']);
    for (const [path, query] of http.get.mock.calls.filter(([path]) => path.endsWith('Prices'))) {
      expect(path).toMatch(/(?:manual|automatic)Prices$/);
      expect(query).toMatchObject({ 'filter[territory]': 'TUR', include: 'inAppPurchasePricePoint,territory', limit: 200 });
    }
  });

  it('says when pagination is capped', async () => {
    const http = scheduleHttp('app');
    http.request.mockImplementation(async () => ({ data: [], links: { next: 'https://api.appstoreconnect.apple.com/next-manual' } }));
    const result: any = await executePricingTool('pricing__get_app_price', { app: '1' },
      { http } as unknown as PricingContext);
    expect(http.request).toHaveBeenCalledTimes(9);
    expect(result.truncated).toMatch(/incomplete/);
  });

  it('reports an app without a price schedule', async () => {
    const http = scheduleHttp('app');
    http.get.mockResolvedValueOnce({ data: { id: '1', attributes: { name: 'Example' } } });
    http.get.mockResolvedValueOnce({ data: null });
    const result: any = await executePricingTool('pricing__get_app_price', { app: '1' },
      { http } as unknown as PricingContext);
    expect(result).toMatchObject({ prices: [], note: 'No price schedule exists.' });
    expect(http.get).toHaveBeenCalledTimes(2);
  });

  it('rejects two-letter territories before requesting prices', async () => {
    const http = scheduleHttp('app');
    await expect(executePricingTool('pricing__get_app_price', { app: '1', territory: 'US' },
      { http } as unknown as PricingContext)).rejects.toThrow(/three-letter/);
    expect(http.get).not.toHaveBeenCalled();
  });
});

describe('buildPricingPreview', () => {
  it('is human language with the subscriber consequence spelled out', () => {
    const msg = buildPricingPreview(goodArgs);
    expect(msg).toContain('REVENUE-level write');
    expect(msg).toContain('New price:    99.99 (TUR)');
    expect(msg).toContain('WILL be moved to the new price');
    expect(msg).toContain('Type CONFIRM');
  });

  it('shows the keep-price wording when preserving', () => {
    const msg = buildPricingPreview({ ...goodArgs, preserve_current_price: true });
    expect(msg).toContain('keep their current price');
  });
});

describe('normalizePrice', () => {
  it('accepts comma decimals and padding', () => {
    expect(normalizePrice(' 99,99 ')).toBe('99.99');
    expect(normalizePrice('4.99')).toBe('4.99');
  });
});

/**
 * Worldwide mode. The fixture is the live response's shape verbatim: the
 * territory code hangs off the row's relationship, the price off the included
 * price point, and the currency off the included territory — three places for
 * one answer, which is why walking this by hand goes wrong.
 */
function worldwideHttp() {
  /** Every query the /prices endpoint saw, so a test can assert on the filter. */
  const priceQueries: any[] = [];
  const get = vi.fn(async (path: string, query?: any) => {
    if (path === '/v1/apps') return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
    if (path.includes('subscriptionGroups')) {
      return {
        data: [{ id: 'g1', attributes: {} }],
        included: [
          { id: 's1', type: 'subscriptions', attributes: { name: 'Weekly', productId: 'weekly.1' } },
        ],
      };
    }
    if (path.includes('/prices')) {
      priceQueries.push(query ?? {});
      return {
        data: [
          row('AFG', 'pp-499'), row('ATG', 'pp-499'), row('AIA', 'pp-499'),
          row('ARE', 'pp-1999'),
          row('AUT', 'pp-599eur'),
          // Future-dated: not what customers pay today.
          { ...row('USA', 'pp-1999'), attributes: { startDate: '2099-01-01' } },
        ],
        included: [
          { type: 'territories', id: 'AFG', attributes: { currency: 'USD' } },
          { type: 'territories', id: 'ATG', attributes: { currency: 'USD' } },
          { type: 'territories', id: 'AIA', attributes: { currency: 'USD' } },
          { type: 'territories', id: 'ARE', attributes: { currency: 'AED' } },
          { type: 'territories', id: 'AUT', attributes: { currency: 'EUR' } },
          { type: 'territories', id: 'USA', attributes: { currency: 'USD' } },
          { type: 'subscriptionPricePoints', id: 'pp-499', attributes: { customerPrice: '4.99', proceeds: '4.24' } },
          { type: 'subscriptionPricePoints', id: 'pp-1999', attributes: { customerPrice: '19.99', proceeds: '16.18' } },
          { type: 'subscriptionPricePoints', id: 'pp-599eur', attributes: { customerPrice: '5.99', proceeds: '5.09' } },
        ],
      };
    }
    return { data: [] };
  });
  return { get, post: vi.fn(), priceQueries };
}

function row(territory: string, pointId: string) {
  return {
    type: 'subscriptionPrices',
    id: `price-${territory}`,
    attributes: { startDate: null },
    relationships: {
      territory: { data: { type: 'territories', id: territory } },
      subscriptionPricePoint: { data: { type: 'subscriptionPricePoints', id: pointId } },
    },
  };
}

describe('pricing__get_subscription_price worldwide', () => {
  const run = (args: Record<string, unknown>, http: unknown) =>
    executePricingTool('pricing__get_subscription_price', args, { http } as unknown as PricingContext);

  it('groups countries by price and names the currency', async () => {
    const http = worldwideHttp();
    const result: any = await run({ app: 'Ask Quran' }, http);

    expect(result.territory).toBe('worldwide');
    // No territory filter, and the currency include asked for — the two things
    // that make a worldwide answer possible at all.
    expect(http.priceQueries[0]['filter[territory]']).toBeUndefined();
    expect(String(http.priceQueries[0].include)).toContain('territory');
    const sub = result.prices[0];
    // Six rows in, one of them future-dated, so five countries carry a price.
    expect(sub.territoryCount).toBe(5);

    // Biggest group first — that ordering is what makes the answer skimmable.
    expect(sub.byPrice[0]).toEqual({
      customerPrice: '4.99',
      currency: 'USD',
      proceeds: '4.24',
      countries: 3,
      territories: ['AFG', 'AIA', 'ATG'],
      countryNames: ['Afghanistan', 'Anguilla', 'Antigua and Barbuda'],
    });
    // Same number, different currency, so a different group — 5.99 EUR is not
    // 5.99 USD and collapsing them would invent a price.
    const currencies = sub.byPrice.map((g: any) => `${g.customerPrice} ${g.currency}`);
    expect(currencies).toContain('19.99 AED');
    expect(currencies).toContain('5.99 EUR');
  });

  // Two parallel arrays are only useful while they line up, and nothing in the
  // type system holds them together. Apple returns no country name at all, so a
  // wrong pairing here is a wrong answer nobody can cross-check.
  it('keeps countryNames index-aligned with territories in every group', async () => {
    const result: any = await run({ app: 'Ask Quran' }, worldwideHttp());
    const expected: Record<string, string> = {
      AFG: 'Afghanistan',
      AIA: 'Anguilla',
      ATG: 'Antigua and Barbuda',
      ARE: 'United Arab Emirates',
    };
    for (const group of result.prices[0].byPrice) {
      expect(group.countryNames).toHaveLength(group.territories.length);
      group.territories.forEach((code: string, i: number) => {
        if (expected[code]) expect(group.countryNames[i]).toBe(expected[code]);
      });
    }
  });

  it('counts future-dated prices instead of showing today’s customers a price they do not pay', async () => {
    const result: any = await run({ app: 'Ask Quran' }, worldwideHttp());
    const sub = result.prices[0];
    expect(sub.note).toMatch(/1 future-dated price change/);
    // USA only had a scheduled row, so it must not appear in any group.
    expect(sub.byPrice.flatMap((g: any) => g.territories)).not.toContain('USA');
  });

  it('still answers one country when a territory is given', async () => {
    const http = worldwideHttp();
    const result: any = await run({ app: 'Ask Quran', territory: 'TUR' }, http);
    expect(result.territory).toBe('TUR');
    expect(result.country).toBe('Türkiye');
    expect(http.priceQueries[0]['filter[territory]']).toBe('TUR');
    // Single-country mode keeps the old flat shape, not the grouped one.
    expect(result.prices[0].byPrice).toBeUndefined();
  });

  it('rejects a two-letter code and points at the worldwide option', async () => {
    await expect(run({ app: 'Ask Quran', territory: 'TR' }, worldwideHttp())).rejects.toThrow(
      /Omit it entirely for every country/
    );
  });

  it('treats an empty territory string as worldwide, not as a bad code', async () => {
    const result: any = await run({ app: 'Ask Quran', territory: '  ' }, worldwideHttp());
    expect(result.territory).toBe('worldwide');
  });
});

/**
 * Equalization. The three product types write differently, and the tests exist
 * to keep that difference visible: a schedule covers every country in one POST,
 * a subscription needs one per country.
 */
function equalizeHttp(opts: { failAt?: string; prices?: any[]; onPost?: () => void } = {}) {
  const posts: Array<{ path: string; body: any }> = [];
  const http = {
    get: vi.fn(async (path: string, query?: any) => {
      if (path === '/v1/apps') return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
      if (path === '/v1/subscriptions/s1/prices') return { data: opts.prices ?? [] };
      if (path.includes('subscriptionGroups')) {
        return {
          data: [{ id: 'g1', attributes: {} }],
          included: [
            { id: 's1', type: 'subscriptions', attributes: { name: 'Weekly', productId: 'weekly.1' } },
          ],
        };
      }
      if (path.includes('inAppPurchasesV2')) {
        return { data: [{ id: 'iap-1', attributes: { name: 'Coins', productId: 'coins.100' } }] };
      }
      if (path.includes('/equalizations')) {
        return {
          data: [
            eqPoint('USA', 'pp-usa', '0.99'),
            eqPoint('DEU', 'pp-deu', '1.09'),
            // Apple echoes the anchor back; it must not be written twice.
            eqPoint('TUR', 'pp-tur', '3.99'),
          ],
        };
      }
      if (path.includes('pricePoints') || path.includes('appPricePoints')) {
        return {
          data: [
            { id: 'pp-tur', attributes: { customerPrice: '3.99' } },
            { id: 'pp-tur-hi', attributes: { customerPrice: '9.99' } },
          ],
        };
      }
      return { data: [] };
    }),
    post: vi.fn(async (path: string, body: any) => {
      const territory =
        body?.data?.relationships?.subscriptionPricePoint?.data?.id ?? '';
      if (opts.failAt && String(territory).includes(opts.failAt)) {
        throw new Error('Apple said no');
      }
      opts.onPost?.();
      posts.push({ path, body });
      return { data: { id: 'created' } };
    }),
    collect: vi.fn(async function (this: any, path: string, query?: any) {
      const res: any = await http.get(path, query);
      return { items: res.data ?? [], pagesFetched: 1, hasMore: false };
    }),
  };
  return { http, posts };
}

function eqPoint(territory: string, id: string, price: string) {
  return {
    id,
    attributes: { customerPrice: price },
    relationships: { territory: { data: { type: 'territories', id: territory } } },
  };
}

describe('pricing__equalize_price', () => {
  const run = (args: Record<string, unknown>, http: unknown, dryRun = false) =>
    executePricingTool('pricing__equalize_price', args, { http, dryRun } as unknown as PricingContext);

  it('prices an app with ONE schedule — Apple derives the rest from the base territory', async () => {
    const { http, posts } = equalizeHttp();
    const result: any = await run(
      { app: 'Ask Quran', product_type: 'app', territory: 'TUR', price: '3.99' },
      http
    );

    expect(posts).toHaveLength(1);
    expect(posts[0].path).toBe('/v1/appPriceSchedules');
    const rel = posts[0].body.data.relationships;
    expect(rel.baseTerritory.data.id).toBe('TUR');
    // The anchor price rides in `included`, referenced by a placeholder id —
    // Apple's own JSON:API pattern for creating two resources in one request.
    const ref = rel.manualPrices.data[0].id;
    expect(posts[0].body.included[0].id).toBe(ref);
    expect(posts[0].body.included[0].relationships.appPricePoint.data.id).toBe('pp-tur');
    expect(result.ok).toBe(true);
    expect(result.changed.writes).toBe(1);
  });

  it('prices an in-app purchase the same way, with its own resource types', async () => {
    const { http, posts } = equalizeHttp();
    await run(
      { app: 'Ask Quran', product_type: 'in_app_purchase', product: 'coins.100', territory: 'TUR', price: '3.99' },
      http
    );
    expect(posts[0].path).toBe('/v1/inAppPurchasePriceSchedules');
    expect(posts[0].body.data.relationships.inAppPurchase.data.id).toBe('iap-1');
    expect(posts[0].body.included[0].type).toBe('inAppPurchasePrices');
    // The IAP price also has to name its own purchase, which appPrices does not.
    expect(posts[0].body.included[0].relationships.inAppPurchaseV2.data.id).toBe('iap-1');
  });

  it('writes a subscription once per country, anchor first, without duplicating it', async () => {
    const { http, posts } = equalizeHttp();
    const result: any = await run(
      {
        app: 'Ask Quran',
        product_type: 'subscription',
        product: 'weekly.1',
        territory: 'TUR',
        price: '3.99',
        preserve_current_price: true,
      },
      http
    );

    // Anchor + USA + DEU. Apple echoed TUR back in the equalizations and it
    // must not be written twice.
    expect(posts).toHaveLength(3);
    const points = posts.map((p) => p.body.data.relationships.subscriptionPricePoint.data.id);
    expect(points).toEqual(['pp-tur', 'pp-usa', 'pp-deu']);
    expect(posts[0].body.data.attributes.preserveCurrentPrice).toBe(true);
    expect(result.written).toBe(3);
  });

  it('prices only the countries a new subscription is sold in', async () => {
    const { http, posts } = equalizeHttp();
    await run(
      { app: 'Ask Quran', product_type: 'subscription', product: 'weekly.1', territory: 'TUR', price: '3.99',
        preserve_current_price: true, only_territories: ['TUR', 'DEU'] },
      http
    );
    expect(posts.map((p) => p.body.data.relationships.subscriptionPricePoint.data.id)).toEqual(['pp-tur', 'pp-deu']);
  });

  it('reports exactly where it stopped instead of leaving an unknown state', async () => {
    const { http, posts } = equalizeHttp({ failAt: 'pp-deu' });
    const result: any = await run(
      {
        app: 'Ask Quran',
        product_type: 'subscription',
        product: 'weekly.1',
        territory: 'TUR',
        price: '3.99',
        preserve_current_price: false,
      },
      http
    );

    expect(result.ok).toBe(false);
    expect(result.partial).toBe(true);
    expect(result.written).toEqual(['TUR', 'USA']);
    expect(result.failedAt).toBe('DEU');
    expect(result.remaining).toBe(1);
    // The two that landed stay landed — nothing is rolled back or hidden.
    expect(posts).toHaveLength(2);
  });

  const subArgs = { app: 'Ask Quran', product_type: 'subscription', product: 'weekly.1', territory: 'TUR', price: '3.99', preserve_current_price: true };
  const priceRow = (territory: string, point: string, startDate: string | null = null) => ({
    attributes: { startDate },
    relationships: { territory: { data: { id: territory } }, subscriptionPricePoint: { data: { id: point } } },
  });

  it('resumes: skips countries that already carry the price, and only those', async () => {
    const { http, posts } = equalizeHttp({
      prices: [
        priceRow('TUR', 'pp-tur'),
        // An older price, replaced since: USA is set.
        priceRow('USA', 'pp-usa-old'), priceRow('USA', 'pp-usa', '2026-01-01'),
        // Right price today, but a change is scheduled after it: written again.
        priceRow('DEU', 'pp-deu'), priceRow('DEU', 'pp-deu-hi', '2099-01-01'),
      ],
    });
    const result: any = await run(subArgs, http);
    expect(posts.map((p) => p.body.data.relationships.subscriptionPricePoint.data.id)).toEqual(['pp-deu']);
    expect(result.changed).toMatchObject({ countries: 3, alreadyThere: 2, writes: 1 });

    const done = equalizeHttp({ prices: [priceRow('TUR', 'pp-tur'), priceRow('USA', 'pp-usa'), priceRow('DEU', 'pp-deu')] });
    const again: any = await run(subArgs, done.http);
    expect(done.posts).toEqual([]);
    expect(again.note).toMatch(/nothing was sent/);
  });

  it('stops before the client gives up and says to call again', async () => {
    let now = 1_000_000;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    try {
      const { http, posts } = equalizeHttp({ onPost: () => { now += 25_000; } });
      const result: any = await run(subArgs, http);
      expect(posts).toHaveLength(2);
      expect(result).toMatchObject({ ok: true, finished: false, written: ['TUR', 'USA'], remaining: 1 });
      expect(result.note).toMatch(/Call again with the same arguments/);
    } finally {
      clock.mockRestore();
    }
  });

  it('makes subscriptions declare what happens to existing subscribers', async () => {
    const { http } = equalizeHttp();
    await expect(
      run({ app: 'Ask Quran', product_type: 'subscription', product: 'weekly.1', territory: 'TUR', price: '3.99' }, http)
    ).rejects.toThrow(/preserve_current_price/);
    // Apps and IAPs have no subscribers, so they must not demand it.
    await expect(
      run({ app: 'Ask Quran', product_type: 'app', territory: 'TUR', price: '3.99' }, http)
    ).resolves.toBeTruthy();
  });

  it('dry-run resolves the derived table and sends nothing', async () => {
    const { http, posts } = equalizeHttp();
    const result: any = await run(
      {
        app: 'Ask Quran',
        product_type: 'subscription',
        product: 'weekly.1',
        territory: 'TUR',
        price: '3.99',
        preserve_current_price: true,
      },
      http,
      true
    );
    expect(result.dryRun).toBe(true);
    expect(result.risk).toBe('revenue');
    expect(result.derivedPrices).toEqual(['TUR: 3.99', 'USA: 0.99', 'DEU: 1.09']);
    expect(posts).toEqual([]);
  });

  it('refuses a price Apple does not offer, and names the nearest tiers', async () => {
    const { http } = equalizeHttp();
    await expect(
      run({ app: 'Ask Quran', product_type: 'app', territory: 'TUR', price: '5.55' }, http)
    ).rejects.toThrow(/nearest available: 3.99, 9.99/);
  });
});

/**
 * The bodies this macro builds never pass through the registry, so they never
 * meet `validateBody`. Apple's own schema is still the authority on their
 * shape, so check them against it here — this is the one thing a fake HTTP
 * client cannot tell us, and getting `included` wrong is a 400 in production.
 */
describe('equalize bodies match Apple’s schema', () => {
  const schemaFor = (opName: string) => {
    const op = OPERATIONS.find((o) => o.name === opName)!;
    return BODY_SCHEMAS[op.bodyRef!];
  };

  it.each([
    ['app', 'app_price_schedules.create', '/v1/appPriceSchedules'],
    ['in_app_purchase', 'in_app_purchase_price_schedules.create', '/v1/inAppPurchasePriceSchedules'],
  ])('%s schedule validates against %s', async (kind, opName, path) => {
    const { http, posts } = equalizeHttp();
    await executePricingTool(
      'pricing__equalize_price',
      {
        app: 'Ask Quran',
        product_type: kind,
        ...(kind === 'app' ? {} : { product: 'coins.100' }),
        territory: 'TUR',
        price: '3.99',
      },
      { http } as unknown as PricingContext
    );
    expect(posts[0].path).toBe(path);
    expect(validateBody(schemaFor(opName), posts[0].body)).toEqual([]);
  });

  it('subscription price validates against subscription_prices.create', async () => {
    const { http, posts } = equalizeHttp();
    await executePricingTool(
      'pricing__equalize_price',
      {
        app: 'Ask Quran',
        product_type: 'subscription',
        product: 'weekly.1',
        territory: 'TUR',
        price: '3.99',
        preserve_current_price: true,
      },
      { http } as unknown as PricingContext
    );
    for (const p of posts) {
      expect(validateBody(schemaFor('subscription_prices.create'), p.body)).toEqual([]);
    }
  });
});

/**
 * Setting one IAP price. Apple replaces the whole schedule on every write, so
 * the tests are mostly about what else survives it.
 */
type ManualRow = [string, string, string, string | null, string | null];
function iapScheduleHttp(opts: {
  base?: string; truncated?: boolean; noSchedule?: boolean;
  extra?: ManualRow[]; iaps?: Array<{ id: string; productId: string; name: string }>;
} = {}) {
  const manual: Array<[string, string, string, string | null, string | null]> = [
    // [territory, price point, price, startDate, endDate]
    ['USA', 'pp-usa-499', '4.99', null, null],
    ['TUR', 'pp-tur-12999', '129.99', '2024-01-01', null],
    ['DEU', 'pp-deu-549', '5.49', null, '2099-01-01'],
    ['DEU', 'pp-deu-599', '5.99', '2099-01-01', null],
    // Ended long ago: history, not a price anyone pays.
    ['FRA', 'pp-fra-old', '3.99', null, '2020-01-01'],
    ...(opts.extra ?? []),
  ];
  const currency: Record<string, string> = { USA: 'USD', TUR: 'TRY', DEU: 'EUR', FRA: 'EUR', GBR: 'GBP', ITA: 'EUR' };
  const page = (rows: typeof manual) => ({
    data: rows.map(([territory, point, , startDate, endDate], i) => ({
      id: `row-${territory}-${i}`,
      attributes: { startDate, endDate },
      relationships: { territory: { data: { id: territory } }, inAppPurchasePricePoint: { data: { id: point } } },
    })),
    included: [
      ...rows.map(([, point, price]) => ({ type: 'inAppPurchasePricePoints', id: point, attributes: { customerPrice: price, proceeds: '1.00' } })),
      ...rows.map(([territory]) => ({ type: 'territories', id: territory, attributes: { currency: currency[territory] } })),
    ],
    ...(opts.truncated ? { links: { next: 'https://api.appstoreconnect.apple.com/next-manual' } } : {}),
  });
  const posts: Array<{ path: string; body: any }> = [];
  const http = {
    get: vi.fn(async (path: string): Promise<any> => {
      if (path === '/v1/apps/1') return { data: { id: '1', attributes: { name: 'Example' } } };
      if (path === '/v2/inAppPurchases/iap-1') return { data: { id: 'iap-1', attributes: { productId: 'coins.100', name: '100 coins' } } };
      if (path === '/v2/inAppPurchases/iap-1/iapPriceSchedule') {
        if (opts.noSchedule) throw new AscApiError('Not found', 404);
        return { data: { id: 'sch-1', relationships: { baseTerritory: { data: { type: 'territories', id: opts.base ?? 'USA' } } } } };
      }
      if (path === '/v1/inAppPurchasePriceSchedules/sch-1/manualPrices') return page(manual);
      if (path === '/v1/inAppPurchasePriceSchedules/sch-1/automaticPrices') {
        return { data: [{ id: 'auto-gbr', attributes: { startDate: null, endDate: null }, relationships: {
          territory: { data: { id: 'GBR' } }, inAppPurchasePricePoint: { data: { id: 'pp-gbr-449' } } } }],
        included: [
          { type: 'inAppPurchasePricePoints', id: 'pp-gbr-449', attributes: { customerPrice: '4.49', proceeds: '3.00' } },
          { type: 'territories', id: 'GBR', attributes: { currency: 'GBP' } },
        ] };
      }
      return { data: [] };
    }),
    request: vi.fn(async () => page(manual)),
    collect: vi.fn(async (path: string, query?: any) => {
      if (path === '/v1/apps/1/inAppPurchasesV2') {
        const iaps = opts.iaps ?? [{ id: 'iap-1', productId: 'coins.100', name: '100 coins' }];
        return { items: iaps.map((i) => ({ id: i.id, attributes: { productId: i.productId, name: i.name } })), hasMore: false };
      }
      const points: Record<string, Array<[string, string]>> = {
        TUR: [['pp-tur-8999', '89.99'], ['pp-tur-9999', '99.99'], ['pp-tur-12999', '129.99']],
        DEU: [['pp-deu-499', '4.99'], ['pp-deu-549', '5.49']],
        USA: [['pp-usa-599', '5.99']],
        GBR: [['pp-gbr-499', '4.99']],
        ITA: [['pp-ita-349', '3.49']],
      };
      return {
        items: (points[query?.['filter[territory]']] ?? []).map(([id, customerPrice]) => ({ id, attributes: { customerPrice } })),
        hasMore: false,
      };
    }),
    post: vi.fn(async (path: string, body: any) => {
      posts.push({ path, body });
      return { data: { id: 'sch-2' } };
    }),
  };
  return { http, posts };
}

/** The new schedule as territory/point/start/end rows, in the order Apple gets them. */
function scheduleRows(body: any) {
  const byRef = new Map(body.included.map((i: any) => [i.id, i]));
  return body.data.relationships.manualPrices.data.map((ref: any) => {
    const price: any = byRef.get(ref.id);
    return [price.relationships.inAppPurchasePricePoint.data.id, price.attributes.startDate, price.attributes.endDate];
  });
}

describe('pricing__set_iap_price', () => {
  const run = (args: Record<string, unknown>, http: unknown, dryRun = false) =>
    executePricingTool('pricing__set_iap_price', args, { http, dryRun } as unknown as PricingContext);
  const schema = () => BODY_SCHEMAS[OPERATIONS.find((o) => o.name === 'in_app_purchase_price_schedules.create')!.bodyRef!];

  it('re-sends every other price unchanged and swaps only the named territory', async () => {
    const { http, posts } = iapScheduleHttp();
    const result: any = await run({ iap: 'iap-1', territory: 'tur', price: '99,99' }, http);

    expect(posts).toHaveLength(1);
    expect(posts[0].path).toBe('/v1/inAppPurchasePriceSchedules');
    const body = posts[0].body;
    expect(validateBody(schema(), body)).toEqual([]);
    expect(body.data.relationships.inAppPurchase.data.id).toBe('iap-1');
    expect(body.data.relationships.baseTerritory.data.id).toBe('USA');
    expect(scheduleRows(body)).toEqual([
      ['pp-deu-549', null, '2099-01-01'],
      ['pp-deu-599', '2099-01-01', null],
      // In effect since 2024: replaced, and the new price starts now.
      ['pp-tur-9999', null, null],
      ['pp-usa-499', null, null],
    ]);
    // Every placeholder in the relationship has its resource in `included`.
    expect(new Set(body.included.map((i: any) => i.id)).size).toBe(4);
    expect(result.ok).toBe(true);
    expect(result.diff).toContainEqual(expect.objectContaining({
      territory: 'TUR', oldPrice: '129.99', newPrice: '99.99', startDate: null, change: 'replaced',
    }));
    expect(result.diff.filter((d: any) => d.change === 'unchanged')).toHaveLength(3);
    expect(result.warning).toBeUndefined();
  });

  it('keeps a scheduled change in the same territory and stops the new price where it begins', async () => {
    const { http, posts } = iapScheduleHttp();
    await run({ iap: 'iap-1', territory: 'DEU', price: '4.99' }, http);
    expect(scheduleRows(posts[0].body).slice(0, 2)).toEqual([
      ['pp-deu-499', null, '2099-01-01'],
      ['pp-deu-599', '2099-01-01', null],
    ]);
  });

  it('closes the price in effect on a future start date instead of overlapping it', async () => {
    const { http, posts } = iapScheduleHttp();
    const result: any = await run({ iap: 'iap-1', territory: 'DEU', price: '4.99', start_date: '2098-06-01' }, http);
    expect(scheduleRows(posts[0].body).slice(0, 3)).toEqual([
      ['pp-deu-549', null, '2098-06-01'],
      ['pp-deu-499', '2098-06-01', '2099-01-01'],
      ['pp-deu-599', '2099-01-01', null],
    ]);
    expect(validateBody(schema(), posts[0].body)).toEqual([]);
    expect(result.diff).toContainEqual(expect.objectContaining({
      territory: 'DEU', oldPrice: '5.49', newPrice: '4.99', startDate: '2098-06-01', change: 'added',
    }));
  });

  it('pricing__get_iap_price drops a price on its end date, which Apple treats as the first day it is gone', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { http } = iapScheduleHttp({ extra: [['GBR', 'pp-gbr-499', '4.99', null, today]] });
    const result: any = await executePricingTool('pricing__get_iap_price', { iap: 'iap-1' }, { http } as unknown as PricingContext);
    expect(result.prices.filter((p: any) => p.territory === 'GBR' && p.source === 'manual')).toEqual([]);
  });

  it('ends a replaced promotion on its own end date, not at a later scheduled change', async () => {
    // 10–15 Oct promotion, then back to the standing price, then a rise on 1 Nov.
    const { http, posts } = iapScheduleHttp({ extra: [
      ['ITA', 'pp-ita-499', '4.99', null, '2098-10-10'],
      ['ITA', 'pp-ita-299', '2.99', '2098-10-10', '2098-10-15'],
      ['ITA', 'pp-ita-599', '5.99', '2098-11-01', null],
    ] });
    await run({ iap: 'iap-1', territory: 'ITA', price: '3.49', start_date: '2098-10-10' }, http);
    expect(scheduleRows(posts[0].body).filter(([p]: string[]) => p.startsWith('pp-ita'))).toEqual([
      ['pp-ita-499', null, '2098-10-10'],
      ['pp-ita-349', '2098-10-10', '2098-10-15'],
      ['pp-ita-599', '2098-11-01', null],
    ]);
  });

  it('refuses while a manual price changes today or tomorrow somewhere', async () => {
    // Apple switches at each country's midnight, so around a change some
    // countries have crossed it and some have not.
    const today = new Date().toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    for (const extra of [
      [['GBR', 'pp-gbr-499', '4.99', null, today]],
      [['GBR', 'pp-gbr-499', '4.99', tomorrow, null]],
    ] as ManualRow[][]) {
      const { http, posts } = iapScheduleHttp({ extra });
      await expect(run({ iap: 'iap-1', territory: 'TUR', price: '99.99' }, http)).rejects.toThrow(/today or tomorrow in GBR/);
      expect(posts).toEqual([]);
    }
  });

  it('never writes to an IAP that only partly matches the name given', async () => {
    const iaps = [
      { id: 'iap-1', productId: 'coins.100', name: 'Coins' },
      { id: 'iap-2', productId: 'coins.1000', name: 'Coins' },
    ];
    const { http, posts } = iapScheduleHttp({ iaps });
    await expect(run({ app: '1', iap: 'coins.10', territory: 'TUR', price: '99.99' }, http)).rejects.toThrow(/exactly "coins.10"/);
    await expect(run({ app: '1', iap: 'Coins', territory: 'TUR', price: '99.99' }, http)).rejects.toThrow(/names 2 in-app purchases/);
    expect(posts).toEqual([]);
  });

  it('resolves a product ID inside its app', async () => {
    const { http, posts } = iapScheduleHttp();
    const result: any = await run({ app: '1', iap: 'coins.100', territory: 'TUR', price: '89.99' }, http);
    expect(posts[0].body.data.relationships.inAppPurchase.data.id).toBe('iap-1');
    expect(result.changed).toMatchObject({ app: 'Example (1)', iap: 'coins.100 (iap-1)', price: '89.99 (TUR)' });
  });

  it('refuses a price Apple does not offer, names the nearest tiers and writes nothing', async () => {
    const { http, posts } = iapScheduleHttp();
    await expect(run({ iap: 'iap-1', territory: 'TUR', price: '95' }, http))
      .rejects.toThrow(/nearest available: 89.99, 99.99/);
    expect(posts).toEqual([]);
  });

  it('refuses when the current schedule could not be read completely', async () => {
    const { http, posts } = iapScheduleHttp({ truncated: true });
    await expect(run({ iap: 'iap-1', territory: 'TUR', price: '99.99' }, http))
      .rejects.toThrow(/could not be read completely[\s\S]*Nothing was changed/);
    expect(posts).toEqual([]);
    expect(http.collect).not.toHaveBeenCalled();
  });

  it('dry-run shows the before/after diff and the body, and never POSTs', async () => {
    const { http } = iapScheduleHttp();
    const result: any = await run({ iap: 'iap-1', territory: 'TUR', price: '99.99' }, http, true);
    expect(http.post).not.toHaveBeenCalled();
    expect(result).toMatchObject({ dryRun: true, risk: 'revenue', wouldSend: { method: 'POST', path: '/v1/inAppPurchasePriceSchedules' } });
    expect(result.diff.map((d: any) => [d.territory, d.oldPrice, d.newPrice, d.startDate])).toEqual([
      ['DEU', '5.49', '5.49', null],
      ['DEU', '5.99', '5.99', '2099-01-01'],
      ['TUR', '129.99', '99.99', null],
      ['USA', '4.99', '4.99', null],
    ]);
    expect(validateBody(schema(), result.wouldSend.body)).toEqual([]);
  });

  it('warns that pricing the base territory moves the automatic prices', async () => {
    const { http } = iapScheduleHttp();
    const result: any = await run({ iap: 'iap-1', territory: 'USA', price: '5.99' }, http, true);
    expect(result.warning).toMatch(/USA is this in-app purchase's base territory[\s\S]*1 country automatic/);
    expect(result.resolved.baseTerritory).toBe('USA');
  });

  it('starts a schedule from scratch when there is none, with this territory as its base', async () => {
    const { http, posts } = iapScheduleHttp({ noSchedule: true });
    const result: any = await run({ iap: 'iap-1', territory: 'TUR', price: '99.99' }, http);
    expect(posts[0].body.data.relationships.baseTerritory.data.id).toBe('TUR');
    expect(scheduleRows(posts[0].body)).toEqual([['pp-tur-9999', null, null]]);
    expect(result.warning).toMatch(/becomes its base territory/);
    await expect(run({ iap: 'iap-1', territory: 'TUR', price: '99.99', start_date: '2099-01-01' }, http))
      .rejects.toThrow(/first price has to start now/);
  });

  it('rejects a past start date and a two-letter territory before reading anything', async () => {
    const { http } = iapScheduleHttp();
    await expect(run({ iap: 'iap-1', territory: 'TUR', price: '99.99', start_date: '2020-01-01' }, http))
      .rejects.toThrow(/in the past/);
    await expect(run({ iap: 'iap-1', territory: 'TR', price: '99.99' }, http)).rejects.toThrow(/three-letter/);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('is a REVENUE-level write that the confirmation preview explains', () => {
    const tool = PRICING_TOOLS.find((t) => t.name === 'pricing__set_iap_price')!;
    expect(tool.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: true });
    expect(tool.description).toMatch(/REVENUE-level write\.$/);
    const preview = buildPricingPreview({ iap: 'coins.100', territory: 'tur', price: '99,99' }, 'pricing__set_iap_price');
    expect(preview).toMatch(/in-app purchase price — a REVENUE-level write/);
    expect(preview).toMatch(/99\.99 \(TUR\)/);
    expect(preview).toMatch(/whole schedule is replaced/);
    expect(preview).toMatch(/base territory/);
  });
});

/**
 * Offers. Apple takes the offer and every country's price in one request and
 * will not let either be changed afterwards, so the tests are mostly about what
 * is refused before anything is sent.
 */
function offerHttp(opts: {
  sold?: string[];
  /** Sold through plan availabilities (API 4.5): one list per plan. */
  plans?: string[][];
  equalized?: string[];
  equalizationsHaveMore?: boolean;
  /** Introductory offers already on the subscription. */
  intro?: Array<{ id: string; territory: string; point: string | null; attributes: Record<string, unknown> }>;
  failAt?: string;
} = {}) {
  const sold = opts.sold ?? ['TUR', 'USA', 'DEU'];
  const currency: Record<string, string> = { TUR: 'TRY', USA: 'USD', DEU: 'EUR', FRA: 'EUR' };
  const prices: Record<string, string> = { TUR: '29.99', USA: '2.99', DEU: '2.99', FRA: '2.99' };
  const posts: Array<{ path: string; body: any }> = [];
  const deletes: string[] = [];
  const http = {
    get: vi.fn(async (path: string) => {
      if (path === '/v1/apps') return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
      if (path.includes('subscriptionGroups')) {
        return {
          data: [{ id: 'g1', attributes: {} }],
          included: [{ id: 's1', type: 'subscriptions', attributes: { name: 'Yearly', productId: 'yearly.1' } }],
        };
      }
      if (path === '/v1/subscriptions/s1/planAvailabilities') {
        return { data: (opts.plans ?? []).map((_, i) => ({ type: 'subscriptionPlanAvailabilities', id: `plan-${i}` })) };
      }
      const plan = /^\/v1\/subscriptionPlanAvailabilities\/plan-(\d+)\/availableTerritories$/.exec(path);
      if (plan) return { data: opts.plans![Number(plan[1])].map((id) => ({ type: 'territories', id, attributes: { currency: currency[id] } })) };
      if (path === '/v1/subscriptions/s1/subscriptionAvailability') {
        if (opts.plans) throw new Error('the deprecated availability was read');
        return { data: { id: 'av-1' } };
      }
      if (path === '/v1/subscriptionAvailabilities/av-1/availableTerritories') {
        return { data: sold.map((id) => ({ type: 'territories', id, attributes: { currency: currency[id] } })) };
      }
      if (path.includes('/equalizations')) {
        // Apple's list covers every country, including ones this subscription is not sold in.
        return {
          data: (opts.equalized ?? ['USA', 'DEU', 'FRA']).map((t) => eqPoint(t, `pp-${t.toLowerCase()}`, prices[t])),
          ...(opts.equalizationsHaveMore ? { links: { next: 'https://api.appstoreconnect.apple.com/next' } } : {}),
        };
      }
      if (path === '/v1/subscriptions/s1/pricePoints') {
        return { data: [{ id: 'pp-tur', attributes: { customerPrice: '29.99' } }, { id: 'pp-tur-hi', attributes: { customerPrice: '39.99' } }] };
      }
      if (path === '/v1/subscriptions/s1/introductoryOffers') {
        return {
          data: (opts.intro ?? []).map((o) => ({
            type: 'subscriptionIntroductoryOffers',
            id: o.id,
            attributes: o.attributes,
            relationships: {
              territory: { data: { type: 'territories', id: o.territory } },
              subscriptionPricePoint: { data: o.point ? { type: 'subscriptionPricePoints', id: o.point } : null },
            },
          })),
        };
      }
      return { data: [] };
    }),
    post: vi.fn(async (path: string, body: any) => {
      if (opts.failAt && body?.data?.relationships?.territory?.data?.id === opts.failAt) throw new Error('Apple said no');
      posts.push({ path, body });
      return { data: { id: 'offer-1' } };
    }),
    delete: vi.fn(async (path: string) => {
      if (opts.failAt && path.endsWith(opts.failAt)) throw new Error('Apple said no');
      deletes.push(path);
      return undefined;
    }),
    collect: vi.fn(async function (path: string, query?: any) {
      const res: any = await http.get(path, query);
      return { items: res.data ?? [], pagesFetched: 1, hasMore: Boolean(res.links?.next) };
    }),
  };
  return { http, posts, deletes };
}

describe('pricing__make_offer', () => {
  const run = (args: Record<string, unknown>, http: unknown, dryRun = false) =>
    executePricingTool('pricing__make_offer', args, { http, dryRun } as unknown as PricingContext);
  const schemaFor = (opName: string) => BODY_SCHEMAS[OPERATIONS.find((o) => o.name === opName)!.bodyRef!];
  const winBack = {
    app: 'Ask Quran',
    subscription: 'yearly.1',
    offer_type: 'win_back',
    name: 'Winback 1y',
    offer_id: 'winback_1y',
    offer_mode: 'PAY_UP_FRONT',
    duration: 'ONE_YEAR',
    periods: 1,
    territory: 'TUR',
    price: '29.99',
    eligibility_paid_months: 1,
    eligibility_last_subscribed_min_months: 1,
    eligibility_last_subscribed_max_months: 24,
    start_date: '2026-11-01',
  };
  const promoFree = {
    app: 'Ask Quran',
    subscription: 'yearly.1',
    offer_type: 'promotional',
    name: 'Retention week',
    offer_id: 'retention_1w',
    offer_mode: 'FREE_TRIAL',
    duration: 'ONE_WEEK',
    periods: 1,
  };

  it('makes a win-back offer in ONE request, priced in every country the subscription is sold in', async () => {
    const { http, posts } = offerHttp();
    const result: any = await run(winBack, http);

    expect(posts).toHaveLength(1);
    expect(posts[0].path).toBe('/v1/winBackOffers');
    const { data, included } = posts[0].body;
    expect(data.attributes.customerEligibilityTimeSinceLastSubscribedInMonths).toEqual({ minimum: 1, maximum: 24 });
    expect(data.attributes.priority).toBe('NORMAL');
    // FRA came back from the equalizations but the subscription is not sold there.
    expect(included.map((p: any) => p.relationships.territory.data.id)).toEqual(['DEU', 'TUR', 'USA']);
    expect(included.map((p: any) => p.relationships.subscriptionPricePoint.data.id)).toEqual(['pp-deu', 'pp-tur', 'pp-usa']);
    expect(data.relationships.prices.data.map((r: any) => r.id)).toEqual(included.map((p: any) => p.id));
    expect(validateBody(schemaFor('win_back_offers.create'), posts[0].body)).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.created.id).toBe('offer-1');
  });

  it('prices in every country of every plan availability, without the deprecated one', async () => {
    const { http, posts } = offerHttp({ plans: [['TUR', 'USA'], ['DEU', 'USA']] });
    const result: any = await run(winBack, http);
    expect(result.ok).toBe(true);
    expect(posts[0].body.included.map((p: any) => p.relationships.territory.data.id)).toEqual(['DEU', 'TUR', 'USA']);
  });

  it('makes a free promotional offer with a country on every row and no price point', async () => {
    const { http, posts } = offerHttp();
    await run(promoFree, http);

    expect(posts[0].path).toBe('/v1/subscriptionPromotionalOffers');
    expect(posts[0].body.data.attributes).toMatchObject({ offerCode: 'retention_1w', numberOfPeriods: 1, offerMode: 'FREE_TRIAL' });
    expect(posts[0].body.included).toHaveLength(3);
    expect(posts[0].body.included.every((p: any) => !p.relationships.subscriptionPricePoint)).toBe(true);
    expect(validateBody(schemaFor('subscription_promotional_offers.create'), posts[0].body)).toEqual([]);
    // Free needs no price lookup at all.
    expect(http.get.mock.calls.some(([path]) => String(path).includes('equalizations'))).toBe(false);
  });

  it('refuses without sending when a country the subscription is sold in has no equalized price', async () => {
    const { http, posts } = offerHttp({ equalized: ['USA'] });
    await expect(run(winBack, http)).rejects.toThrow(/no equalized price for 1 of the 3 countries.*\(DEU\)/);
    expect(posts).toEqual([]);
  });

  it('refuses without sending when the equalizations do not fit in the pages read', async () => {
    const { http, posts } = offerHttp({ equalizationsHaveMore: true });
    await expect(run(winBack, http)).rejects.toThrow(/nothing was sent/);
    expect(posts).toEqual([]);
  });

  it('dry-run returns the full table with currencies and sends nothing', async () => {
    const { http, posts } = offerHttp();
    const result: any = await run(winBack, http, true);
    expect(result.dryRun).toBe(true);
    expect(result.risk).toBe('revenue');
    expect(result.prices).toEqual(['DEU: 2.99 EUR', 'TUR: 29.99 TRY', 'USA: 2.99 USD']);
    expect(result.resolved.countries).toBe(3);
    expect(result.wouldSend.includedCount).toBe(3);
    expect(posts).toEqual([]);
  });

  it('refuses inputs that cannot become a valid offer before reading anything', async () => {
    const { http } = offerHttp();
    await expect(run({ ...promoFree, territory: 'TUR', price: '29.99' }, http)).rejects.toThrow(/FREE_TRIAL offer has no price/);
    await expect(run({ ...winBack, territory: 'TR' }, http)).rejects.toThrow(/alpha-3/);
    await expect(run({ ...winBack, eligibility_paid_months: undefined }, http)).rejects.toThrow(/eligibility_paid_months/);
    await expect(run({ ...winBack, start_date: undefined }, http)).rejects.toThrow(/start_date/);
    await expect(run({ ...winBack, offer_type: 'trial' }, http)).rejects.toThrow(/win_back, promotional, introductory/);
    await expect(run({ ...winBack, periods: 0 }, http)).rejects.toThrow(/periods/);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('refuses an anchor in a country the subscription is not sold in', async () => {
    const { http, posts } = offerHttp({ sold: ['USA', 'DEU'] });
    await expect(run(winBack, http)).rejects.toThrow(/not sold in TUR/);
    expect(posts).toEqual([]);
  });

  it('refuses a price Apple does not offer, and names the nearest tiers', async () => {
    const { http } = offerHttp();
    await expect(run({ ...winBack, price: '31' }, http)).rejects.toThrow(/nearest available: 29.99, 39.99/);
  });

  it('previews the offer as permanent and derived, not copied', () => {
    const preview = buildPricingPreview(winBack, 'pricing__make_offer');
    expect(preview).toMatch(/REVENUE-level write/);
    expect(preview).toMatch(/29\.99 in TUR/);
    expect(preview).toMatch(/cannot|does not allow/);
    expect(buildPricingPreview(promoFree, 'pricing__make_offer')).toMatch(/free in every country/);
  });

  const retention = {
    app: 'Ask Quran',
    subscription: 'yearly.1',
    offer_type: 'retention',
    name: 'Stay 1y',
    offer_id: 'stay_1y',
    offer_mode: 'PAY_UP_FRONT',
    duration: 'ONE_YEAR',
    periods: 1,
    territory: 'TUR',
    price: '29.99',
    eligibility_paid_months: 3,
    eligibility_wait_months: 6,
  };

  it('makes a retention offer in ONE request, priced in every country, with its own eligibility only', async () => {
    const { http, posts } = offerHttp();
    const result: any = await run(retention, http);

    expect(posts).toHaveLength(1);
    expect(posts[0].path).toBe('/v1/retentionOffers');
    expect(posts[0].body.data.attributes).toEqual({
      referenceName: 'Stay 1y', offerId: 'stay_1y', duration: 'ONE_YEAR', offerMode: 'PAY_UP_FRONT', periodCount: 1,
      customerEligibilityPaidSubscriptionDurationInMonths: 3, customerEligibilityWaitBetweenOffersInMonths: 6,
    });
    expect(posts[0].body.included.map((p: any) => p.type)).toEqual(['retentionOfferPrices', 'retentionOfferPrices', 'retentionOfferPrices']);
    expect(validateBody(schemaFor('retention_offers.create'), posts[0].body)).toEqual([]);
    expect(result.note).toMatch(/only once a retention message carries it/);
  });

  it('refuses a retention offer without paid-months eligibility before reading anything', async () => {
    const { http } = offerHttp();
    await expect(run({ ...retention, eligibility_paid_months: undefined }, http)).rejects.toThrow(/eligibility_paid_months.*retention/);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('previews a retention offer as shown only through a message', () => {
    expect(buildPricingPreview(retention, 'pricing__make_offer')).toMatch(/only once a retention message carries it/);
  });
});

/**
 * Introductory offers: Apple takes one country per request, so the tests are
 * about what is checked before the first write, where it stops, and that the
 * same call resumes instead of duplicating.
 */
describe('pricing__make_offer — introductory', () => {
  const run = (args: Record<string, unknown>, http: unknown, dryRun = false) =>
    executePricingTool('pricing__make_offer', args, { http, dryRun } as unknown as PricingContext);
  const schemaFor = (opName: string) => BODY_SCHEMAS[OPERATIONS.find((o) => o.name === opName)!.bodyRef!];
  const intro = {
    app: 'Ask Quran',
    subscription: 'yearly.1',
    offer_type: 'introductory',
    offer_mode: 'PAY_UP_FRONT',
    duration: 'ONE_MONTH',
    periods: 1,
    territory: 'TUR',
    price: '29.99',
  };
  const same = (territory: string, point: string) => ({
    id: `io-${territory}`,
    territory,
    point,
    attributes: { duration: 'ONE_MONTH', offerMode: 'PAY_UP_FRONT', numberOfPeriods: 1, startDate: null, endDate: null },
  });

  it('writes one offer per country the subscription is sold in, each with its own price point', async () => {
    const { http, posts } = offerHttp();
    const result: any = await run(intro, http);
    expect(posts.map((p) => p.path)).toEqual(Array(3).fill('/v1/subscriptionIntroductoryOffers'));
    expect(posts.map((p) => p.body.data.relationships.territory.data.id)).toEqual(['DEU', 'TUR', 'USA']);
    expect(posts.map((p) => p.body.data.relationships.subscriptionPricePoint.data.id)).toEqual(['pp-deu', 'pp-tur', 'pp-usa']);
    for (const p of posts) expect(validateBody(schemaFor('subscription_introductory_offers.create'), p.body)).toEqual([]);
    expect(result).toMatchObject({ ok: true, created: 3, alreadyThere: 0 });
    expect(result.note).toMatch(/only the end date/);
  });

  it('needs no name or offer id, and a free trial carries no price point', async () => {
    const { http, posts } = offerHttp();
    await run({ ...intro, offer_mode: 'FREE_TRIAL', duration: 'ONE_WEEK', territory: undefined, price: undefined }, http);
    expect(posts).toHaveLength(3);
    expect(posts.every((p) => !p.body.data.relationships.subscriptionPricePoint)).toBe(true);
  });

  it('resumes: a country that already has the identical offer is skipped, not duplicated', async () => {
    const { http, posts } = offerHttp({ intro: [same('DEU', 'pp-deu')] });
    const result: any = await run(intro, http);
    expect(posts.map((p) => p.body.data.relationships.territory.data.id)).toEqual(['TUR', 'USA']);
    expect(result).toMatchObject({ ok: true, created: 2, alreadyThere: 1 });
  });

  it('treats Apple\'s "start now" date stamp as the same offer when no start date was asked for', async () => {
    // Apple answers a create without startDate by stamping the day it was made.
    const stamped = { ...same('DEU', 'pp-deu'), attributes: { ...same('DEU', 'x').attributes, startDate: '2020-01-01' } };
    const { http, posts, deletes } = offerHttp({ intro: [stamped] });
    const result: any = await run(intro, http);
    expect(result).toMatchObject({ ok: true, created: 2, alreadyThere: 1 });
    expect(posts).toHaveLength(2);
    await run({ ...intro, undo: true }, http);
    expect(deletes).toEqual(['/v1/subscriptionIntroductoryOffers/io-DEU']);
  });

  it('refuses without writing when a different offer already runs in a country', async () => {
    const other = { ...same('USA', 'pp-usa-other') };
    const { http, posts } = offerHttp({ intro: [other] });
    await expect(run(intro, http)).rejects.toThrow(/1 of the 3 countries already have a different introductory offer.*\(USA\)/);
    expect(posts).toEqual([]);
  });

  it('ignores an offer that ended before the new one starts', async () => {
    const ended = { ...same('USA', 'pp-usa-other'), attributes: { ...same('USA', 'x').attributes, endDate: '2020-01-01' } };
    const { http, posts } = offerHttp({ intro: [ended] });
    await run(intro, http);
    expect(posts).toHaveLength(3);
  });

  it('stops at the first failure and names what landed and what did not', async () => {
    const { http, posts } = offerHttp({ failAt: 'TUR' });
    const result: any = await run(intro, http);
    expect(result).toMatchObject({ ok: false, partial: true, created: ['DEU'], failedAt: 'TUR', remaining: 2 });
    expect(result.note).toMatch(/same call again/);
    expect(posts).toHaveLength(1);
  });

  it('dry-run shows every country, marks the ones already there, and sends nothing', async () => {
    const { http, posts } = offerHttp({ intro: [same('DEU', 'pp-deu')] });
    const result: any = await run(intro, http, true);
    expect(result.prices).toEqual(['DEU: 2.99 EUR (already there)', 'TUR: 29.99 TRY', 'USA: 2.99 USD']);
    expect(result.resolved).toMatchObject({ countries: 3, alreadyThere: 1, writes: 2 });
    expect(result.wouldSend.body.data.relationships.territory.data.id).toBe('TUR');
    expect(posts).toEqual([]);
  });

  it('undo deletes exactly the identical offers and nothing else', async () => {
    const other = { ...same('USA', 'pp-usa-other'), id: 'io-other' };
    const { http, posts, deletes } = offerHttp({ intro: [same('DEU', 'pp-deu'), same('TUR', 'pp-tur'), other] });
    const result: any = await run({ ...intro, undo: true }, http);
    expect(deletes).toEqual(['/v1/subscriptionIntroductoryOffers/io-DEU', '/v1/subscriptionIntroductoryOffers/io-TUR']);
    expect(result).toMatchObject({ ok: true, deleted: 2 });
    expect(posts).toEqual([]);
  });

  it('undo under dry-run lists what it would delete', async () => {
    const { http, deletes } = offerHttp({ intro: [same('TUR', 'pp-tur')] });
    const result: any = await run({ ...intro, undo: true }, http, true);
    expect(result.wouldDelete).toEqual(['TUR: 29.99 TRY']);
    expect(deletes).toEqual([]);
  });

  it('keeps undo to introductory offers', async () => {
    const { http } = offerHttp();
    await expect(run({ ...intro, offer_type: 'promotional', name: 'x', offer_id: 'y', undo: true }, http)).rejects.toThrow(/only for introductory/);
  });

  it('previews the per-country write and the undo as such', () => {
    expect(buildPricingPreview(intro, 'pricing__make_offer')).toMatch(/one by one[\s\S]*same call again[\s\S]*only the end date/);
    expect(buildPricingPreview({ ...intro, undo: true }, 'pricing__make_offer')).toMatch(/DELETE an introductory offer/);
  });
});

describe('price-point early exit and sparse fields', () => {
  function paginatedPricePointHttp() {
    const pages = [
      [{ id: 'pp-199', attributes: { customerPrice: '1.99' } }, { id: 'pp-499', attributes: { customerPrice: '4.99' } }, { id: 'pp-999', attributes: { customerPrice: '9.99' } }],
      [{ id: 'pp-1499', attributes: { customerPrice: '14.99' } }, { id: 'pp-1999', attributes: { customerPrice: '19.99' } }],
      [{ id: 'pp-2499', attributes: { customerPrice: '24.99' } }, { id: 'pp-2999', attributes: { customerPrice: '29.99' } }],
      [{ id: 'pp-3999', attributes: { customerPrice: '39.99' } }, { id: 'pp-4999', attributes: { customerPrice: '49.99' } }],
      [{ id: 'pp-7999', attributes: { customerPrice: '79.99' } }, { id: 'pp-9999', attributes: { customerPrice: '99.99' } }],
    ];
    const pricePointQueries: Array<{ path: string; query?: Record<string, unknown> }> = [];
    let pricePointRequests = 0;

    const http: any = {
      get: vi.fn(async (path: string, query?: Record<string, unknown>) => {
        if (path === '/v1/apps/1') return { data: { id: '1', attributes: { name: 'TestApp' } } };
        if (path === '/v1/apps') return { data: [{ id: '1', attributes: { name: 'TestApp' } }] };
        if (path.includes('subscriptionGroups')) {
          return {
            data: [{ id: 'g1', attributes: {} }],
            included: [{ type: 'subscriptions', id: 's1', attributes: { name: 'Weekly', productId: 'weekly.1' } }],
          };
        }
        if (path.includes('inAppPurchasesV2')) {
          return { data: [{ id: 'iap-1', attributes: { name: 'Coins', productId: 'coins.100' } }] };
        }
        if (path.includes('/equalizations')) {
          return { data: [eqPoint('USA', 'pp-499', '4.99'), eqPoint('DEU', 'pp-deu', '4.99')] };
        }
        if (path === '/v1/subscriptions/s1/prices') {
          return { data: [] };
        }
        if (path.includes('pricePoints') || path.includes('appPricePoints')) {
          pricePointRequests++;
          pricePointQueries.push({ path, query });
          return {
            data: pages[0],
            links: { next: 'https://api.appstoreconnect.apple.com/pricePoints?page=2' },
          };
        }
        return { data: [] };
      }),
      request: vi.fn(async (_method: string, url: string) => {
        const match = /page=(\d+)/.exec(url);
        if (match) {
          pricePointRequests++;
          const idx = Number(match[1]) - 1;
          return {
            data: pages[idx] ?? [],
            links: idx < pages.length - 1
              ? { next: `https://api.appstoreconnect.apple.com/pricePoints?page=${idx + 2}` }
              : {},
          };
        }
        return { data: [] };
      }),
      post: vi.fn(async () => ({ data: { id: 'created' } })),
      collect: vi.fn(function (this: any, path: string, query?: any, maxPages?: number, enough?: any) {
        return AscHttpClient.prototype.collect.call(this, path, query, maxPages, enough);
      }),
    };
    return { http, pricePointQueries, getPricePointRequests: () => pricePointRequests };
  }

  it('stops after page 1 on an exact price-point hit in both resolvePricePoint and findPricePoint', async () => {
    const subMock = paginatedPricePointHttp();
    const subRes: any = await executePricingTool(
      'pricing__set_subscription_price',
      { app: '1', subscription: 'weekly.1', territory: 'USA', price: '4.99', preserve_current_price: false },
      { http: subMock.http } as unknown as PricingContext
    );
    expect(subRes.ok).toBe(true);
    expect(subMock.getPricePointRequests()).toBe(1);
    const subCollectResult = await subMock.http.collect.mock.results[0].value;
    expect(subCollectResult.pagesFetched).toBe(1);

    const appMock = paginatedPricePointHttp();
    const appRes: any = await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'app', territory: 'USA', price: '4.99' },
      { http: appMock.http } as unknown as PricingContext
    );
    expect(appRes.ok).toBe(true);
    expect(appMock.getPricePointRequests()).toBe(1);
    const appCollectResult = await appMock.http.collect.mock.results[0].value;
    expect(appCollectResult.pagesFetched).toBe(1);
  });

  it('fetches all 5 pages when the requested price is absent and reports exact nearest tiers', async () => {
    const subMock = paginatedPricePointHttp();
    await expect(
      executePricingTool(
        'pricing__set_subscription_price',
        { app: '1', subscription: 'weekly.1', territory: 'USA', price: '44.99', preserve_current_price: false },
        { http: subMock.http } as unknown as PricingContext
      )
    ).rejects.toThrow(/nearest available: 39\.99, 49\.99/);
    expect(subMock.getPricePointRequests()).toBe(5);
    expect((await subMock.http.collect.mock.results[0].value).pagesFetched).toBe(5);

    const appMock = paginatedPricePointHttp();
    await expect(
      executePricingTool(
        'pricing__equalize_price',
        { app: '1', product_type: 'app', territory: 'USA', price: '44.99' },
        { http: appMock.http } as unknown as PricingContext
      )
    ).rejects.toThrow(/nearest available: 39\.99, 49\.99/);
    expect(appMock.getPricePointRequests()).toBe(5);
    expect((await appMock.http.collect.mock.results[0].value).pagesFetched).toBe(5);
  });

  it('sends fields[appPricePoints]=customerPrice only for /appPricePoints requests', async () => {
    const appMock = paginatedPricePointHttp();
    await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'app', territory: 'USA', price: '4.99' },
      { http: appMock.http } as unknown as PricingContext
    );
    expect(appMock.pricePointQueries).toHaveLength(1);
    expect(appMock.pricePointQueries[0].path).toBe('/v1/apps/1/appPricePoints');
    expect(appMock.pricePointQueries[0].query).toMatchObject({
      'filter[territory]': 'USA',
      'fields[appPricePoints]': 'customerPrice',
      limit: 200,
    });

    const iapMock = paginatedPricePointHttp();
    await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'in_app_purchase', product: 'coins.100', territory: 'USA', price: '4.99' },
      { http: iapMock.http } as unknown as PricingContext
    );
    expect(iapMock.pricePointQueries).toHaveLength(1);
    expect(iapMock.pricePointQueries[0].path).toBe('/v2/inAppPurchases/iap-1/pricePoints');
    expect(Object.keys(iapMock.pricePointQueries[0].query ?? {}).some((k) => k.startsWith('fields['))).toBe(false);

    const subMock = paginatedPricePointHttp();
    await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'subscription', product: 'weekly.1', territory: 'USA', price: '4.99', preserve_current_price: false },
      { http: subMock.http } as unknown as PricingContext
    );
    expect(subMock.pricePointQueries).toHaveLength(1);
    expect(subMock.pricePointQueries[0].path).toBe('/v1/subscriptions/s1/pricePoints');
    expect(Object.keys(subMock.pricePointQueries[0].query ?? {}).some((k) => k.startsWith('fields['))).toBe(false);
  });
});

describe('resolveIap server-side filters and fallback', () => {
  function filteredIapHttp(iaps: Array<{ id: string; productId: string; name: string }>) {
    const iapQueries: Array<Record<string, unknown>> = [];
    const posts: Array<{ path: string; body: any }> = [];
    const http: any = {
      get: vi.fn(async (path: string, query?: Record<string, unknown>) => {
        if (path === '/v1/apps/1') return { data: { id: '1', attributes: { name: 'Example' } } };
        if (path === '/v1/apps/1/inAppPurchasesV2') {
          iapQueries.push({ ...(query ?? {}) });
          let matched = iaps;
          if (query?.['filter[productId]']) {
            matched = iaps.filter((i) => i.productId === query['filter[productId]']);
          } else if (query?.['filter[name]']) {
            matched = iaps.filter((i) => i.name === query['filter[name]']);
          }
          return {
            data: matched.map((i) => ({ id: i.id, attributes: { productId: i.productId, name: i.name } })),
          };
        }
        if (path.endsWith('/pricePoints')) {
          return { data: [{ id: 'pp-usa', attributes: { customerPrice: '4.99' } }] };
        }
        return { data: [] };
      }),
      request: vi.fn(async () => ({ data: [] })),
      post: vi.fn(async (path: string, body: any) => {
        posts.push({ path, body });
        return { data: { id: 'sch-1' } };
      }),
      collect: vi.fn(function (this: any, path: string, query?: any, maxPages?: number, enough?: any) {
        return AscHttpClient.prototype.collect.call(this, path, query, maxPages, enough);
      }),
    };
    return { http, iapQueries, posts };
  }

  it('resolves an exact productId hit in one filter[productId] request', async () => {
    const { http, iapQueries, posts } = filteredIapHttp([
      { id: 'iap-1', productId: 'coins.100', name: '100 Coins' },
      { id: 'iap-2', productId: 'coins.500', name: '500 Coins' },
    ]);
    await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'in_app_purchase', product: 'coins.100', territory: 'USA', price: '4.99' },
      { http } as unknown as PricingContext
    );
    expect(iapQueries).toEqual([{ 'filter[productId]': 'coins.100', limit: 200 }]);
    expect(posts[0].body.data.relationships.inAppPurchase.data.id).toBe('iap-1');
  });

  it('resolves an exact name hit via filter[name] without running the unfiltered scan', async () => {
    const { http, iapQueries, posts } = filteredIapHttp([
      { id: 'iap-1', productId: 'coins.100', name: '100 Coins' },
      { id: 'iap-2', productId: 'coins.500', name: '500 Coins' },
    ]);
    await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'in_app_purchase', product: '500 Coins', territory: 'USA', price: '4.99' },
      { http } as unknown as PricingContext
    );
    expect(iapQueries).toEqual([
      { 'filter[productId]': '500 Coins', limit: 200 },
      { 'filter[name]': '500 Coins', limit: 200 },
    ]);
    expect(posts[0].body.data.relationships.inAppPurchase.data.id).toBe('iap-2');
  });

  it('rejects duplicate reference names under exactOnly = true without writing', async () => {
    const { http, iapQueries, posts } = filteredIapHttp([
      { id: 'iap-1', productId: 'coins.100', name: 'Coins' },
      { id: 'iap-2', productId: 'coins.1000', name: 'Coins' },
    ]);
    await expect(
      executePricingTool(
        'pricing__set_iap_price',
        { app: '1', iap: 'Coins', territory: 'USA', price: '4.99' },
        { http } as unknown as PricingContext
      )
    ).rejects.toThrow(/names 2 in-app purchases \(coins\.100, coins\.1000\)/);
    expect(iapQueries).toEqual([
      { 'filter[productId]': 'Coins', limit: 200 },
      { 'filter[name]': 'Coins', limit: 200 },
    ]);
    expect(posts).toEqual([]);
  });

  it('falls back to the unfiltered scan for case-insensitive and substring queries', async () => {
    const iaps = [
      { id: 'iap-1', productId: 'coins.100', name: 'Starter Pack' },
      { id: 'iap-2', productId: 'gems.500', name: 'Gem Bundle' },
    ];

    const caseMock = filteredIapHttp(iaps);
    await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'in_app_purchase', product: 'COINS.100', territory: 'USA', price: '4.99' },
      { http: caseMock.http } as unknown as PricingContext
    );
    expect(caseMock.iapQueries).toEqual([
      { 'filter[productId]': 'COINS.100', limit: 200 },
      { 'filter[name]': 'COINS.100', limit: 200 },
      { limit: 200 },
    ]);
    expect(caseMock.posts[0].body.data.relationships.inAppPurchase.data.id).toBe('iap-1');

    const subMock = filteredIapHttp(iaps);
    await executePricingTool(
      'pricing__equalize_price',
      { app: '1', product_type: 'in_app_purchase', product: 'Bundle', territory: 'USA', price: '4.99' },
      { http: subMock.http } as unknown as PricingContext
    );
    expect(subMock.iapQueries).toEqual([
      { 'filter[productId]': 'Bundle', limit: 200 },
      { 'filter[name]': 'Bundle', limit: 200 },
      { limit: 200 },
    ]);
    expect(subMock.posts[0].body.data.relationships.inAppPurchase.data.id).toBe('iap-2');
  });
});

describe('no discarded include on pricing http.collect() calls', () => {
  it('omits include from subscriptionPricesInPlace and equalizePrice equalizations', async () => {
    const { http } = equalizeHttp();
    await executePricingTool(
      'pricing__equalize_price',
      {
        app: 'Ask Quran',
        product_type: 'subscription',
        product: 'weekly.1',
        territory: 'TUR',
        price: '3.99',
        preserve_current_price: true,
      },
      { http } as unknown as PricingContext
    );

    const equalizationsCall = http.collect.mock.calls.find(([p]: [string]) => p.includes('/equalizations'));
    expect(equalizationsCall).toBeDefined();
    expect(equalizationsCall?.[1]).not.toHaveProperty('include');

    const pricesCall = http.collect.mock.calls.find(([p]: [string]) => p === '/v1/subscriptions/s1/prices');
    expect(pricesCall).toBeDefined();
    expect(pricesCall?.[1]).not.toHaveProperty('include');
  });

  it('omits include from createOffer equalizations and introductoryOffers', async () => {
    const { http } = offerHttp();
    await executePricingTool(
      'pricing__make_offer',
      {
        app: 'Ask Quran',
        subscription: 'yearly.1',
        offer_type: 'introductory',
        offer_mode: 'PAY_UP_FRONT',
        duration: 'ONE_YEAR',
        periods: 1,
        territory: 'TUR',
        price: '29.99',
      },
      { http } as unknown as PricingContext
    );

    const equalizationsCall = http.collect.mock.calls.find(([p]: [string]) => p.includes('/equalizations'));
    expect(equalizationsCall).toBeDefined();
    expect(equalizationsCall?.[1]).not.toHaveProperty('include');

    const introCall = http.collect.mock.calls.find(([p]: [string]) => p === '/v1/subscriptions/s1/introductoryOffers');
    expect(introCall).toBeDefined();
    expect(introCall?.[1]).not.toHaveProperty('include');
  });
});
