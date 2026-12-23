/**
 * Pricing macro tools — the one-call answer to a multi-call flow.
 *
 * Changing a subscription price through the raw 1:1 tools takes four reads
 * (app → subscription groups → subscriptions → 842 price points) before the
 * one write, which is why agents preferred single-call competitors. This layer
 * does the resolution internally and never shows the price-point haystack to
 * the model. The raw tools stay untouched — this is an opt-in layer on top,
 * like reviews-ai.
 *
 * Every input is human-friendly (app name/bundle id, product id, "99.99") and
 * preserve_current_price is a REQUIRED parameter: the agent has to surface
 * that customer-facing decision instead of silently picking a default.
 */
import type { McpToolDefinition } from '../core/registry.js';
import type { AscHttpClient } from '../core/http.js';
import { AscApiError } from '../core/errors.js';
import { resolveApp } from '../core/resolve-app.js';
import { TERRITORY_NAMES } from '../core/territory-names.js';
import type { DialogText } from '../core/native-confirm.js';

const scheduleOutputSchema: NonNullable<McpToolDefinition['outputSchema']> = {
  type: 'object',
  properties: {
    app: { type: 'string' },
    product: { type: 'string' },
    territory: { type: 'string', description: 'Requested territory, or worldwide.' },
    prices: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          territory: { type: 'string' },
          country: { type: ['string', 'null'] },
          currency: { type: 'string' },
          customerPrice: { type: 'string' },
          proceeds: { type: 'string' },
          startDate: { type: ['string', 'null'] },
          endDate: { type: ['string', 'null'] },
          source: { type: 'string', enum: ['manual', 'automatic'] },
          status: { type: 'string', enum: ['current', 'scheduled'] },
        },
        required: ['territory', 'currency', 'customerPrice', 'proceeds', 'startDate', 'endDate', 'source', 'status'],
      },
    },
    note: { type: 'string' },
    truncated: { type: 'string' },
  },
  required: ['territory', 'prices'],
};

export const PRICING_TOOLS: McpToolDefinition[] = [
  {
    name: 'pricing__set_subscription_price',
    description:
      'Change or set a subscription price in one territory (country) in a single step. ' +
      'Give it the app (name, bundle ID or Apple ID), the subscription (product ID or ' +
      'name), the territory (e.g. TUR, USA) and the price (e.g. "99.99") — it resolves ' +
      'the app, subscription and Apple price point internally and performs the one ' +
      'write. Use this instead of chaining apps__list / subscription_groups / ' +
      'price_points calls when the goal is simply "set/raise/lower the price".',
    inputSchema: {
      type: 'object',
      properties: {
        app: {
          type: 'string',
          description: 'App name, bundle ID (com.example.app) or numeric Apple ID.',
        },
        subscription: {
          type: 'string',
          description: 'Subscription product ID (e.g. com.example.pro.monthly) or its reference name.',
        },
        territory: {
          type: 'string',
          description: 'Territory (country) code, e.g. TUR, USA, DEU.',
        },
        price: {
          type: 'string',
          description: 'Customer price in the territory\'s currency, e.g. "99.99". Must match an Apple price point exactly; if it does not exist, the nearest available prices are suggested.',
        },
        preserve_current_price: {
          type: 'boolean',
          description:
            'REQUIRED decision about existing subscribers: true = they keep their current ' +
            'price; false = they WILL be moved to the new price. Ask the user if unsure.',
        },
        start_date: {
          type: 'string',
          description: 'Optional start date (YYYY-MM-DD). Omit to apply as soon as possible.',
        },
      },
      required: ['app', 'subscription', 'territory', 'price', 'preserve_current_price'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
  {
    name: 'pricing__setup_subscription',
    description:
      'Set up a whole auto-renewable subscription under one confirmation: the group (found by ' +
      'name, or made new with its display name), the subscription, its localizations, sale in ' +
      'every country (or the ones given) and its price, set in one country and derived by Apple ' +
      'everywhere else. Reuses an existing group and never edits one. It adds no review ' +
      'screenshot and no offers, and submits nothing: next come media__upload for the review ' +
      'screenshot and release__submit_items. Check the result with ' +
      'preflight__check_subscription. REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID (com.example.app) or numeric Apple ID.' },
        group: { type: 'string', description: 'Subscription group reference name. Created when the app has none by that name.' },
        group_display_name: {
          type: 'string',
          description: 'New group only: the name customers see, in every locale given. Defaults to the group name.',
        },
        product_id: { type: 'string', description: 'New product ID, e.g. com.example.pro.monthly. Cannot be changed later.' },
        name: { type: 'string', description: 'Reference name, seen only in App Store Connect.' },
        period: { type: 'string', enum: ['ONE_WEEK', 'ONE_MONTH', 'TWO_MONTHS', 'THREE_MONTHS', 'SIX_MONTHS', 'ONE_YEAR'] },
        localizations: {
          type: 'array',
          minItems: 1,
          description: 'At least one: the name and description customers see, per locale.',
          items: {
            type: 'object',
            properties: {
              locale: { type: 'string', description: 'e.g. en-US, tr.' },
              name: { type: 'string' },
              description: { type: 'string' },
            },
            required: ['locale', 'name', 'description'],
          },
        },
        territory: { type: 'string', description: 'The country whose price you set, ISO-3166 alpha-3: TUR, USA.' },
        price: { type: 'string', description: 'Customer price there, e.g. "99.99". Apple derives every other country.' },
        territories: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          description: 'Sell only in these countries (alpha-3); must include `territory`, the priced one. Omit to sell everywhere, new countries included.',
        },
        family_sharable: { type: 'boolean' },
        review_note: { type: 'string', description: 'Note for App Review.' },
      },
      required: ['app', 'group', 'product_id', 'name', 'period', 'localizations', 'territory', 'price'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
  {
    name: 'pricing__equalize_price',
    description:
      'Set one anchor price and let Apple derive the equivalent price in every other ' +
      'country, for an app, an in-app purchase or a subscription. Give the app, which kind ' +
      'of product, the anchor territory (e.g. TUR) and the price (e.g. "99.99"). Apple\'s ' +
      'own currency and tax maths decides each market — a price is NOT copied across ' +
      'currencies, because 4.99 USD is not 4.99 EUR. A subscription takes one write per ' +
      'country and can need several calls: each stops before the client times out, and the ' +
      'same call again carries on where it stopped. REVENUE-level write covering about 175 ' +
      'countries; run it under --dry-run first to see the full derived table.',
    inputSchema: {
      type: 'object',
      properties: {
        app: {
          type: 'string',
          description: 'App name, bundle ID (com.example.app) or numeric Apple ID.',
        },
        product_type: {
          type: 'string',
          description:
            'What is being priced. "app" is the app\'s own purchase price, not anything ' +
            'inside it.',
          enum: ['app', 'subscription', 'in_app_purchase'],
        },
        product: {
          type: 'string',
          description:
            'Product ID or reference name of the subscription or in-app purchase. Not used ' +
            'when product_type is "app".',
        },
        territory: {
          type: 'string',
          description:
            'The anchor country whose price you are setting, three letters (ISO-3166 ' +
            'alpha-3): TUR, USA, DEU. Every other country is derived from it.',
        },
        price: {
          type: 'string',
          description:
            'Customer price in the anchor territory\'s currency, e.g. "99.99". Must match an ' +
            'Apple price point exactly; the nearest available are suggested if it does not.',
        },
        preserve_current_price: {
          type: 'boolean',
          description:
            'Subscriptions only, and REQUIRED for them: true = existing subscribers keep ' +
            'their current price; false = they WILL be moved to the new one, in every ' +
            'country. Ask the user if unsure.',
        },
        start_date: {
          type: 'string',
          description: 'Optional start date (YYYY-MM-DD). Omit to apply as soon as possible.',
        },
      },
      required: ['app', 'product_type', 'territory', 'price'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
  {
    name: 'pricing__make_offer',
    description:
      'Make a subscription win-back, promotional, retention or introductory offer, priced in every ' +
      'country where the subscription is sold, in one call. Give the app, the subscription, ' +
      'the offer kind, mode, duration and periods, and either an anchor territory and price ' +
      'or a free trial. Every other market comes from Apple\'s own equalizations of the ' +
      'anchor. Win-back, promotional and retention offers go to Apple as one request, so they exist ' +
      'complete or not at all. Introductory offers are one write per country, taking a few ' +
      'minutes: everything is checked first, it stops at the first failure, and the same call ' +
      'again resumes. Once made, only an introductory offer\'s end date can change. Refuses ' +
      'without writing when any country is missing a price. REVENUE-level write; run it under ' +
      '--dry-run first to see the full derived table.',
    inputSchema: {
      type: 'object',
      properties: {
        app: {
          type: 'string',
          description: 'App name, bundle ID (com.example.app) or numeric Apple ID.',
        },
        subscription: {
          type: 'string',
          description: 'Subscription product ID (e.g. com.example.pro.yearly) or its reference name.',
        },
        offer_type: {
          type: 'string',
          description:
            'win_back: shown to lapsed subscribers who meet the eligibility below. ' +
            'promotional: redeemed by existing or lapsed subscribers through a signed offer in the app. ' +
            'introductory: the first period for customers new to the subscription group. ' +
            'retention: shown to a subscriber who starts to cancel, only once a retention message ' +
            'carries it; up to 10 per subscription and billing plan.',
          enum: ['win_back', 'promotional', 'introductory', 'retention'],
        },
        name: {
          type: 'string',
          description: 'Win-back, promotional and retention, required: reference name, seen only in App Store Connect.',
        },
        offer_id: {
          type: 'string',
          description:
            'Win-back, promotional and retention, required: the identifier the app uses for this offer ' +
            '(Apple\'s offerId for win-back and retention, offerCode for promotional). Must not be used by any ' +
            'other offer of this subscription.',
        },
        offer_mode: {
          type: 'string',
          description:
            'PAY_AS_YOU_GO: the price is charged every period, for `periods` periods. ' +
            'PAY_UP_FRONT: the price is charged once for the whole duration. ' +
            'FREE_TRIAL: no price; leave territory and price out.',
          enum: ['PAY_AS_YOU_GO', 'PAY_UP_FRONT', 'FREE_TRIAL'],
        },
        duration: {
          type: 'string',
          description: 'Length of one offer period (PAY_AS_YOU_GO) or of the whole offer.',
          enum: ['THREE_DAYS', 'ONE_WEEK', 'TWO_WEEKS', 'ONE_MONTH', 'TWO_MONTHS', 'THREE_MONTHS', 'SIX_MONTHS', 'ONE_YEAR'],
        },
        periods: {
          type: 'integer',
          description: 'Number of periods. 1 for PAY_UP_FRONT and FREE_TRIAL.',
        },
        territory: {
          type: 'string',
          description:
            'Paid offers: the anchor country, three letters (ISO-3166 alpha-3): TUR, USA, DEU. ' +
            'Every other country is derived from it.',
        },
        price: {
          type: 'string',
          description:
            'Paid offers: customer price in the anchor territory\'s currency, e.g. "29.99". Must ' +
            'match an Apple price point exactly; the nearest available are suggested if it does not.',
        },
        eligibility_paid_months: {
          type: 'integer',
          description: 'Win-back and retention, required: how many months the customer must have paid for before.',
        },
        eligibility_last_subscribed_min_months: {
          type: 'integer',
          description: 'Win-back only, required: fewest months since the customer\'s subscription lapsed.',
        },
        eligibility_last_subscribed_max_months: {
          type: 'integer',
          description: 'Win-back only, required: most months since the customer\'s subscription lapsed.',
        },
        eligibility_wait_months: {
          type: 'integer',
          description: 'Win-back and retention, optional: months before the same customer can redeem this offer again.',
        },
        start_date: {
          type: 'string',
          description:
            'First day the offer runs (YYYY-MM-DD). Required for win-back; optional for ' +
            'introductory (omit to start now); not used for promotional or retention.',
        },
        end_date: {
          type: 'string',
          description:
            'The offer\'s end date (YYYY-MM-DD), win-back and introductory only. Omit for open-ended.',
        },
        undo: {
          type: 'boolean',
          description:
            'Introductory only. true takes back an introductory offer this tool set: with the same ' +
            'terms, price and dates as the original call, it deletes that exact offer in every ' +
            'country carrying it, one country at a time, and touches no other offer.',
        },
        priority: {
          type: 'string',
          description: 'Win-back only: how Apple ranks it against other offers. Defaults to NORMAL.',
          enum: ['HIGH', 'NORMAL'],
        },
      },
      required: ['app', 'subscription', 'offer_type', 'offer_mode', 'duration', 'periods'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
  {
    name: 'pricing__get_subscription_price',
    description:
      'What a subscription costs customers today — in one country, or in every country at ' +
      'once. Give the app (name, bundle ID or Apple ID); both other arguments are optional. ' +
      'Omit the territory to get worldwide pricing, grouped by price so the answer stays ' +
      'readable, with the currency and the country codes in each group. Omit the ' +
      'subscription to cover every subscription in the app, which is how you answer "what ' +
      'does the weekly one cost" without knowing its product ID. Use this instead of ' +
      'chaining apps__list / subscription_groups / prices calls. It also returns the price ' +
      'actually in effect: subs__prices__list returns price-less stubs unless the ' +
      'caller knows to include the price point.',
    inputSchema: {
      type: 'object',
      properties: {
        app: {
          type: 'string',
          description: 'App name, bundle ID (com.example.app) or numeric Apple ID.',
        },
        territory: {
          type: 'string',
          description:
            'Optional. Territory (country) code — three letters, ISO-3166 alpha-3: USA, ' +
            'TUR, DEU. Omit it for every country Apple sells in (about 175), grouped by price.',
        },
        subscription: {
          type: 'string',
          description:
            'Optional. Product ID or reference name. Omit to return every subscription ' +
            'in the app.',
        },
      },
      required: ['app'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'Resolved app, as "Name (id)".' },
        territory: {
          type: 'string',
          description: 'The country asked about, or "worldwide" when none was given.',
        },
        country: {
          type: ['string', 'null'],
          description: 'Single-country mode only. That territory\'s English name.',
        },
        prices: {
          type: 'array',
          description: 'One row per subscription. Empty when the app has none.',
          items: {
            type: 'object',
            properties: {
              subscription: { type: 'string', description: 'Product ID, or the reference name when there is none.' },
              name: { type: 'string' },
              customerPrice: {
                type: ['string', 'null'],
                description: 'Single-country mode only. What the customer pays today; null when no price is in effect here.',
              },
              proceeds: { type: 'string', description: 'What Apple pays out, after its cut.' },
              note: { type: 'string', description: 'Present instead of proceeds when there is no price in effect.' },
              territoryCount: {
                type: 'number',
                description: 'Worldwide mode only. How many countries carry a price for this subscription.',
              },
              byPrice: {
                type: 'array',
                description:
                  'Worldwide mode only. One entry per distinct price+currency, biggest group ' +
                  'first. Countries share prices heavily — a real weekly subscription has 45 ' +
                  'distinct prices across 175 countries, and 91 of those countries sit in one ' +
                  'group — so this is the whole picture without a row per country.',
                items: {
                  type: 'object',
                  properties: {
                    customerPrice: { type: ['string', 'null'] },
                    currency: { type: ['string', 'null'], description: 'ISO currency of that price, e.g. USD, TRY.' },
                    proceeds: { type: ['string', 'null'] },
                    countries: { type: 'number' },
                    territories: {
                      type: 'array',
                      description: 'The alpha-3 codes in this group.',
                      items: { type: 'string' },
                    },
                    countryNames: {
                      type: 'array',
                      description:
                        'English country names, same order as `territories`. Apple returns no ' +
                        'name anywhere, so this is the only place to read one.',
                      items: { type: 'string' },
                    },
                  },
                  required: ['customerPrice', 'countries', 'territories', 'countryNames'],
                },
              },
              scheduledChanges: {
                type: 'array',
                description: 'Future-dated prices Apple has accepted but not applied yet.',
                items: {
                  type: 'object',
                  properties: {
                    customerPrice: { type: ['string', 'null'] },
                    proceeds: { type: ['string', 'null'] },
                    startDate: { type: ['string', 'null'] },
                    scheduled: { type: 'boolean' },
                  },
                },
              },
            },
            required: ['subscription', 'name'],
          },
        },
        note: { type: 'string', description: 'Present when the app has no subscriptions at all.' },
      },
      required: ['app', 'territory', 'prices'],
    },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  {
    name: 'pricing__get_iap_price',
    description:
      'Read current and scheduled in-app purchase prices by territory, including currency, ' +
      'customer price, proceeds, dates, and manual or automatic source. Give an IAP ID, or ' +
      'give the app and IAP product ID. Omit territory for all countries.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID or Apple ID; required with a product ID.' },
        iap: { type: 'string', description: 'In-app purchase ID (without app) or product ID (with app).' },
        territory: { type: 'string', description: 'Optional three-letter country code, e.g. TUR, USA.' },
      },
      required: ['iap'],
    },
    outputSchema: scheduleOutputSchema,
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  {
    name: 'pricing__set_iap_price',
    description:
      'Change or set an in-app purchase (IAP) price in one territory (country) without ' +
      'assembling a price schedule. Give an IAP ID, or the app and IAP product ID, plus the ' +
      'territory (e.g. TUR) and the price (e.g. "99.99"). Apple replaces an IAP price ' +
      'schedule as a whole, so every other manual price and scheduled change is read and ' +
      're-sent unchanged. Pricing the base territory also moves Apple\'s automatic prices ' +
      'elsewhere. REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID or Apple ID; required with a product ID.' },
        iap: { type: 'string', description: 'In-app purchase ID (without app) or product ID (with app).' },
        territory: { type: 'string', description: 'Three-letter country code, e.g. TUR, USA.' },
        price: {
          type: 'string',
          description:
            'Customer price in the territory\'s currency, e.g. "99.99". Must match an Apple ' +
            'price point exactly; the nearest available are suggested if it does not.',
        },
        start_date: {
          type: 'string',
          description: 'Optional start date (YYYY-MM-DD). Omit to apply as soon as possible.',
        },
      },
      required: ['iap', 'territory', 'price'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  },
  {
    name: 'pricing__get_app_price',
    description:
      'Read current and scheduled app purchase prices by territory, including currency, ' +
      'customer price, proceeds, dates, and manual or automatic source. Omit territory for all countries.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App name, bundle ID or Apple ID.' },
        territory: { type: 'string', description: 'Optional three-letter country code, e.g. TUR, USA.' },
      },
      required: ['app'],
    },
    outputSchema: scheduleOutputSchema,
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
];

export const PRICING_TOOL_NAMES = new Set(PRICING_TOOLS.map((t) => t.name));

export interface PricingContext {
  http: AscHttpClient;
  /** Mirrors --dry-run: resolve everything, write nothing. */
  dryRun?: boolean;
}

/** Both schedule types expose the same two collections and included price data. */
async function readSchedulePrices(
  http: AscHttpClient,
  kind: 'app' | 'iap',
  scheduleId: string,
  territory?: string,
  /** The write path needs each row's price point to re-send it; reads never show it. */
  withPointIds = false,
  /** The write path must see a change landing today to refuse it (see setIapPrice). */
  keepEndingToday = false
): Promise<{ prices: Record<string, unknown>[]; truncated?: string }> {
  const root = kind === 'app' ? 'appPriceSchedules' : 'inAppPurchasePriceSchedules';
  const pointType = kind === 'app' ? 'appPricePoints' : 'inAppPurchasePricePoints';
  const pointRelationship = kind === 'app' ? 'appPricePoint' : 'inAppPurchasePricePoint';
  const today = new Date().toISOString().slice(0, 10);
  const prices: Record<string, unknown>[] = [];
  const capped: string[] = [];

  for (const source of ['manual', 'automatic'] as const) {
    let next: string | undefined;
    const path = `/v1/${root}/${encodeURIComponent(scheduleId)}/${source}Prices`;
    for (let page = 0; page < 10; page++) {
      const res: any = next
        ? await http.request('GET', next)
        : await http.get(path, { include: `${pointRelationship},territory`, limit: 200,
            ...(territory ? { 'filter[territory]': territory } : {}) });
      const included = new Map<string, any>((res?.included ?? []).map((item: any) => [`${item.type}:${item.id}`, item]));
      for (const row of res?.data ?? []) {
        const startDate = row.attributes?.startDate ?? null;
        const endDate = row.attributes?.endDate ?? null;
        // Apple's end date is the first day a price is no longer in effect.
        if (endDate && endDate <= today && !keepEndingToday) continue;
        const code = String(row.relationships?.territory?.data?.id ?? '');
        if (territory && code !== territory) continue;
        const pointId = row.relationships?.[pointRelationship]?.data?.id;
        const point = included.get(`${pointType}:${pointId}`);
        const country = included.get(`territories:${code}`);
        if (!code || !point?.attributes?.customerPrice || !point?.attributes?.proceeds || !country?.attributes?.currency) {
          throw new AscApiError(`Apple omitted a territory, currency or price point from ${source} prices.`, 0);
        }
        prices.push({
          territory: code,
          country: TERRITORY_NAMES[code] ?? null,
          currency: country.attributes.currency,
          customerPrice: point.attributes.customerPrice,
          proceeds: point.attributes.proceeds,
          startDate,
          endDate,
          source,
          status: startDate && startDate > today ? 'scheduled' : 'current',
          ...(withPointIds ? { pricePointId: String(pointId) } : {}),
        });
      }
      next = res?.links?.next;
      if (!next) break;
    }
    if (next) capped.push(source);
  }
  prices.sort((a, b) => String(a.territory).localeCompare(String(b.territory)) ||
    String(a.startDate ?? '').localeCompare(String(b.startDate ?? '')) ||
    String(a.source).localeCompare(String(b.source)));
  return { prices, ...(capped.length ? { truncated: `Apple has more ${capped.join(' and ')} price pages beyond the 10-page limit; these results are incomplete.` } : {}) };
}

/** Normalises "99,99" / " 99.99 " to a canonical dotted string. */
export function normalizePrice(input: string): string {
  return input.trim().replace(',', '.');
}


interface Subscription {
  id: string;
  name: string;
  productId: string;
}

/**
 * Every subscription in the app — groups carry them as includes.
 *
 * All the pages of groups, not the first: an app past 50 groups would have
 * produced "No subscription matching…" for a product that exists, and the
 * caller's next move on that message is to create a duplicate.
 *
 * `collect` returns `data` and not `included`, so the pages are walked here to
 * keep each page's includes.
 */
async function listSubscriptions(http: AscHttpClient, appId: string): Promise<Subscription[]> {
  const subs: Subscription[] = [];
  const seen = new Set<string>();
  let next: string | undefined;

  for (let page = 0; page < 10; page++) {
    const res: any = next
      ? await http.request('GET', next)
      : await http.get(`/v1/apps/${encodeURIComponent(appId)}/subscriptionGroups`, {
          include: 'subscriptions',
          limit: 50,
        });
    for (const i of res?.included ?? []) {
      if (i.type !== 'subscriptions' || seen.has(String(i.id))) continue;
      seen.add(String(i.id));
      subs.push({
        id: String(i.id),
        name: String(i.attributes?.name ?? ''),
        productId: String(i.attributes?.productId ?? ''),
      });
    }
    next = res?.links?.next;
    if (!next) break;
  }
  return subs;
}

async function resolveSubscription(
  http: AscHttpClient,
  appId: string,
  subscription: string
): Promise<Subscription> {
  const subs = await listSubscriptions(http, appId);
  const wanted = subscription.trim().toLowerCase();
  const describe = (list: Subscription[]) =>
    list.map((s) => `${s.productId} ("${s.name}")`).join(', ');

  // Exact wins outright. The substring tiers exist so "1week" finds the right
  // product, and they are the ones that can match more than one thing: this is
  // the resolution step in front of a price write, so a second candidate is a
  // question to ask rather than a coin to flip.
  const exact =
    subs.find((s) => s.productId.toLowerCase() === wanted) ??
    subs.find((s) => s.name.toLowerCase() === wanted);
  if (exact) return exact;

  for (const tier of [
    subs.filter((s) => s.name.toLowerCase().includes(wanted)),
    subs.filter((s) => s.productId.toLowerCase().includes(wanted)),
  ]) {
    if (tier.length === 1) return tier[0];
    if (tier.length > 1) {
      throw new AscApiError(
        `"${subscription}" matches ${tier.length} subscriptions: ${describe(tier)}. ` +
          `Name one exactly by product ID.`,
        0
      );
    }
  }

  throw new AscApiError(
    `No subscription matching "${subscription}" in this app. ` +
      `Available: ${describe(subs) || 'none'}.`,
    0
  );
}

async function resolvePricePoint(
  http: AscHttpClient,
  subscriptionId: string,
  territory: string,
  price: string
): Promise<{ id: string; customerPrice: string }> {
  const target = Number(normalizePrice(price));
  // The haystack (800+ points per territory) stays inside this function; the
  // model never sees it.
  const { items } = await http.collect<any>(
    `/v1/subscriptions/${encodeURIComponent(subscriptionId)}/pricePoints`,
    { 'filter[territory]': territory.toUpperCase(), limit: 200 },
    10,
    (collected) => collected.some((p: any) => Number(p.attributes?.customerPrice) === target)
  );
  const points = items.map((p: any) => ({
    id: String(p.id),
    customerPrice: String(p.attributes?.customerPrice ?? ''),
    value: Number(p.attributes?.customerPrice),
  }));
  const exact = points.find((p) => p.value === target);
  if (exact) return exact;

  const sorted = points.filter((p) => Number.isFinite(p.value)).sort((a, b) => a.value - b.value);
  const below = [...sorted].reverse().find((p) => p.value < target);
  const above = sorted.find((p) => p.value > target);
  const nearest = [below?.customerPrice, above?.customerPrice].filter(Boolean).join(', ');
  throw new AscApiError(
    `${normalizePrice(price)} is not an available Apple price point for this subscription in ` +
      `${territory.toUpperCase()}${nearest ? `; nearest available: ${nearest}` : ''}. ` +
      `Apple only allows prices from its fixed tiers.`,
    0
  );
}

/**
 * Human-language preview for the confirmation prompt — the parameters already
 * carry the meaning, no reference resolution needed.
 */
export function buildPricingPreview(args: Record<string, unknown>, toolName?: string): string {
  const preserve = args.preserve_current_price === true;

  if (toolName === 'pricing__setup_subscription') {
    const locs = Array.isArray(args.localizations) ? args.localizations as Array<Record<string, unknown>> : [];
    const where = Array.isArray(args.territories) && args.territories.length
      ? `${args.territories.length} countries: ${(args.territories as unknown[]).join(', ')}`
      : 'every country, and new ones as Apple adds them';
    return [
      `Heimdall is about to CREATE a subscription and price it — a REVENUE-level write.`,
      '',
      `App:          ${String(args.app ?? '?')}`,
      `Group:        ${String(args.group ?? '?')} (created if the app has none by that name)`,
      `Product ID:   ${String(args.product_id ?? '?')} — permanent once created`,
      `Period:       ${String(args.period ?? '?')}`,
      `Languages:    ${locs.map((l) => `${String(l.locale)} "${String(l.name)}"`).join(', ') || '?'}`,
      `Price:        ${normalizePrice(String(args.price ?? '?'))} in ${String(args.territory ?? '?').toUpperCase()}, derived by Apple elsewhere`,
      `On sale in:   ${where}`,
      '',
      'Type CONFIRM in the field below to proceed.',
    ].join('\n');
  }

  if (toolName === 'pricing__equalize_price') {
    const kind = String(args.product_type ?? '?');
    const isSub = kind === 'subscription';
    return [
      `Heimdall is about to set a price in EVERY COUNTRY — a REVENUE-level write.`,
      '',
      `App:          ${String(args.app ?? '?')}`,
      `Product:      ${kind}${args.product ? ` — ${String(args.product)}` : ''}`,
      `Anchor:       ${normalizePrice(String(args.price ?? '?'))} in ${String(args.territory ?? '?').toUpperCase()}`,
      // The number is not what travels, and someone approving this has to know
      // that before they read "99.99" and picture 99.99 everywhere.
      `Other markets: derived by Apple from the anchor — each country gets its own`,
      `              currency and tier, NOT the same number.`,
      ...(args.start_date ? [`Starts:       ${String(args.start_date)}`] : []),
      isSub
        ? `Scope:        about 175 countries, one write each.`
        : `Scope:        about 175 countries in a single schedule.`,
      ...(isSub
        ? [
            preserve
              ? `Subscribers:  existing subscribers keep their current price.`
              : `Subscribers:  ⚠ existing subscribers WILL be moved to the new price, worldwide.`,
          ]
        : []),
      '',
      'Type CONFIRM in the field below to proceed.',
    ].join('\n');
  }

  if (toolName === 'pricing__make_offer') {
    const free = args.offer_mode === 'FREE_TRIAL';
    if (args.offer_type === 'introductory') {
      const terms = `${String(args.offer_mode ?? '?')}, ${String(args.periods ?? '?')} × ${String(args.duration ?? '?')}`;
      const price = free
        ? 'free'
        : `${normalizePrice(String(args.price ?? '?'))} in ${String(args.territory ?? '?').toUpperCase()}`;
      const dates = `${args.start_date ? `from ${String(args.start_date)}` : 'from now'}${args.end_date ? ` to ${String(args.end_date)}` : ', open-ended'}`;
      return args.undo === true
        ? [
            `Heimdall is about to DELETE an introductory offer in every country that carries it — a REVENUE-level write.`,
            '',
            `App:          ${String(args.app ?? '?')}`,
            `Subscription: ${String(args.subscription ?? '?')}`,
            `Offer:        introductory, ${terms}, ${price}, ${dates}`,
            `Scope:        only offers with exactly these terms, price and dates; one deletion per country.`,
            '',
            'Type CONFIRM in the field below to proceed.',
          ].join('\n')
        : [
            `Heimdall is about to set an introductory offer in EVERY COUNTRY the subscription is sold in — a REVENUE-level write.`,
            '',
            `App:          ${String(args.app ?? '?')}`,
            `Subscription: ${String(args.subscription ?? '?')}`,
            `Terms:        ${terms}`,
            free
              ? `Price:        free in every country.`
              : `Anchor:       ${price}; every other country is derived by Apple, NOT the same number.`,
            `Runs:         ${dates}`,
            // Not atomic, and whoever approves this should know before saying yes.
            `Scope:        about 175 countries, written one by one; it takes a few minutes. If one`,
            `              fails it stops there, and the same call again carries on from it.`,
            `Afterwards:   Apple lets only the end date change.`,
            '',
            'Type CONFIRM in the field below to proceed.',
          ].join('\n');
    }
    return [
      `Heimdall is about to create a subscription offer in EVERY COUNTRY it is sold in — a REVENUE-level write.`,
      '',
      `App:          ${String(args.app ?? '?')}`,
      `Subscription: ${String(args.subscription ?? '?')}`,
      `Offer:        ${String(args.offer_type ?? '?')} "${String(args.name ?? '?')}" (${String(args.offer_id ?? '?')})`,
      `Terms:        ${String(args.offer_mode ?? '?')}, ${String(args.periods ?? '?')} × ${String(args.duration ?? '?')}`,
      free
        ? `Price:        free in every country.`
        : `Anchor:       ${normalizePrice(String(args.price ?? '?'))} in ${String(args.territory ?? '?').toUpperCase()}; every other country is derived by Apple, NOT the same number.`,
      ...(args.offer_type === 'win_back'
        ? [`Runs:         from ${String(args.start_date ?? '?')}${args.end_date ? ` to ${String(args.end_date)}` : ', open-ended'}`]
        : []),
      ...(args.offer_type === 'retention'
        ? [`Shown:        only once a retention message carries it.`]
        : []),
      // Apple's own rule, and the reason a wrong price cannot be fixed later.
      `Permanent:    Apple does not allow an offer's countries or prices to be changed after creation.`,
      '',
      'Type CONFIRM in the field below to proceed.',
    ].join('\n');
  }

  if (toolName === 'pricing__set_iap_price') {
    const territory = String(args.territory ?? '?').toUpperCase();
    return [
      `Heimdall is about to change an in-app purchase price — a REVENUE-level write.`,
      '',
      ...(args.app ? [`App:          ${String(args.app)}`] : []),
      `IAP:          ${String(args.iap ?? '?')}`,
      `New price:    ${normalizePrice(String(args.price ?? '?'))} (${territory})`,
      `Starts:       ${args.start_date ? String(args.start_date) : 'as soon as possible'}`,
      // Apple has no "change one price" call for an IAP; the whole schedule is
      // re-sent, and that is what someone approving this has to know.
      `Other prices: the whole schedule is replaced; every other manual price and`,
      `              scheduled change is re-sent unchanged.`,
      `Base:         if ${territory} is this IAP's base territory, Apple also re-derives`,
      `              the automatic price in every country without a manual one.`,
      `              Run under --dry-run to see the full before/after.`,
      '',
      'Type CONFIRM in the field below to proceed.',
    ].join('\n');
  }

  return [
    `Heimdall is about to change a subscription price — a REVENUE-level write.`,
    '',
    `App:          ${String(args.app ?? '?')}`,
    `Subscription: ${String(args.subscription ?? '?')}`,
    `New price:    ${normalizePrice(String(args.price ?? '?'))} (${String(args.territory ?? '?').toUpperCase()})`,
    ...(args.start_date ? [`Starts:       ${String(args.start_date)}`] : []),
    preserve
      ? `Subscribers:  existing subscribers keep their current price.`
      : `Subscribers:  ⚠ existing subscribers WILL be moved to the new price.`,
    '',
    'Type CONFIRM in the field below to proceed.',
  ].join('\n');
}

/** "A", "A and B", "A, B and C"; past three, "A, B and 5 more". */
export function listText(items: string[]): string {
  const shown = items.length > 3 ? [...items.slice(0, 2), `${items.length - 2} more`] : items;
  return shown.length > 1 ? `${shown.slice(0, -1).join(', ')} and ${shown.at(-1)}` : (shown[0] ?? '');
}

/** The app as a person names it: the server's "Name (com.example.app)" or "Name (123)" loses the id. */
export const appLabel = (app: unknown): string =>
  String(app ?? '?').trim().replace(/ \((?:\d+|[\w-]+(?:\.[\w-]+)+)\)$/, '');

const countryName = (code: unknown): string => {
  const c = String(code ?? '?').trim().toUpperCase();
  return TERRITORY_NAMES[c] ?? c;
};
/** At most `max` characters, the cut marked with "…". */
const cut = (text: unknown, max: number): string => {
  const s = String(text ?? '?').trim().replace(/\s+/g, ' ');
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
};
const language = (locale: string): string => {
  try { return new Intl.DisplayNames(['en'], { type: 'language' }).of(locale) ?? locale; } catch { return locale; }
};

// Apple's period and offer-duration names as a count and a unit.
const SPANS: Record<string, [number, string]> = {
  THREE_DAYS: [3, 'day'], ONE_WEEK: [1, 'week'], TWO_WEEKS: [2, 'week'], ONE_MONTH: [1, 'month'],
  TWO_MONTHS: [2, 'month'], THREE_MONTHS: [3, 'month'], SIX_MONTHS: [6, 'month'], ONE_YEAR: [1, 'year'],
};
/** `ONE_MONTH` → "1 month"; `times` multiplies it, for the whole length of a pay-as-you-go offer. */
function span(key: unknown, times = 1): string {
  const found = SPANS[String(key)];
  if (!found) return String(key ?? '?');
  const n = found[0] * times;
  return `${n} ${found[1]}${n === 1 ? '' : 's'}`;
}
/** `ONE_MONTH` → "every month", `THREE_MONTHS` → "every 3 months". */
const every = (key: unknown): string => `every ${span(key).replace(/^1 /, '')}`;
const months = (n: unknown): string => `${String(n)} month${n === 1 ? '' : 's'}`;
const starts = (args: Record<string, unknown>): string =>
  args.start_date ? `Starts ${String(args.start_date)}` : 'Starts as soon as possible';

function offerTerms(args: Record<string, unknown>): string {
  const length = span(args.duration, Number(args.periods) || 1);
  const amount = normalizePrice(String(args.price ?? '?'));
  const anchor = ` in ${countryName(args.territory)}`;
  if (args.offer_mode === 'FREE_TRIAL') return `Free trial for ${length}`;
  if (args.offer_mode === 'PAY_UP_FRONT') return `Pay ${amount} up front for ${length}${anchor}`;
  return `Pay as you go: ${amount} ${every(args.duration)} for ${length}${anchor}`;
}

/**
 * The macOS dialog for a pricing write: the same facts as the form preview,
 * said in words — country names, "every month", no enum strings — with the
 * consequence for customers on the last line.
 */
export function pricingDialog(name: string, args: Record<string, unknown>): DialogText | undefined {
  const app = appLabel(args.app);
  const price = normalizePrice(String(args.price ?? '?'));
  const country = countryName(args.territory);
  const derived = 'Every other country gets Apple’s equivalent price in its own currency, not the same number.';
  const subscribers = args.preserve_current_price === true
    ? 'Current subscribers keep their price.'
    : 'Current subscribers move to the new price.';
  const dialog = (title: string, lines: string[], last: string, action: string): DialogText =>
    ({ title, body: [...lines, '', last].join('\n'), action });

  if (name === 'pricing__set_subscription_price') {
    return dialog(`Change the price of ${String(args.subscription ?? '?')} in ${country} to ${price}?`,
      [`${app} · subscription`, starts(args)], subscribers, 'Change');
  }

  if (name === 'pricing__set_iap_price') {
    return dialog(`Change the price of ${String(args.iap ?? '?')} in ${country} to ${price}?`,
      [args.app ? `${app} · in-app purchase` : 'In-app purchase', starts(args), 'Every other price and scheduled change is kept.'],
      `If ${country} is its base country, Apple also moves the automatic prices everywhere else.`, 'Change');
  }

  if (name === 'pricing__setup_subscription') {
    const locs = Array.isArray(args.localizations) ? args.localizations as Array<Record<string, unknown>> : [];
    const territories = Array.isArray(args.territories) ? (args.territories as unknown[]).map(countryName) : [];
    // The text customers will read, cut so many languages still fit the 1500-character alert.
    const shown = locs.slice(0, 4);
    const more = locs.length > shown.length ? ` and ${locs.length - shown.length} more` : '';
    // "Label: value" rows; the alert lines them up as a table.
    return dialog(`Create the subscription "${String(args.name ?? args.product_id ?? '?')}"?`, [
      `${app} · group "${String(args.group ?? '?')}" (created if missing)`,
      `Price: ${price} ${every(args.period)} in ${country}; Apple sets the other countries`,
      `On sale: ${territories.length ? listText(territories) : 'everywhere, new countries included'}`,
      ...(args.group_display_name ? [`Group name: ${cut(args.group_display_name, 60)} (if the group is new)`] : []),
      ...shown.flatMap((l) => [
        `Name (${language(String(l.locale))}): ${cut(l.name, 60)}`,
        `Description (${language(String(l.locale))}): ${cut(l.description, 100)}`,
      ]),
      ...(more ? [`Other languages: ${more.replace(/^ and /, '')}`] : []),
      ...(args.family_sharable === true ? ['Family Sharing: on'] : []),
      `Product ID: ${String(args.product_id ?? '?')} (can’t be changed later)`,
    ], 'Nothing is sold until App Review approves it.', 'Create');
  }

  if (name === 'pricing__equalize_price') {
    const kind = String(args.product_type ?? '');
    const what = kind === 'app' ? app : String(args.product ?? '?');
    const lines = [`${app} · ${kind === 'app' ? 'app price' : kind === 'subscription' ? 'subscription' : 'in-app purchase'}`, starts(args), derived];
    const title = `Set the price of ${what} in every country from ${price} in ${country}?`;
    // Subscriptions have no base country: one write per country, stopping at the first failure.
    if (kind === 'subscription') {
      return dialog(title, [...lines, 'About 175 countries, one at a time; if one fails, it stops there.'],
        args.preserve_current_price === true ? subscribers : 'Current subscribers move to the new price in every country.', 'Set');
    }
    return dialog(title, lines, 'Its other manual prices and scheduled changes are replaced by this one.', 'Set');
  }

  if (name === 'pricing__make_offer') {
    const sub = String(args.subscription ?? '?');
    const paid = args.offer_mode !== 'FREE_TRIAL';
    const runs = `${args.start_date ? `from ${String(args.start_date)}` : 'from now'}, ${args.end_date ? `until ${String(args.end_date)}` : 'open-ended'}`;
    if (args.offer_type === 'introductory') {
      if (args.undo === true) {
        return dialog(`Remove the introductory offer from ${sub}?`, [
          `${app} · subscription`, `${offerTerms(args)}, ${runs}`,
          'Only the offer with exactly these terms goes, country by country; other offers stay.',
        ], 'New subscribers no longer get it.', 'Remove');
      }
      return dialog(`Add an introductory offer to ${sub}?`, [
        `${app} · subscription`, offerTerms(args), ...(paid ? [derived] : []),
        `For customers new to the subscription group, ${runs}`,
        'Written country by country; if one fails, it stops there and the same call carries on.',
      ], 'Afterwards Apple lets only its end date change.', 'Add');
    }
    const winBack = args.offer_type === 'win_back';
    const retention = args.offer_type === 'retention';
    return dialog(`Create the ${winBack ? 'win-back' : retention ? 'retention' : 'promotional'} offer "${String(args.name ?? '?')}"?`, [
      `${app} · subscription ${sub}`, `Offer ID ${String(args.offer_id ?? '?')}`,
      offerTerms(args), ...(paid ? [derived] : []),
      ...(winBack
        ? [
            `For customers who paid for ${months(args.eligibility_paid_months)} and lapsed ${String(args.eligibility_last_subscribed_min_months)} to ${months(args.eligibility_last_subscribed_max_months)} ago`,
            ...(args.eligibility_wait_months !== undefined ? [`Each customer can redeem it again after ${months(args.eligibility_wait_months)}.`] : []),
            `Runs ${runs}`,
            ...(args.priority === 'HIGH' ? ['High priority against other offers'] : []),
          ]
        : retention
          ? [
              `For subscribers who start to cancel after paying for ${months(args.eligibility_paid_months)}, once a retention message carries it`,
              ...(args.eligibility_wait_months !== undefined ? [`Each customer can redeem it again after ${months(args.eligibility_wait_months)}.`] : []),
            ]
          : ['For current or lapsed subscribers, through a signed offer in the app']),
    ], 'Its countries and prices can’t be changed later.', 'Create');
  }
  return undefined;
}

/**
 * Current price of one subscription in one territory.
 *
 * `/prices` on its own answers with stubs: relationship links and nothing a
 * person could read. The price lives on the related price point, so the include
 * is not an optimisation — without it the response contains no price at all,
 * which is how a model ends up reporting "no price configured" for a territory
 * that has one. Apple also returns scheduled future prices here, so a row is
 * only in effect if its start date has passed.
 */
async function readPrice(
  http: AscHttpClient,
  sub: Subscription,
  territory: string,
  today: string
): Promise<Record<string, unknown>> {
  const res: any = await http.get(`/v1/subscriptions/${encodeURIComponent(sub.id)}/prices`, {
    'filter[territory]': territory,
    include: 'subscriptionPricePoint',
    limit: 200,
  });

  const points = new Map<string, any>(
    (res?.included ?? [])
      .filter((i: any) => i.type === 'subscriptionPricePoints')
      .map((p: any) => [String(p.id), p.attributes])
  );

  const rows = (res?.data ?? []).map((row: any) => {
    const startDate = row.attributes?.startDate ?? null;
    const point = points.get(String(row.relationships?.subscriptionPricePoint?.data?.id ?? ''));
    return {
      customerPrice: point?.customerPrice ?? null,
      proceeds: point?.proceeds ?? null,
      startDate,
      scheduled: Boolean(startDate) && startDate > today,
    };
  });

  // Apple does not promise an order, and a subscription that has been repriced
  // carries every past row. The one in effect is the latest start date that has
  // passed, not the first row that happens to arrive — picking the first can
  // report a price the app stopped charging years ago. A null start date is the
  // original price, so it sorts earliest.
  const current = rows
    .filter((r: any) => !r.scheduled)
    .sort((a: any, b: any) => String(b.startDate ?? '').localeCompare(String(a.startDate ?? '')))[0];
  return {
    subscription: sub.productId || sub.name,
    name: sub.name,
    ...(current
      ? { customerPrice: current.customerPrice, proceeds: current.proceeds }
      : { customerPrice: null, note: `No price in effect in ${territory}.` }),
    ...(rows.some((r: any) => r.scheduled)
      ? { scheduledChanges: rows.filter((r: any) => r.scheduled) }
      : {}),
  };
}

/**
 * The same question without a territory filter: what this subscription costs
 * everywhere.
 *
 * Grouped by price rather than listed per country, and that is the load-bearing
 * decision. Apple sells in about 175 territories and one subscription has a row
 * in each; eight subscriptions is fourteen hundred rows, which is the AI-177
 * shape all over again — a live eval session asked exactly this question, got
 * the raw chain, and spent 1.02M tokens writing the answer to a CSV and a
 * hand-built country dictionary because the response did not fit its head.
 * Most countries share a price, so grouping loses nothing and costs far less:
 * measured live on one weekly subscription, 175 territories collapse to 45
 * distinct prices — 91 countries alone share 4.99 USD — and the whole answer is
 * about 1.3k tokens. Every code is still listed inside its group.
 *
 * The currency comes from the `territory` include and is the other half of the
 * answer — "19.99" means nothing without knowing it is AED.
 */
async function readPricesWorldwide(
  http: AscHttpClient,
  sub: Subscription,
  today: string
): Promise<Record<string, unknown>> {
  // One call, not `collect`: the prices and the currencies arrive in
  // `included`, which `collect` drops when it concatenates pages. Apple returns
  // all ~175 territories inside limit=200, so a second page is not a case that
  // happens — but `links.next` is checked below rather than assumed away.
  const res: any = await http.get(`/v1/subscriptions/${encodeURIComponent(sub.id)}/prices`, {
    include: 'territory,subscriptionPricePoint',
    limit: 200,
  });
  const items: any[] = res?.data ?? [];
  const hasMore = Boolean(res?.links?.next);
  const points = new Map<string, any>(
    (res?.included ?? [])
      .filter((i: any) => i.type === 'subscriptionPricePoints')
      .map((p: any) => [String(p.id), p.attributes])
  );
  const currencyOf = new Map<string, string>(
    (res?.included ?? [])
      .filter((i: any) => i.type === 'territories')
      .map((t: any) => [String(t.id), String(t.attributes?.currency ?? '')])
  );

  type Group = { customerPrice: string | null; currency: string | null; proceeds: string | null; territories: string[] };
  const groups = new Map<string, Group>();
  let scheduled = 0;

  for (const row of items) {
    const startDate = row.attributes?.startDate ?? null;
    // A future-dated row is not what customers pay today. Counted, not shown:
    // naming every scheduled change per country would undo the grouping.
    if (startDate && startDate > today) {
      scheduled++;
      continue;
    }
    const code = String(row.relationships?.territory?.data?.id ?? '');
    const point = points.get(String(row.relationships?.subscriptionPricePoint?.data?.id ?? ''));
    const customerPrice = point?.customerPrice ?? null;
    const currency = currencyOf.get(code) ?? null;
    const key = `${customerPrice}|${currency}`;
    const group: Group = groups.get(key) ?? {
      customerPrice,
      currency,
      proceeds: point?.proceeds ?? null,
      territories: [],
    };
    if (code) group.territories.push(code);
    groups.set(key, group);
  }

  // `countryNames` is built from the sorted codes in the same expression, so
  // the two arrays cannot drift apart. Apple returns no country name anywhere —
  // not on a price row, not on /v1/territories — so an agent asked for a
  // per-country table writes the dictionary itself: a live eval session hand-
  // typed 175 entries inside a shelled-out python3, twice. Carrying the names
  // costs a few hundred tokens against the megabyte that cost.
  const byPrice = [...groups.values()]
    .map((g) => {
      const territories = g.territories.sort();
      return {
        ...g,
        countries: territories.length,
        territories,
        countryNames: territories.map((code) => TERRITORY_NAMES[code] ?? code),
      };
    })
    .sort((a, b) => b.countries - a.countries);

  return {
    subscription: sub.productId || sub.name,
    name: sub.name,
    territoryCount: byPrice.reduce((n, g) => n + g.countries, 0),
    byPrice,
    ...(scheduled ? { note: `${scheduled} future-dated price change(s) not shown; ask about one country to see them.` } : {}),
    ...(hasMore
      ? { truncated: 'Apple paged beyond this macro\'s limit; some countries are missing.' }
      : {}),
  };
}

export async function executePricingTool(
  name: string,
  args: Record<string, unknown>,
  ctx: PricingContext
): Promise<unknown> {
  if (name === 'pricing__get_iap_price' || name === 'pricing__get_app_price') {
    const isApp = name === 'pricing__get_app_price';
    if (typeof args[isApp ? 'app' : 'iap'] !== 'string' || !String(args[isApp ? 'app' : 'iap']).trim()) {
      throw new AscApiError(`"${isApp ? 'app' : 'iap'}" is required.`, 0);
    }
    const territory = args.territory === undefined || args.territory === ''
      ? undefined : String(args.territory).trim().toUpperCase();
    if (territory && !/^[A-Z]{3}$/.test(territory)) {
      throw new AscApiError('"territory" must be a three-letter country code such as TUR or USA.', 0);
    }
    const app = args.app ? await resolveApp(ctx.http, String(args.app)) : undefined;
    if (isApp && !app) throw new AscApiError('"app" is required.', 0);
    let product: string | undefined;
    let productId = app?.id ?? '';
    if (!isApp) {
      const target = await resolveIapTarget(ctx.http, String(args.iap), app);
      productId = target.id;
      product = target.product;
    }
    const schedulePath = isApp
      ? `/v1/apps/${encodeURIComponent(productId)}/appPriceSchedule`
      : `/v2/inAppPurchases/${encodeURIComponent(productId)}/iapPriceSchedule`;
    const scope = territory ?? 'worldwide';
    const identity = { ...(app ? { app: `${app.name} (${app.id})` } : {}),
      ...(product ? { product } : {}), territory: scope };
    let schedule: any;
    try {
      schedule = await ctx.http.get(schedulePath);
    } catch (err) {
      if (err instanceof AscApiError && err.status === 404) {
        return { ...identity, prices: [], note: 'No price schedule exists.' };
      }
      throw err;
    }
    if (!schedule?.data?.id) {
      return { ...identity, prices: [], note: 'No price schedule exists.' };
    }
    const result = await readSchedulePrices(ctx.http, isApp ? 'app' : 'iap', String(schedule.data.id), territory);
    return { ...identity, ...result };
  }

  if (name === 'pricing__get_subscription_price') {
    if (!args.app || typeof args.app !== 'string') {
      throw new AscApiError('"app" is required.', 0);
    }

    // Omitted means worldwide. Present means one country, and then it has to be
    // alpha-3: two letters is not an error at Apple — it is 200 and an empty
    // list, which reads as "this country has no price". Stopping it here is the
    // difference between an error and a confident wrong answer.
    const wantsOne = typeof args.territory === 'string' && args.territory.trim() !== '';
    const territory = wantsOne ? String(args.territory).trim().toUpperCase() : undefined;
    if (territory && territory.length !== 3) {
      throw new AscApiError(
        `"${args.territory}" is not a territory code. Apple wants three letters ` +
          `(ISO-3166 alpha-3): USA, TUR, DEU — not US, TR, DE. A two-letter code is ` +
          `accepted by the API and silently returns nothing. Omit it entirely for ` +
          `every country at once.`,
        0
      );
    }

    const app = await resolveApp(ctx.http, String(args.app));
    const subs = args.subscription
      ? [await resolveSubscription(ctx.http, app.id, String(args.subscription))]
      : await listSubscriptions(ctx.http, app.id);
    const scope = territory ?? 'worldwide';
    if (!subs.length) {
      return {
        app: `${app.name} (${app.id})`,
        territory: scope,
        prices: [],
        note: 'This app has no subscriptions.',
      };
    }

    const today = new Date().toISOString().slice(0, 10);
    const prices = [];
    for (const sub of subs) {
      prices.push(
        territory
          ? await readPrice(ctx.http, sub, territory, today)
          : await readPricesWorldwide(ctx.http, sub, today)
      );
    }

    return {
      app: `${app.name} (${app.id})`,
      territory: scope,
      ...(territory ? { country: TERRITORY_NAMES[territory] ?? null } : {}),
      prices,
    };
  }

  if (name === 'pricing__equalize_price') return equalizePrice(args, ctx);
  if (name === 'pricing__setup_subscription') return createSubscription(args, ctx);
  if (name === 'pricing__set_iap_price') return setIapPrice(args, ctx);
  if (name === 'pricing__make_offer') return createOffer(args, ctx);

  if (name !== 'pricing__set_subscription_price') {
    throw new Error(`Unknown pricing tool: ${name}`);
  }

  for (const field of ['app', 'subscription', 'territory', 'price'] as const) {
    if (!args[field] || typeof args[field] !== 'string') {
      throw new AscApiError(`"${field}" is required.`, 0);
    }
  }
  if (typeof args.preserve_current_price !== 'boolean') {
    throw new AscApiError(
      '"preserve_current_price" is required: true keeps existing subscribers on their ' +
        'current price, false moves them to the new price. Ask the user which they want.',
      0
    );
  }

  const app = await resolveApp(ctx.http, String(args.app));
  const sub = await resolveSubscription(ctx.http, app.id, String(args.subscription));
  const point = await resolvePricePoint(
    ctx.http,
    sub.id,
    String(args.territory),
    String(args.price)
  );

  const body = {
    data: {
      type: 'subscriptionPrices',
      attributes: {
        preserveCurrentPrice: args.preserve_current_price,
        ...(args.start_date ? { startDate: String(args.start_date) } : {}),
      },
      relationships: {
        subscription: { data: { type: 'subscriptions', id: sub.id } },
        subscriptionPricePoint: { data: { type: 'subscriptionPricePoints', id: point.id } },
      },
    },
  };

  const resolved = {
    app: `${app.name} (${app.id})`,
    subscription: `${sub.name} (${sub.productId})`,
    price: `${point.customerPrice} (${String(args.territory).toUpperCase()})`,
    preserveCurrentPrice: args.preserve_current_price,
    ...(args.start_date ? { startDate: String(args.start_date) } : {}),
  };

  if (ctx.dryRun) {
    return {
      dryRun: true,
      note: 'Dry-run mode: the price change was fully resolved but NOT sent to Apple.',
      resolved,
      wouldSend: { method: 'POST', path: '/v1/subscriptionPrices', body },
      risk: 'revenue',
    };
  }

  await ctx.http.post('/v1/subscriptionPrices', body);
  return {
    ok: true,
    changed: resolved,
    note:
      'Price change submitted. Apple applies it per its own schedule; check ' +
      'subs__prices__list to see current and scheduled prices.',
  };
}

/**
 * Equalization — one anchor price, every other country derived by Apple.
 *
 * The three product types do not share a write model, and flattening that
 * difference would be lying about the blast radius:
 *
 *   app, in-app purchase   ONE POST. `appPriceSchedules` and
 *                          `inAppPurchasePriceSchedules` take a `baseTerritory`,
 *                          and Apple derives every other territory itself.
 *   subscription           `subscriptionPrices` has no base territory. Each
 *                          country is its own POST, so this path reads the
 *                          equalizations endpoint and then writes ~175 times.
 *
 * What is never done is arithmetic on the number. Apple's equalizations endpoint
 * answers with a real price point per territory — 3.99 TRY anchors to 0.99 USD
 * in Afghanistan and 2.99 AED in the UAE — and copying "3.99" across currencies
 * would invent prices that do not exist as tiers.
 */

interface PricePoint {
  id: string;
  customerPrice: string;
}

/** Under the ~60 s most clients wait for one tool call, with room for the reads before it. */
const EQUALIZE_BUDGET_MS = 40_000;

/**
 * `territory|pricePoint` for each country where the subscription already has
 * the price a write would set: for a dated change, a row with that start date;
 * otherwise the row in effect, with nothing scheduled after it to replace it.
 */
async function subscriptionPricesInPlace(
  http: AscHttpClient,
  subId: string,
  startDate: string | undefined,
  today: string
): Promise<Set<string>> {
  const { items } = await http.collect<any>(
    `/v1/subscriptions/${encodeURIComponent(subId)}/prices`,
    { limit: 200 },
    10
  );
  const byTerritory = new Map<string, Array<{ start: string | null; point: string }>>();
  for (const row of items) {
    const code = String(row.relationships?.territory?.data?.id ?? '');
    const point = String(row.relationships?.subscriptionPricePoint?.data?.id ?? '');
    if (!code || !point) continue;
    byTerritory.set(code, [...(byTerritory.get(code) ?? []), { start: row.attributes?.startDate ?? null, point }]);
  }
  const keys = new Set<string>();
  for (const [code, rows] of byTerritory) {
    if (startDate) {
      for (const r of rows) if (r.start === startDate) keys.add(`${code}|${r.point}`);
      continue;
    }
    if (rows.some((r) => r.start && r.start > today)) continue;
    const current = rows.sort((a, b) => String(b.start ?? '').localeCompare(String(a.start ?? '')))[0];
    keys.add(`${code}|${current.point}`);
  }
  return keys;
}

/** Shared shape for "find the tier matching this price in this territory". */
async function findPricePoint(
  http: AscHttpClient,
  path: string,
  territory: string,
  price: string,
  what: string
): Promise<PricePoint> {
  const target = Number(normalizePrice(price));
  const query: Record<string, string | number> = {
    'filter[territory]': territory,
    limit: 200,
    ...(path.endsWith('/appPricePoints') ? { 'fields[appPricePoints]': 'customerPrice' } : {}),
  };
  const { items } = await http.collect<any>(
    path,
    query,
    10,
    (collected) => collected.some((p: any) => Number(p.attributes?.customerPrice) === target)
  );
  const points = items.map((p: any) => ({
    id: String(p.id),
    customerPrice: String(p.attributes?.customerPrice ?? ''),
    value: Number(p.attributes?.customerPrice),
  }));
  const exact = points.find((p) => p.value === target);
  if (exact) return exact;

  const sorted = points.filter((p) => Number.isFinite(p.value)).sort((a, b) => a.value - b.value);
  const below = [...sorted].reverse().find((p) => p.value < target);
  const above = sorted.find((p) => p.value > target);
  const nearest = [below?.customerPrice, above?.customerPrice].filter(Boolean).join(', ');
  throw new AscApiError(
    `${normalizePrice(price)} is not an available Apple price point for ${what} in ` +
      `${territory}${nearest ? `; nearest available: ${nearest}` : ''}. Apple only allows ` +
      `prices from its fixed tiers.`,
    0
  );
}

/** The in-app purchase matching a product ID or reference name. */
async function resolveIap(
  http: AscHttpClient,
  appId: string,
  wanted: string,
  /** A price write must not land on a near-miss: no substring fallback, and a name two IAPs share is refused. */
  exactOnly = false
): Promise<{ id: string; name: string; productId: string }> {
  const basePath = `/v1/apps/${encodeURIComponent(appId)}/inAppPurchasesV2`;
  const trimmed = wanted.trim();
  const needle = trimmed.toLowerCase();
  const mapIap = (i: any) => ({
    id: String(i.id),
    name: String(i.attributes?.name ?? ''),
    productId: String(i.attributes?.productId ?? ''),
  });

  if (trimmed) {
    const byProductRes = await http.collect<any>(basePath, { 'filter[productId]': trimmed, limit: 200 }, 1);
    const byProduct = byProductRes.items.map(mapIap).filter((i) => i.productId.toLowerCase() === needle);
    if (byProduct.length === 1) return byProduct[0];
    if (byProduct.length > 1) {
      if (exactOnly) {
        throw new AscApiError(
          `"${wanted}" names ${byProduct.length} in-app purchases (${byProduct.map((i) => i.productId).join(', ')}); use the exact product ID.`,
          0
        );
      }
      return byProduct[0];
    }

    const byNameRes = await http.collect<any>(basePath, { 'filter[name]': trimmed, limit: 200 }, 1);
    const byName = byNameRes.items.map(mapIap).filter((i) => i.name.toLowerCase() === needle);
    if (byName.length === 1) return byName[0];
    if (byName.length > 1) {
      if (exactOnly) {
        throw new AscApiError(
          `"${wanted}" names ${byName.length} in-app purchases (${byName.map((i) => i.productId).join(', ')}); use the exact product ID.`,
          0
        );
      }
      return byName[0];
    }
  }

  const { items, hasMore } = await http.collect<any>(
    basePath,
    { limit: 200 },
    5
  );
  const iaps = items.map(mapIap);
  const exact = iaps.find((i) => i.productId.toLowerCase() === needle) ??
    iaps.find((i) => i.name.toLowerCase() === needle);
  if (hasMore && !exact) {
    throw new AscApiError('IAP lookup reached its 5-page limit; use the IAP ID or exact product ID.', 0);
  }
  if (exactOnly) {
    const byProduct = iaps.filter((i) => i.productId.toLowerCase() === needle);
    const hits = byProduct.length ? byProduct : iaps.filter((i) => i.name.toLowerCase() === needle);
    if (hits.length > 1) {
      throw new AscApiError(
        `"${wanted}" names ${hits.length} in-app purchases (${hits.map((i) => i.productId).join(', ')}); use the exact product ID.`,
        0
      );
    }
    if (!hits.length) {
      throw new AscApiError(
        `No in-app purchase with product ID or name exactly "${wanted}" in this app. Available: ` +
          `${iaps.map((i) => `${i.productId} ("${i.name}")`).join(', ') || 'none'}.`,
        0
      );
    }
    return hits[0];
  }
  const match = exact ??
    iaps.find((i) => i.productId.toLowerCase().includes(needle)) ??
    iaps.find((i) => i.name.toLowerCase().includes(needle));
  if (!match) {
    throw new AscApiError(
      `No in-app purchase matching "${wanted}" in this app. Available: ` +
        `${iaps.map((i) => `${i.productId} ("${i.name}")`).join(', ') || 'none'}.`,
      0
    );
  }
  return match;
}

/** `iap` alone is an IAP ID; with an app it is a product ID or name inside it. */
async function resolveIapTarget(
  http: AscHttpClient,
  iap: string,
  app?: { id: string },
  exactOnly = false
): Promise<{ id: string; product: string }> {
  const wanted = iap.trim();
  if (app) {
    const resolved = await resolveIap(http, app.id, wanted, exactOnly);
    return { id: resolved.id, product: resolved.productId || resolved.name };
  }
  const res: any = await http.get(`/v2/inAppPurchases/${encodeURIComponent(wanted)}`);
  if (!res?.data) throw new AscApiError(`No in-app purchase with ID ${wanted}. For a product ID, provide "app" too.`, 0);
  return {
    id: String(res.data.id),
    product: String(res.data.attributes?.productId ?? res.data.attributes?.name ?? wanted),
  };
}

/**
 * A schedule write covers every territory in one request, so the "included"
 * price is the anchor and `baseTerritory` tells Apple what to derive from.
 * Apple's own model: territories absent from `manualPrices` follow the base.
 */
function scheduleBody(
  kind: 'app' | 'iap',
  productId: string,
  territory: string,
  pricePointId: string,
  startDate?: string
): unknown {
  const isApp = kind === 'app';
  const priceType = isApp ? 'appPrices' : 'inAppPurchasePrices';
  const pointType = isApp ? 'appPricePoints' : 'inAppPurchasePricePoints';
  const owner = isApp ? 'app' : 'inAppPurchase';
  const ownerType = isApp ? 'apps' : 'inAppPurchases';
  // A client-supplied placeholder id, which is how JSON:API links a resource
  // being created in the same request. Apple replaces it.
  const ref = '${price-anchor}';

  return {
    data: {
      type: isApp ? 'appPriceSchedules' : 'inAppPurchasePriceSchedules',
      relationships: {
        [owner]: { data: { type: ownerType, id: productId } },
        baseTerritory: { data: { type: 'territories', id: territory } },
        manualPrices: { data: [{ type: priceType, id: ref }] },
      },
    },
    included: [
      {
        type: priceType,
        id: ref,
        attributes: { startDate: startDate ?? null, endDate: null },
        relationships: {
          ...(isApp ? {} : { inAppPurchaseV2: { data: { type: ownerType, id: productId } } }),
          [isApp ? 'appPricePoint' : 'inAppPurchasePricePoint']: {
            data: { type: pointType, id: pricePointId },
          },
        },
      },
    ],
  };
}

async function equalizePrice(
  args: Record<string, unknown>,
  ctx: PricingContext
): Promise<unknown> {
  for (const field of ['app', 'product_type', 'territory', 'price'] as const) {
    if (!args[field] || typeof args[field] !== 'string') {
      throw new AscApiError(`"${field}" is required.`, 0);
    }
  }
  const kind = String(args.product_type);
  if (!['app', 'subscription', 'in_app_purchase'].includes(kind)) {
    throw new AscApiError(
      `"${kind}" is not a product type. One of: app, subscription, in_app_purchase.`,
      0
    );
  }
  if (kind !== 'app' && (!args.product || typeof args.product !== 'string')) {
    throw new AscApiError(`"product" is required when product_type is "${kind}".`, 0);
  }
  const territory = String(args.territory).trim().toUpperCase();
  if (territory.length !== 3) {
    throw new AscApiError(
      `"${args.territory}" is not a territory code. Apple wants three letters (ISO-3166 ` +
        `alpha-3): USA, TUR, DEU — not US, TR, DE.`,
      0
    );
  }
  // Subscriptions are the only type with existing subscribers to move, and the
  // decision is theirs to surface — same rule as the single-territory macro,
  // except here it lands in every country at once.
  if (kind === 'subscription' && typeof args.preserve_current_price !== 'boolean') {
    throw new AscApiError(
      '"preserve_current_price" is required for subscriptions: true keeps existing ' +
        'subscribers on their current price, false moves them to the new one in every ' +
        'country. Ask the user which they want.',
      0
    );
  }

  const app = await resolveApp(ctx.http, String(args.app));
  const startDate = args.start_date ? String(args.start_date) : undefined;
  const price = normalizePrice(String(args.price));

  if (kind === 'app' || kind === 'in_app_purchase') {
    const isApp = kind === 'app';
    const product = isApp
      ? { id: app.id, name: app.name, productId: app.name }
      : await resolveIap(ctx.http, app.id, String(args.product));
    const point = await findPricePoint(
      ctx.http,
      isApp
        ? `/v1/apps/${encodeURIComponent(app.id)}/appPricePoints`
        : `/v2/inAppPurchases/${encodeURIComponent(product.id)}/pricePoints`,
      territory,
      price,
      isApp ? 'this app' : `"${product.productId}"`
    );
    const body = scheduleBody(isApp ? 'app' : 'iap', product.id, territory, point.id, startDate);
    const resolved = {
      app: `${app.name} (${app.id})`,
      productType: kind,
      product: isApp ? app.name : `${product.name} (${product.productId})`,
      anchor: `${point.customerPrice} (${territory})`,
      writes: 1,
      note:
        'One schedule covers every territory: Apple derives the rest from the base ' +
        'territory, so no per-country price is sent.',
    };
    if (ctx.dryRun) {
      return {
        dryRun: true,
        note: 'Dry-run mode: fully resolved, nothing sent to Apple.',
        resolved,
        wouldSend: {
          method: 'POST',
          path: isApp ? '/v1/appPriceSchedules' : '/v1/inAppPurchasePriceSchedules',
          body,
        },
        risk: 'revenue',
      };
    }
    await ctx.http.post(isApp ? '/v1/appPriceSchedules' : '/v1/inAppPurchasePriceSchedules', body);
    return { ok: true, changed: resolved };
  }

  // --- subscriptions: no base territory, so one write per country -----------
  const sub = await resolveSubscription(ctx.http, app.id, String(args.product));
  const anchor = await findPricePoint(
    ctx.http,
    `/v1/subscriptions/${encodeURIComponent(sub.id)}/pricePoints`,
    territory,
    price,
    `"${sub.productId}"`
  );

  const { items } = await ctx.http.collect<any>(
    `/v1/subscriptionPricePoints/${encodeURIComponent(anchor.id)}/equalizations`,
    { limit: 200 },
    5
  );
  const derived = items
    .map((p: any) => ({
      pointId: String(p.id),
      territory: String(p.relationships?.territory?.data?.id ?? ''),
      customerPrice: String(p.attributes?.customerPrice ?? ''),
    }))
    .filter((p: { territory: string }) => p.territory && p.territory !== territory)
    // setup_subscription sells in named countries only, and a price elsewhere is refused.
    .filter((p: { territory: string }) => !Array.isArray(args.only_territories) || (args.only_territories as string[]).includes(p.territory));

  // The anchor goes first, deliberately. If a later write fails, the country
  // the user actually named is already set rather than left behind.
  const plan = [
    { pointId: anchor.id, territory, customerPrice: anchor.customerPrice },
    ...derived,
  ];

  // A repeat resumes: a run the client gave up on must make progress next
  // time, not rewrite the same countries until the timeout cuts it off again.
  const inPlace = await subscriptionPricesInPlace(ctx.http, sub.id, startDate, new Date().toISOString().slice(0, 10));
  const todo = plan.filter((row) => !inPlace.has(`${row.territory}|${row.pointId}`));

  const resolved = {
    app: `${app.name} (${app.id})`,
    productType: kind,
    product: `${sub.name} (${sub.productId})`,
    anchor: `${anchor.customerPrice} (${territory})`,
    preserveCurrentPrice: args.preserve_current_price,
    ...(startDate ? { startDate } : {}),
    countries: plan.length,
    alreadyThere: plan.length - todo.length,
    writes: todo.length,
  };

  const bodyFor = (row: { pointId: string }) => ({
    data: {
      type: 'subscriptionPrices',
      attributes: {
        preserveCurrentPrice: args.preserve_current_price,
        ...(startDate ? { startDate } : {}),
      },
      relationships: {
        subscription: { data: { type: 'subscriptions', id: sub.id } },
        subscriptionPricePoint: { data: { type: 'subscriptionPricePoints', id: row.pointId } },
      },
    },
  });

  if (ctx.dryRun) {
    return {
      dryRun: true,
      note:
        `Dry-run mode: fully resolved, nothing sent to Apple. This would be ` +
        `${todo.length} separate writes — subscriptions have no base territory.`,
      resolved,
      derivedPrices: plan.map((p) => `${p.territory}: ${p.customerPrice}`),
      wouldSend: { method: 'POST', path: '/v1/subscriptionPrices', body: bodyFor(plan[0]) },
      risk: 'revenue',
    };
  }

  // Sequential, and it stops at the first failure. Carrying on would spread an
  // unknown state across the remaining countries; stopping leaves a partial one
  // that the result below names exactly, so it can be resumed or reverted.
  const written: string[] = [];
  const deadline = Date.now() + EQUALIZE_BUDGET_MS;
  for (const row of todo) {
    if (Date.now() > deadline) {
      return {
        ok: true,
        finished: false,
        changed: { ...resolved, writes: written.length },
        written,
        remaining: todo.length - written.length,
        note:
          `Set ${written.length} countries and stopped before the client's timeout; ` +
          `${todo.length - written.length} remain. Call again with the same arguments: ` +
          `countries that already carry this price are skipped, so it carries on from here.`,
      };
    }
    try {
      await ctx.http.post('/v1/subscriptionPrices', bodyFor(row));
      written.push(row.territory);
    } catch (err) {
      return {
        ok: false,
        partial: true,
        changed: { ...resolved, writes: written.length },
        written,
        failedAt: row.territory,
        remaining: todo.length - written.length,
        error: (err as Error).message,
        ...(err instanceof AscApiError ? { status: err.status, requestId: err.requestId } : {}),
        note:
          `Stopped at ${row.territory}. The ${written.length} listed above are set; the ` +
          `remaining ${todo.length - written.length} are unchanged. Fix the cause and run ` +
          `again — countries that already carry this price are skipped.`,
      };
    }
  }

  return {
    ok: true,
    changed: resolved,
    written: written.length,
    note:
      (todo.length ? '' : 'Every country already carried this price; nothing was sent. ') +
      'Apple applies each change on its own schedule; check with ' +
      'pricing__get_subscription_price (omit the territory) to see them worldwide.',
  };
}

/**
 * A win-back, promotional or retention offer, priced in every country in one request.
 *
 * Both create endpoints take the offer and all of its per-territory prices in
 * one body, and Apple accepts or rejects it whole — unlike subscription prices,
 * there is no partial state to report. Apple also refuses to change an offer's
 * countries or prices afterwards, so the one thing this must never do is send a
 * body that silently leaves a market out. The territory set is therefore the
 * subscription's own availability, and every one of those countries has to come
 * back from the equalizations, or nothing is sent.
 *
 * Introductory offers are the exception Apple forces: one request per country,
 * so they cannot be all-or-nothing. Everything that can fail is therefore
 * checked before the first write (prices, existing offers, sale countries),
 * the writes stop at the first failure, and a repeat of the same call skips the
 * countries that already carry the identical offer — so it resumes rather than
 * duplicates. `undo` deletes exactly those identical offers.
 */
const OFFER_DURATIONS = ['THREE_DAYS', 'ONE_WEEK', 'TWO_WEEKS', 'ONE_MONTH', 'TWO_MONTHS', 'THREE_MONTHS', 'SIX_MONTHS', 'ONE_YEAR'];
const OFFER_MODES = ['PAY_AS_YOU_GO', 'PAY_UP_FRONT', 'FREE_TRIAL'];

async function createOffer(args: Record<string, unknown>, ctx: PricingContext): Promise<unknown> {
  const winBack = args.offer_type === 'win_back';
  const intro = args.offer_type === 'introductory';
  const retention = args.offer_type === 'retention';
  if (!winBack && !intro && !retention && args.offer_type !== 'promotional') {
    throw new AscApiError(`"${args.offer_type ?? ''}" is not an offer type. One of: win_back, promotional, introductory, retention.`, 0);
  }
  // Introductory offers carry no name or identifier at Apple.
  const required = intro
    ? (['app', 'subscription', 'offer_mode', 'duration'] as const)
    : (['app', 'subscription', 'name', 'offer_id', 'offer_mode', 'duration'] as const);
  for (const field of required) {
    if (typeof args[field] !== 'string' || !String(args[field]).trim()) {
      throw new AscApiError(`"${field}" is required.`, 0);
    }
  }
  if (args.undo !== undefined && (typeof args.undo !== 'boolean' || (args.undo && !intro))) {
    throw new AscApiError('"undo" is true or false, and only for introductory offers.', 0);
  }
  const mode = String(args.offer_mode);
  if (!OFFER_MODES.includes(mode)) {
    throw new AscApiError(`"${mode}" is not an offer mode. One of: ${OFFER_MODES.join(', ')}.`, 0);
  }
  const duration = String(args.duration);
  if (!OFFER_DURATIONS.includes(duration)) {
    throw new AscApiError(`"${duration}" is not an offer duration. One of: ${OFFER_DURATIONS.join(', ')}.`, 0);
  }
  const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
  if (!isCount(args.periods) || (args.periods as number) < 1) {
    throw new AscApiError('"periods" is required: a whole number, 1 or more.', 0);
  }
  const free = mode === 'FREE_TRIAL';
  if (free && (args.territory || args.price)) {
    throw new AscApiError('A FREE_TRIAL offer has no price: leave "territory" and "price" out.', 0);
  }
  const anchorTerritory = free ? '' : String(args.territory ?? '').trim().toUpperCase();
  if (!free) {
    if (!/^[A-Z]{3}$/.test(anchorTerritory)) {
      throw new AscApiError(
        '"territory" is required for a paid offer: three letters (ISO-3166 alpha-3) such as TUR, USA, DEU.',
        0
      );
    }
    if (typeof args.price !== 'string' || !args.price.trim()) {
      throw new AscApiError('"price" is required for a paid offer, e.g. "29.99".', 0);
    }
  }
  const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  if (winBack) {
    for (const field of ['eligibility_paid_months', 'eligibility_last_subscribed_min_months', 'eligibility_last_subscribed_max_months'] as const) {
      if (!isCount(args[field])) throw new AscApiError(`"${field}" is required for a win-back offer: a whole number of months.`, 0);
    }
    if (args.eligibility_wait_months !== undefined && !isCount(args.eligibility_wait_months)) {
      throw new AscApiError('"eligibility_wait_months" must be a whole number of months.', 0);
    }
    if (!isDate(args.start_date)) throw new AscApiError('"start_date" is required for a win-back offer (YYYY-MM-DD).', 0);
    if (args.end_date !== undefined && !isDate(args.end_date)) throw new AscApiError('"end_date" must be YYYY-MM-DD.', 0);
    if (args.priority !== undefined && args.priority !== 'HIGH' && args.priority !== 'NORMAL') {
      throw new AscApiError('"priority" is HIGH or NORMAL.', 0);
    }
  } else if (retention) {
    if (!isCount(args.eligibility_paid_months)) {
      throw new AscApiError('"eligibility_paid_months" is required for a retention offer: a whole number of months.', 0);
    }
    if (args.eligibility_wait_months !== undefined && !isCount(args.eligibility_wait_months)) {
      throw new AscApiError('"eligibility_wait_months" must be a whole number of months.', 0);
    }
  } else if (intro) {
    for (const field of ['start_date', 'end_date'] as const) {
      if (args[field] !== undefined && !isDate(args[field])) throw new AscApiError(`"${field}" must be YYYY-MM-DD.`, 0);
    }
  }

  const app = await resolveApp(ctx.http, String(args.app));
  const sub = await resolveSubscription(ctx.http, app.id, String(args.subscription));

  // Where the subscription is sold, with each country's currency: every plan
  // availability's countries (API 4.5), else the single availability Apple
  // deprecated, which a subscription set up before plans may still carry.
  const countriesAt = async (path: string) => {
    const sold = await ctx.http.collect<any>(path, { limit: 200 }, 5);
    if (sold.hasMore) throw new AscApiError('Apple returned more sale countries than could be read; nothing was sent.', 0);
    return sold.items as any[];
  };
  const plans = await ctx.http.collect<any>(`/v1/subscriptions/${encodeURIComponent(sub.id)}/planAvailabilities`, { limit: 200 }, 5);
  if (plans.hasMore) throw new AscApiError('Apple returned more plan availabilities than could be read; nothing was sent.', 0);
  const sold: any[] = [];
  for (const plan of plans.items) {
    sold.push(...await countriesAt(`/v1/subscriptionPlanAvailabilities/${encodeURIComponent(String(plan.id))}/availableTerritories`));
  }
  if (!plans.items.length) {
    let availabilityId: string | undefined;
    try {
      const availability: any = await ctx.http.get(`/v1/subscriptions/${encodeURIComponent(sub.id)}/subscriptionAvailability`);
      availabilityId = availability?.data?.id;
    } catch (err) {
      if (!(err instanceof AscApiError && (err.status === 404 || err.status === 410))) throw err;
    }
    if (!availabilityId) {
      throw new AscApiError(`"${sub.productId}" has no availability set, so there is no country to price the offer in.`, 0);
    }
    sold.push(...await countriesAt(`/v1/subscriptionAvailabilities/${encodeURIComponent(availabilityId)}/availableTerritories`));
  }
  const currency = new Map<string, string>(sold.map((t: any) => [String(t.id), String(t.attributes?.currency ?? '')]));
  if (!currency.size) throw new AscApiError(`"${sub.productId}" is not sold in any country; nothing was sent.`, 0);

  const points = new Map<string, PricePoint>();
  if (!free) {
    if (!currency.has(anchorTerritory)) {
      throw new AscApiError(`"${sub.productId}" is not sold in ${anchorTerritory}; anchor the offer in a country it is sold in.`, 0);
    }
    const anchor = await findPricePoint(
      ctx.http,
      `/v1/subscriptions/${encodeURIComponent(sub.id)}/pricePoints`,
      anchorTerritory,
      normalizePrice(String(args.price)),
      `"${sub.productId}"`
    );
    const eq = await ctx.http.collect<any>(
      `/v1/subscriptionPricePoints/${encodeURIComponent(anchor.id)}/equalizations`,
      { limit: 200 },
      5
    );
    if (eq.hasMore) throw new AscApiError('Apple returned more equalized prices than could be read; nothing was sent.', 0);
    for (const p of eq.items) {
      const code = String(p.relationships?.territory?.data?.id ?? '');
      if (code) points.set(code, { id: String(p.id), customerPrice: String(p.attributes?.customerPrice ?? '') });
    }
    points.set(anchorTerritory, anchor);
    const missing = [...currency.keys()].filter((code) => !points.get(code)?.customerPrice);
    if (missing.length) {
      throw new AscApiError(
        `Apple has no equalized price for ${missing.length} of the ${currency.size} countries ` +
          `"${sub.productId}" is sold in (${missing.join(', ')}). Nothing was sent` +
          (intro
            ? '.'
            : `: Apple does not allow an offer's countries to be added later, so an offer without them would stay that way.`),
        0
      );
    }
  }

  const territories = [...currency.keys()].sort();
  if (intro) return introductoryOffers(args, ctx, { app, sub, territories, currency, points, free, anchorTerritory, mode, duration });
  const priceType = winBack ? 'winBackOfferPrices' : retention ? 'retentionOfferPrices' : 'subscriptionPromotionalOfferPrices';
  // Client-supplied placeholder ids: JSON:API's way of linking resources created in the same request.
  const ref = (code: string) => `\${price-${code}}`;
  const body = {
    data: {
      type: winBack ? 'winBackOffers' : retention ? 'retentionOffers' : 'subscriptionPromotionalOffers',
      attributes: retention
        ? {
            referenceName: String(args.name),
            offerId: String(args.offer_id),
            duration,
            offerMode: mode,
            periodCount: args.periods,
            customerEligibilityPaidSubscriptionDurationInMonths: args.eligibility_paid_months,
            ...(args.eligibility_wait_months !== undefined
              ? { customerEligibilityWaitBetweenOffersInMonths: args.eligibility_wait_months }
              : {}),
          }
        : winBack
        ? {
            referenceName: String(args.name),
            offerId: String(args.offer_id),
            duration,
            offerMode: mode,
            periodCount: args.periods,
            customerEligibilityPaidSubscriptionDurationInMonths: args.eligibility_paid_months,
            customerEligibilityTimeSinceLastSubscribedInMonths: {
              minimum: args.eligibility_last_subscribed_min_months,
              maximum: args.eligibility_last_subscribed_max_months,
            },
            ...(args.eligibility_wait_months !== undefined
              ? { customerEligibilityWaitBetweenOffersInMonths: args.eligibility_wait_months }
              : {}),
            startDate: String(args.start_date),
            ...(args.end_date ? { endDate: String(args.end_date) } : {}),
            priority: args.priority ?? 'NORMAL',
          }
        : {
            name: String(args.name),
            offerCode: String(args.offer_id),
            duration,
            offerMode: mode,
            numberOfPeriods: args.periods,
          },
      relationships: {
        subscription: { data: { type: 'subscriptions', id: sub.id } },
        prices: { data: territories.map((code) => ({ type: priceType, id: ref(code) })) },
      },
    },
    included: territories.map((code) => ({
      type: priceType,
      id: ref(code),
      relationships: {
        territory: { data: { type: 'territories', id: code } },
        ...(free ? {} : { subscriptionPricePoint: { data: { type: 'subscriptionPricePoints', id: points.get(code)!.id } } }),
      },
    })),
  };
  const path = winBack ? '/v1/winBackOffers' : retention ? '/v1/retentionOffers' : '/v1/subscriptionPromotionalOffers';

  const resolved = {
    app: `${app.name} (${app.id})`,
    subscription: `${sub.name} (${sub.productId})`,
    offer: `${String(args.offer_type)} "${String(args.name)}" (${String(args.offer_id)})`,
    terms: `${mode}, ${String(args.periods)} × ${duration}`,
    anchor: free ? 'free' : `${points.get(anchorTerritory)!.customerPrice} (${anchorTerritory})`,
    countries: territories.length,
    writes: 1,
  };
  const prices = territories.map((code) =>
    free ? `${code}: free` : `${code}: ${points.get(code)!.customerPrice} ${currency.get(code)}`
  );

  if (ctx.dryRun) {
    return {
      dryRun: true,
      note: `Dry-run mode: fully resolved, nothing sent to Apple. This would be one request carrying ${territories.length} country prices.`,
      resolved,
      prices,
      // The full body repeats a price per country, twice; the first is enough to check its shape.
      wouldSend: {
        method: 'POST',
        path,
        body: {
          data: {
            ...body.data,
            relationships: { ...body.data.relationships, prices: { data: body.data.relationships.prices.data.slice(0, 1) } },
          },
          included: body.included.slice(0, 1),
        },
        includedCount: body.included.length,
      },
      risk: 'revenue',
    };
  }

  const res: any = await ctx.http.post(path, body);
  return {
    ok: true,
    created: { id: res?.data?.id ?? null, ...resolved },
    prices,
    note:
      'Apple created the offer with every country listed. Its countries and prices cannot be changed later.' +
      (retention ? ' Subscribers see it only once a retention message carries it for this subscription.' : ''),
  };
}

interface IntroPlan {
  app: { id: string; name: string };
  sub: Subscription;
  territories: string[];
  currency: Map<string, string>;
  points: Map<string, PricePoint>;
  free: boolean;
  anchorTerritory: string;
  mode: string;
  duration: string;
}

/** Whether [start, end) ranges meet; an open start is "already running", an open end "forever". */
function rangesOverlap(aStart: string | null, aEnd: string | null, bStart: string | null, bEnd: string | null, today: string): boolean {
  const s1 = aStart ?? '0000-00-00';
  const e1 = aEnd ?? '9999-12-31';
  const s2 = bStart ?? today;
  const e2 = bEnd ?? '9999-12-31';
  return s1 < e2 && s2 < e1;
}

async function introductoryOffers(args: Record<string, unknown>, ctx: PricingContext, plan: IntroPlan): Promise<unknown> {
  const { app, sub, territories, currency, points, free, anchorTerritory, mode, duration } = plan;
  const startDate = args.start_date ? String(args.start_date) : null;
  const endDate = args.end_date ? String(args.end_date) : null;
  const undo = args.undo === true;

  const existing = await ctx.http.collect<any>(
    `/v1/subscriptions/${encodeURIComponent(sub.id)}/introductoryOffers`,
    { limit: 200 },
    10
  );
  if (existing.hasMore) {
    throw new AscApiError('Apple returned more introductory offers than could be read; nothing was sent.', 0);
  }
  const today = new Date().toISOString().slice(0, 10);
  const wanted = new Set(territories);
  // The same offer means every term and the price point match; anything else
  // running in that country at the same time is in the way, because Apple
  // allows one introductory offer per country at a time.
  const same = new Map<string, string>();
  const conflicts: string[] = [];
  for (const o of existing.items) {
    const code = String(o.relationships?.territory?.data?.id ?? '');
    if (!wanted.has(code)) continue;
    const a = o.attributes ?? {};
    const point = o.relationships?.subscriptionPricePoint?.data?.id ?? null;
    // Apple stamps "start now" as the day it was created, so with no start date
    // asked for, any start up to today is the same offer.
    const sameStart = startDate === null ? !a.startDate || a.startDate <= today : a.startDate === startDate;
    const identical =
      a.duration === duration &&
      a.offerMode === mode &&
      a.numberOfPeriods === args.periods &&
      sameStart &&
      (a.endDate ?? null) === endDate &&
      point === (free ? null : points.get(code)!.id);
    if (identical) same.set(code, String(o.id));
    else if (rangesOverlap(a.startDate ?? null, a.endDate ?? null, startDate, endDate, today)) conflicts.push(code);
  }

  const resolved = {
    app: `${app.name} (${app.id})`,
    subscription: `${sub.name} (${sub.productId})`,
    offer: 'introductory',
    terms: `${mode}, ${String(args.periods)} × ${duration}`,
    anchor: free ? 'free' : `${points.get(anchorTerritory)!.customerPrice} (${anchorTerritory})`,
    ...(startDate ? { startDate } : {}),
    ...(endDate ? { endDate } : {}),
    countries: territories.length,
  };
  const priceOf = (code: string) => (free ? 'free' : `${points.get(code)!.customerPrice} ${currency.get(code)}`);

  if (undo) {
    const targets = territories.filter((code) => same.has(code));
    if (ctx.dryRun) {
      return {
        dryRun: true,
        note: `Dry-run mode: nothing sent to Apple. This would be ${targets.length} separate deletions, one per country.`,
        resolved: { ...resolved, deletes: targets.length },
        wouldDelete: targets.map((code) => `${code}: ${priceOf(code)}`),
        risk: 'revenue',
      };
    }
    const deleted: string[] = [];
    for (const code of targets) {
      try {
        await ctx.http.delete(`/v1/subscriptionIntroductoryOffers/${encodeURIComponent(same.get(code)!)}`);
        deleted.push(code);
      } catch (err) {
        return {
          ok: false,
          partial: true,
          deleted,
          failedAt: code,
          remaining: targets.length - deleted.length,
          error: (err as Error).message,
          note: `Stopped at ${code}. The ${deleted.length} listed are gone; run the same call again to take back the rest.`,
        };
      }
    }
    return {
      ok: true,
      resolved,
      deleted: deleted.length,
      note: deleted.length
        ? 'Every country\'s copy of this introductory offer is gone.'
        : 'No country carries this exact introductory offer; nothing was deleted.',
    };
  }

  if (conflicts.length) {
    throw new AscApiError(
      `${conflicts.length} of the ${territories.length} countries already have a different introductory offer ` +
        `in that period (${conflicts.sort().join(', ')}). Apple allows one at a time in a country. Nothing was sent.`,
      0
    );
  }

  const todo = territories.filter((code) => !same.has(code));
  const bodyFor = (code: string) => ({
    data: {
      type: 'subscriptionIntroductoryOffers',
      attributes: {
        duration,
        offerMode: mode,
        numberOfPeriods: args.periods,
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      },
      relationships: {
        subscription: { data: { type: 'subscriptions', id: sub.id } },
        territory: { data: { type: 'territories', id: code } },
        ...(free ? {} : { subscriptionPricePoint: { data: { type: 'subscriptionPricePoints', id: points.get(code)!.id } } }),
      },
    },
  });
  const afterwards = 'After creation Apple allows only the end date of an introductory offer to change.';

  if (ctx.dryRun) {
    return {
      dryRun: true,
      note:
        `Dry-run mode: fully resolved, nothing sent to Apple. This would be ${todo.length} separate writes, ` +
        `one per country — Apple takes introductory offers one country at a time.`,
      resolved: { ...resolved, alreadyThere: same.size, writes: todo.length },
      prices: territories.map((code) => `${code}: ${priceOf(code)}${same.has(code) ? ' (already there)' : ''}`),
      ...(todo.length ? { wouldSend: { method: 'POST', path: '/v1/subscriptionIntroductoryOffers', body: bodyFor(todo[0]) } } : {}),
      risk: 'revenue',
    };
  }

  // Sequential, stopping at the first failure: carrying on would spread an
  // unknown state. What did land is named, and the same call resumes from it.
  const created: string[] = [];
  for (const code of todo) {
    try {
      await ctx.http.post('/v1/subscriptionIntroductoryOffers', bodyFor(code));
      created.push(code);
    } catch (err) {
      return {
        ok: false,
        partial: true,
        resolved,
        created,
        alreadyThere: same.size,
        failedAt: code,
        remaining: todo.length - created.length,
        error: (err as Error).message,
        note:
          `Stopped at ${code}. The ${created.length} listed are set; the remaining ` +
          `${todo.length - created.length} are not. Fix the cause and run the same call again: countries ` +
          `that already carry this offer are skipped. To take it back instead, run it with undo: true.`,
      };
    }
  }
  return {
    ok: true,
    resolved,
    created: created.length,
    alreadyThere: same.size,
    note: `${created.length ? 'Introductory offer set in every country.' : 'Every country already carried this offer; nothing was sent.'} ${afterwards}`,
  };
}

/**
 * One IAP price in one territory, without losing the rest of the schedule.
 *
 * Apple has no call that changes a single IAP price: `inAppPurchasePriceSchedules`
 * is created whole, and whatever the new schedule leaves out is gone. So the
 * current schedule is read in full first and every manual entry is carried into
 * the new one; only the named territory's entries are touched, by date:
 *
 *   starts on the new date       replaced by the new price
 *   starts after the new date    kept; the new price ends where it begins
 *   starts before and runs past  kept, ending on the new date
 *
 * A price already in effect is re-sent with no start date, which is how Apple
 * writes "from now". Anything that cannot be carried over exactly — a page the
 * reader could not reach, two prices in effect at once in one country — stops
 * the write, because sending the schedule anyway would delete what was missed.
 */
async function setIapPrice(args: Record<string, unknown>, ctx: PricingContext): Promise<unknown> {
  for (const field of ['iap', 'territory', 'price'] as const) {
    if (typeof args[field] !== 'string' || !String(args[field]).trim()) {
      throw new AscApiError(`"${field}" is required.`, 0);
    }
  }
  const territory = String(args.territory).trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(territory)) {
    throw new AscApiError('"territory" must be a three-letter country code such as TUR or USA.', 0);
  }
  const today = new Date().toISOString().slice(0, 10);
  let start: string | null = null;
  if (args.start_date !== undefined && args.start_date !== null && args.start_date !== '') {
    const wanted = String(args.start_date).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(wanted) || Number.isNaN(Date.parse(wanted))) {
      throw new AscApiError('"start_date" must be a date in YYYY-MM-DD form.', 0);
    }
    if (wanted < today) throw new AscApiError(`"start_date" ${wanted} is in the past.`, 0);
    start = wanted > today ? wanted : null;
  }

  const app = args.app ? await resolveApp(ctx.http, String(args.app)) : undefined;
  const iap = await resolveIapTarget(ctx.http, String(args.iap), app, true);

  let schedule: any;
  try {
    schedule = await ctx.http.get(`/v2/inAppPurchases/${encodeURIComponent(iap.id)}/iapPriceSchedule`, {
      include: 'baseTerritory',
    });
  } catch (err) {
    if (!(err instanceof AscApiError && err.status === 404)) throw err;
  }
  const read = schedule?.data?.id
    ? await readSchedulePrices(ctx.http, 'iap', String(schedule.data.id), undefined, true, true)
    : { prices: [] as Record<string, unknown>[] };
  if (read.truncated) {
    throw new AscApiError(
      `Refusing to write: the current price schedule could not be read completely (${read.truncated}) ` +
        'and Apple replaces the whole schedule, so the unread prices would be deleted. Nothing was changed.',
      0
    );
  }
  // Apple switches prices at each country's own midnight, not UTC's, so on the
  // day a manual price starts or ends some countries have crossed it and some
  // have not. Rewriting the schedule then would end or advance a price early
  // somewhere. A day either side of UTC covers every time zone.
  // ponytail: refuses for up to two days around each change; a per-territory clock would narrow it.
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const landing = read.prices.filter((p) =>
    p.source === 'manual' && [p.startDate, p.endDate].some((d) => d === today || d === tomorrow));
  if (landing.length) {
    throw new AscApiError(
      `Refusing to write: a manual price changes today or tomorrow in ` +
        `${[...new Set(landing.map((p) => String(p.territory)))].join(', ')}, and Apple applies that change ` +
        "at each country's own midnight. Rewriting the schedule now could end or start it early somewhere. " +
        'Try again after the change has taken effect everywhere. Nothing was changed.',
      0
    );
  }

  type Entry = { territory: string; customerPrice: string; pricePointId: string; startDate: string | null; endDate: string | null };
  // An entry that ended by today is history, not a price anyone pays.
  const manual: Entry[] = read.prices
    .filter((p) => p.source === 'manual' && !(p.endDate && String(p.endDate) <= today))
    .map((p) => ({
      territory: String(p.territory),
      customerPrice: String(p.customerPrice),
      pricePointId: String(p.pricePointId),
      // In effect already: Apple's way of saying so in a new schedule is no date.
      startDate: p.startDate && String(p.startDate) > today ? String(p.startDate) : null,
      endDate: p.endDate ? String(p.endDate) : null,
    }));
  const inEffect = new Map<string, number>();
  for (const e of manual.filter((m) => m.startDate === null)) {
    inEffect.set(e.territory, (inEffect.get(e.territory) ?? 0) + 1);
  }
  const clashing = [...inEffect].filter(([, n]) => n > 1).map(([t]) => t);
  if (clashing.length) {
    throw new AscApiError(
      `Refusing to write: ${clashing.join(', ')} has more than one manual price in effect today, ` +
        'which a new schedule cannot carry over exactly. Nothing was changed.',
      0
    );
  }

  const readBase = schedule?.data?.relationships?.baseTerritory?.data?.id;
  if (manual.length && !readBase) {
    throw new AscApiError(
      'Refusing to write: Apple did not return this schedule\'s base territory, and a new ' +
        'schedule has to name it. Nothing was changed.',
      0
    );
  }
  if (!manual.length && start) {
    throw new AscApiError(
      'This in-app purchase has no manual price yet, so its first price has to start now. ' +
        'Omit "start_date".',
      0
    );
  }
  const baseTerritory = String(readBase ?? territory);

  const point = await findPricePoint(
    ctx.http,
    `/v2/inAppPurchases/${encodeURIComponent(iap.id)}/pricePoints`,
    territory,
    String(args.price),
    `"${iap.product}"`
  );

  const after: Entry[] = [];
  const row = (e: Entry, oldPrice: string | null, change: string) => ({
    territory: e.territory,
    country: TERRITORY_NAMES[e.territory] ?? null,
    oldPrice,
    newPrice: e.customerPrice,
    startDate: e.startDate,
    endDate: e.endDate,
    change,
  });
  const diff: ReturnType<typeof row>[] = [];
  let replaced: Entry | undefined;
  let cut: Entry | undefined;
  let nextStart: string | null = null;
  for (const e of manual) {
    if (e.territory !== territory) {
      after.push(e);
      diff.push(row(e, e.customerPrice, 'unchanged'));
    } else if (e.startDate === start) {
      replaced = e;
    } else if (e.startDate !== null && (start === null || e.startDate > start)) {
      after.push(e);
      diff.push(row(e, e.customerPrice, 'unchanged'));
      if (nextStart === null || e.startDate < nextStart) nextStart = e.startDate;
    } else if (start !== null && (e.endDate === null || e.endDate > start)) {
      cut = e;
      const ended = { ...e, endDate: start };
      after.push(ended);
      diff.push(row(ended, e.customerPrice, `now ends ${start} (was ${e.endDate ?? 'open-ended'})`));
    } else {
      after.push(e);
      diff.push(row(e, e.customerPrice, 'unchanged'));
    }
  }
  const automaticNow = read.prices.find(
    (p) => p.source === 'automatic' && p.territory === territory && p.status === 'current'
  );
  const added: Entry = {
    territory,
    customerPrice: point.customerPrice,
    pricePointId: point.id,
    startDate: start,
    // Takes over the slot of what it overrides, and stops where the next
    // scheduled change in this territory begins.
    endDate: [nextStart, (replaced ?? cut)?.endDate ?? null]
      .filter((d): d is string => d !== null)
      .sort()[0] ?? null,
  };
  after.push(added);
  diff.push(row(
    added,
    replaced?.customerPrice ?? cut?.customerPrice ?? (automaticNow ? String(automaticNow.customerPrice) : null),
    replaced ? 'replaced' : 'added'
  ));
  const order = (a: { territory: string; startDate: string | null }, b: { territory: string; startDate: string | null }) =>
    a.territory.localeCompare(b.territory) || (a.startDate ?? '').localeCompare(b.startDate ?? '');
  after.sort(order);
  diff.sort(order);

  const refs = after.map((_, i) => `\${price-${i + 1}}`);
  const body = {
    data: {
      type: 'inAppPurchasePriceSchedules',
      relationships: {
        inAppPurchase: { data: { type: 'inAppPurchases', id: iap.id } },
        baseTerritory: { data: { type: 'territories', id: baseTerritory } },
        manualPrices: { data: refs.map((id) => ({ type: 'inAppPurchasePrices', id })) },
      },
    },
    included: after.map((e, i) => ({
      type: 'inAppPurchasePrices',
      id: refs[i],
      attributes: { startDate: e.startDate, endDate: e.endDate },
      relationships: {
        inAppPurchaseV2: { data: { type: 'inAppPurchases', id: iap.id } },
        inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: e.pricePointId } },
      },
    })),
  };

  const automaticCountries = new Set(
    read.prices.filter((p) => p.source === 'automatic').map((p) => String(p.territory))
  ).size;
  const warning = !manual.length
    ? `This in-app purchase has no manual price yet: ${territory} becomes its base territory, and ` +
      'Apple derives the price in every other country from it.'
    : territory === baseTerritory
      ? `${territory} is this in-app purchase's base territory. Apple derives the automatic price ` +
        `in every country without a manual price from it, so those change too ` +
        `(${automaticCountries} countr${automaticCountries === 1 ? 'y' : 'ies'} automatic today).`
      : undefined;

  const resolved = {
    ...(app ? { app: `${app.name} (${app.id})` } : {}),
    iap: `${iap.product} (${iap.id})`,
    price: `${point.customerPrice} (${territory})`,
    startDate: start ?? 'as soon as possible',
    baseTerritory,
    manualPrices: after.length,
  };

  if (ctx.dryRun) {
    return {
      dryRun: true,
      note:
        'Dry-run mode: the new schedule was fully resolved but NOT sent to Apple. Apple ' +
        'replaces the whole schedule, so every manual price below is part of the write.',
      resolved,
      diff,
      ...(warning ? { warning } : {}),
      wouldSend: { method: 'POST', path: '/v1/inAppPurchasePriceSchedules', body },
      risk: 'revenue',
    };
  }

  await ctx.http.post('/v1/inAppPurchasePriceSchedules', body);
  return {
    ok: true,
    changed: resolved,
    diff,
    ...(warning ? { warning } : {}),
    note: 'Price schedule replaced. Check pricing__get_iap_price to see current and scheduled prices.',
  };
}

const SUBSCRIPTION_PERIODS = ['ONE_WEEK', 'ONE_MONTH', 'TWO_MONTHS', 'THREE_MONTHS', 'SIX_MONTHS', 'ONE_YEAR'];

/**
 * Group, subscription, its first version, localizations, availability and price
 * in one call — the seven-write chain a new subscription takes in the v2 model.
 *
 * An existing group is reused and never edited: its versions and localizations
 * belong to whatever is already live. A new subscription's version is created
 * only when Apple did not create one, because a draft version cannot be deleted
 * and a second one blocks the first. Availability uses the UPFRONT plan, the
 * standard one; the monthly-with-commitment plan depends on it and is left to
 * sub_plan_avails__create.
 */
async function createSubscription(args: Record<string, unknown>, ctx: PricingContext): Promise<unknown> {
  for (const field of ['app', 'group', 'product_id', 'name', 'period', 'territory', 'price'] as const) {
    if (typeof args[field] !== 'string' || !String(args[field]).trim()) throw new AscApiError(`"${field}" is required.`, 0);
  }
  const period = String(args.period);
  if (!SUBSCRIPTION_PERIODS.includes(period)) {
    throw new AscApiError(`"${period}" is not a period. One of: ${SUBSCRIPTION_PERIODS.join(', ')}.`, 0);
  }
  const locs = Array.isArray(args.localizations) ? args.localizations as Array<Record<string, unknown>> : [];
  if (!locs.length || locs.some((l) => ['locale', 'name', 'description'].some((f) => typeof l?.[f] !== 'string' || !String(l[f]).trim()))) {
    throw new AscApiError('"localizations" needs at least one entry, each with locale, name and description.', 0);
  }
  const territories = Array.isArray(args.territories) ? (args.territories as unknown[]).map((t) => String(t).trim().toUpperCase()) : undefined;
  if (territories && !territories.length) {
    throw new AscApiError('"territories" is empty. Omit it to sell everywhere, or name the countries.', 0);
  }
  if (territories && !territories.includes(String(args.territory).trim().toUpperCase())) {
    throw new AscApiError(`"territories" must include ${String(args.territory).toUpperCase()}, the country whose price you set.`, 0);
  }
  for (const t of [String(args.territory).trim().toUpperCase(), ...(territories ?? [])]) {
    if (!/^[A-Z]{3}$/.test(t)) {
      throw new AscApiError(`"${t}" is not a territory code. Apple wants three letters (ISO-3166 alpha-3): USA, TUR, DEU — not US, TR, DE.`, 0);
    }
  }

  const app = await resolveApp(ctx.http, String(args.app));
  const wantedGroup = String(args.group).trim();
  const groups: any = await ctx.http.get(`/v1/apps/${encodeURIComponent(app.id)}/subscriptionGroups`, {
    'fields[subscriptionGroups]': 'referenceName', limit: 200,
  });
  let groupId: string | undefined = (groups?.data ?? [])
    .find((g: any) => String(g.attributes?.referenceName ?? '').toLowerCase() === wantedGroup.toLowerCase())?.id;
  if (!groupId && groups?.links?.next) {
    throw new AscApiError('The app has more than 200 subscription groups; name an existing one exactly or create the group first.', 0);
  }
  const plan = [
    groupId ? `reuse group "${wantedGroup}" (${groupId})` : `create group "${wantedGroup}" with its display name in ${locs.length} language(s)`,
    `create subscription ${String(args.product_id)} (${period})`,
    `add ${locs.length} localization(s): ${locs.map((l) => l.locale).join(', ')}`,
    territories ? `sell in ${territories.length} countries` : 'sell in every country, new ones included',
    `price ${normalizePrice(String(args.price))} in ${String(args.territory).toUpperCase()}, derived by Apple elsewhere`,
  ];
  // Checked before the first write: a group, a product ID and a draft version cannot be taken back.
  const known: string[] = ((await ctx.http.get('/v1/territories', { limit: 200 })) as any).data.map((t: any) => String(t.id));
  const unknown = [String(args.territory).trim().toUpperCase(), ...(territories ?? [])].filter((t) => !known.includes(t));
  if (unknown.length) {
    throw new AscApiError(`Apple sells in no territory called ${[...new Set(unknown)].join(', ')}. Nothing was created.`, 0);
  }
  if (ctx.dryRun) return { dryRun: true, app: `${app.name} (${app.id})`, plan };

  const done: string[] = [];
  // A failure part-way names what already exists, so nothing is created twice on a retry.
  const step = async <T>(label: string, run: () => Promise<T>): Promise<T> => {
    try {
      const out = await run();
      done.push(label);
      return out;
    } catch (err) {
      const message = err instanceof AscApiError ? err.summary : (err as Error).message;
      throw new AscApiError(
        `Stopped at "${label}": ${message}. Already done: ${done.length ? done.join('; ') : 'nothing'}. ` +
          'Finish with the single tools rather than calling this again, or the done steps run twice.',
        // Apple's errors[] stay out: AscApiError.summary prefers them and would hide what is already done.
        err instanceof AscApiError ? err.status : 0, [], err instanceof AscApiError ? err.requestId : undefined
      );
    }
  };
  /** The editable version of a group or subscription: Apple's own, else a new one. */
  const draftVersion = async (list: string, create: string, rel: string, ownerType: string, ownerId: string) => {
    const existing: any = await ctx.http.get(list, { limit: 1 });
    if (existing?.data?.[0]?.id) return String(existing.data[0].id);
    const made: any = await ctx.http.post(create, { data: { type: create.split('/').pop(), relationships: { [rel]: { data: { type: ownerType, id: ownerId } } } } });
    return String(made.data.id);
  };

  if (!groupId) {
    const made: any = await step(`created group "${wantedGroup}"`, () => ctx.http.post('/v1/subscriptionGroups', {
      data: { type: 'subscriptionGroups', attributes: { referenceName: wantedGroup }, relationships: { app: { data: { type: 'apps', id: app.id } } } },
    }));
    groupId = String(made.data.id);
    const gid = groupId;
    const groupVersion = await step('group version', () => draftVersion(
      `/v1/subscriptionGroups/${encodeURIComponent(gid)}/versions`, '/v1/subscriptionGroupVersions', 'subscriptionGroup', 'subscriptionGroups', gid));
    const display = String(args.group_display_name ?? wantedGroup);
    for (const l of locs) {
      await step(`group name in ${String(l.locale)}`, () => ctx.http.post('/v2/subscriptionGroupLocalizations', {
        data: { type: 'subscriptionGroupLocalizations', attributes: { locale: l.locale, name: display },
          relationships: { version: { data: { type: 'subscriptionGroupVersions', id: groupVersion } } } },
      }));
    }
  }

  const sub: any = await step(`created subscription ${String(args.product_id)}`, () => ctx.http.post('/v1/subscriptions', {
    data: {
      type: 'subscriptions',
      attributes: {
        productId: args.product_id, name: args.name, subscriptionPeriod: period,
        ...(typeof args.family_sharable === 'boolean' ? { familySharable: args.family_sharable } : {}),
        ...(args.review_note ? { reviewNote: args.review_note } : {}),
      },
      relationships: { group: { data: { type: 'subscriptionGroups', id: groupId } } },
    },
  }));
  const subId = String(sub.data.id);
  const version = await step('subscription version', () => draftVersion(
    `/v1/subscriptions/${encodeURIComponent(subId)}/versions`, '/v1/subscriptionVersions', 'subscription', 'subscriptions', subId));
  for (const l of locs) {
    await step(`localization ${String(l.locale)}`, () => ctx.http.post('/v2/subscriptionLocalizations', {
      data: { type: 'subscriptionLocalizations', attributes: { locale: l.locale, name: l.name, description: l.description },
        relationships: { version: { data: { type: 'subscriptionVersions', id: version } } } },
    }));
  }

  const sellIn = territories ?? known;
  await step(`on sale in ${sellIn.length} countries`, () => ctx.http.post('/v1/subscriptionPlanAvailabilities', {
    data: {
      type: 'subscriptionPlanAvailabilities',
      attributes: { planType: 'UPFRONT', availableInNewTerritories: !territories },
      relationships: {
        subscription: { data: { type: 'subscriptions', id: subId } },
        availableTerritories: { data: sellIn.map((id: string) => ({ type: 'territories', id })) },
      },
    },
  }));

  const priced = await step('price', async () => {
    const out: any = await equalizePrice({
      app: app.id, product_type: 'subscription', product: String(args.product_id),
      territory: args.territory, price: args.price, preserve_current_price: true,
      ...(territories ? { only_territories: territories } : {}),
    }, ctx);
    // equalizePrice reports a stop part-way as ok: false rather than throwing.
    if (out?.ok === false) {
      throw new AscApiError(
        `${out.error ?? 'pricing stopped'} at ${out.failedAt}; priced so far: ${out.written?.length ? out.written.join(', ') : 'none'}. ` +
          'Finish with pricing__equalize_price and the same anchor price; a price already set is harmless to write again',
        out.status ?? 0, [], out.requestId
      );
    }
    return out;
  });

  return {
    app: `${app.name} (${app.id})`, groupId, subscriptionId: subId, versionId: version, done, price: priced,
    next: 'Upload the App Review screenshot (media__upload, target subscription_review_screenshot) and run preflight__check_subscription before submitting.',
  };
}
