/**
 * App Store Server API (StoreKit 2) tools.
 *
 * This is a different API surface from App Store Connect: it answers questions
 * about individual customers' purchases rather than about your app's listing.
 * Built on Apple's own @apple/app-store-server-library so that JWS payload
 * verification is handled by first-party code.
 */
import type {
  APIException,
  AppStoreServerAPIClient,
  ConsumptionRequest,
  ExtendReasonCode,
  ExtendRenewalDateRequest,
  GetTransactionHistoryVersion,
  HistoryResponse,
  MassExtendRenewalDateRequest,
  NotificationHistoryRequest,
  NotificationTypeV2,
  Order,
  ProductType,
  RefundHistoryResponse,
  SignedDataVerifier,
  Status,
  StatusResponse,
  SubscriptionGroupIdentifierItem,
  TransactionHistoryRequest,
  UploadMessageRequestBody,
} from '@apple/app-store-server-library';

type StoreKitLib = typeof import('@apple/app-store-server-library');
let storeKitLibPromise: Promise<StoreKitLib> | undefined;
function loadStoreKitLib(): Promise<StoreKitLib> {
  return (storeKitLibPromise ??= import('@apple/app-store-server-library'));
}

// Numeric enum values from @apple/app-store-server-library so dialog/status
// helpers never trigger an eager ~140 ms load of the StoreKit SDK at boot.
const EXTEND_CUSTOMER_SATISFACTION = 1 as ExtendReasonCode;
const EXTEND_SERVICE_ISSUE_OR_OUTAGE = 3 as ExtendReasonCode;
const STATUS_ACTIVE = 1 as Status;
const STATUS_BILLING_GRACE_PERIOD = 4 as Status;
const HISTORY_VERSION_V2 = 'v2' as GetTransactionHistoryVersion;
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PACKAGE } from '../clients.js';
import { AscApiError } from '../core/errors.js';
import { isP256Key, readKeychainPassword } from '../core/keychain.js';
import { listWords, type DialogText } from '../core/native-confirm.js';
import type { RiskLevel } from '../core/risk.js';
import { TERRITORY_NAMES } from '../core/territory-names.js';
import { APPLE_ROOT_CA_G3 } from './apple-root-ca.js';
import type { McpToolDefinition } from '../core/registry.js';
import type { ServerConfig } from '../core/config.js';
import type { AscHttpClient } from '../core/http.js';
import { resolveApp } from '../core/resolve-app.js';

/**
 * Reads one claim out of a JWS payload without verifying the signature.
 *
 * Apple signs these and we received them over TLS from an endpoint we
 * authenticated to, so the claim is only as trustworthy as that channel —
 * which is enough to filter our own response. Nothing here grants access;
 * callers who need a verified payload should run it through the library's
 * SignedDataVerifier.
 */
function jwsClaim(jws: string | undefined, claim: string): unknown {
  const payload = jws?.split('.')[1];
  if (payload === undefined) return undefined;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))[claim];
  } catch {
    return undefined;
  }
}

/**
 * What a decoded transaction is allowed to carry into a model's context.
 *
 * Apple's payload holds more than any of these tools was asked for, and
 * `appAccountToken` is the sharp one: it is the UUID a developer maps to their
 * own user record, so a transaction id becomes a route back to an account
 * inside their app. Nothing here needs it, so nothing here returns it. Anyone
 * who does need the full payload asks for `raw`, verifies it themselves, and
 * makes that choice deliberately.
 */
const TRANSACTION_FIELDS = [
  'transactionId',
  'originalTransactionId',
  'productId',
  'purchaseDate',
  'expiresDate',
  'quantity',
  'type',
  'inAppOwnershipType',
  'revocationDate',
  'revocationReason',
  'isUpgraded',
  'offerType',
  'storefront',
  'currency',
  'price',
  'billingPlanType',
  'commitmentInfo',
  'revocationType',
  'revocationPercentage',
] as const;

/** The renewal info worth showing; like a transaction, it leaves `appAccountToken` out. */
const RENEWAL_FIELDS = [
  'originalTransactionId',
  'productId',
  'autoRenewProductId',
  'autoRenewStatus',
  'expirationIntent',
  'isInBillingRetryPeriod',
  'gracePeriodExpiresDate',
  'priceIncreaseStatus',
  'renewalDate',
  'renewalPrice',
  'currency',
  'offerType',
  'recentSubscriptionStartDate',
  'renewalBillingPlanType',
  'commitmentInfo',
] as const;

/**
 * Reads extra DER roots from paths, or from a directory of them, on top of the
 * Apple Root CA - G3 shipped in apple-root-ca.ts. The library asks the caller
 * for roots rather than shipping them; shipping the one Apple signs with keeps
 * verification on without configuration, and ASC_APPLE_ROOT_CERTS stays for
 * the day Apple adds another.
 */
function readRootCertificates(paths: string[] | undefined): Buffer[] {
  if (!paths?.length) return [];
  const files: string[] = [];
  for (const entry of paths) {
    try {
      if (statSync(entry).isDirectory()) {
        files.push(...readdirSync(entry).filter((f) => /\.(cer|der|crt)$/i.test(f)).map((f) => join(entry, f)));
      } else {
        files.push(entry);
      }
    } catch {
      // A path that is not there is a configuration mistake, and it surfaces
      // below as "no roots" rather than as a crash at startup — the server has
      // 24 other tools that do not need them.
    }
  }
  return files.flatMap((f) => {
    try {
      return [readFileSync(f)];
    } catch {
      return [];
    }
  });
}

function pickFields(decoded: Record<string, unknown>, fields: readonly string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of fields) {
    if (decoded[key] !== undefined) out[key] = decoded[key];
  }
  return out;
}

/**
 * A page-capped read that says nothing about the cap reads as the complete
 * history, and "no refunds after the first ten pages" is the answer someone
 * grants goodwill credit on. `revision` is Apple's cursor, so the caller can
 * resume rather than start over.
 */
function truncation(
  hasMore: boolean,
  revision: string | null,
  cap: string
): Record<string, unknown> {
  if (!hasMore) return { hasMore: false };
  return {
    hasMore: true,
    ...(revision ? { revision } : {}),
    note:
      `Stopped at ${cap} with more left at Apple. This is a partial history — ` +
      `raise the cap or resume from "revision" before treating it as complete.`,
  };
}

export const STOREKIT_TOOLS: McpToolDefinition[] = [
  {
    name: 'storekit__get_transaction_history',
    description:
      "Get a customer's full purchase history from any one of their transaction IDs. " +
      'Supports filtering by product type, product ID and date range. Returns Apple\'s ' +
      'transactions checked against Apple\'s signature and decoded; `raw` returns ' +
      'the signed JWS strings instead. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: {
          type: 'string',
          description: 'Any transaction ID belonging to the customer.',
        },
        product_id: { type: 'string', description: 'Filter to one product ID.' },
        raw: {
          type: 'boolean',
          description:
            'Return Apple\'s signed JWS payloads instead of the verified, decoded fields.',
        },
        product_type: {
          type: 'string',
          enum: ['AUTO_RENEWABLE', 'NON_RENEWABLE', 'CONSUMABLE', 'NON_CONSUMABLE'],
          description: 'Filter by product type.',
        },
        sort: { type: 'string', enum: ['ASCENDING', 'DESCENDING'] },
        revoked: { type: 'boolean', description: 'Filter by revoked status.' },
        max_pages: {
          type: 'number',
          description:
            'Pages to fetch, 20 transactions each (default 5). The result carries hasMore ' +
            'and a revision cursor when Apple still has more than this fetched.',
        },
      },
      required: ['transaction_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__get_transaction_info',
    description:
      'Get a single transaction: product, price, dates, ownership type and revocation ' +
      'state, checked against Apple\'s signature and decoded; `raw` returns the ' +
      'signed JWS string instead. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string', description: 'Transaction ID to look up.' },
        raw: {
          type: 'boolean',
          description:
            'Return Apple\'s signed JWS payloads instead of the verified, decoded fields.',
        },
      },
      required: ['transaction_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__get_subscription_statuses',
    description:
      "Get the status of every subscription a customer holds, including expiry date, " +
      'auto-renew state, billing retry and grace period. Each item\'s transaction and ' +
      'renewal info come back checked against Apple\'s signature and decoded; `raw` ' +
      'returns the signed JWS strings instead. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: {
          type: 'string',
          description: 'Any transaction ID belonging to the customer.',
        },
        status: {
          type: 'array',
          items: { type: 'number' },
          description:
            'Filter by status: 1=Active, 2=Expired, 3=BillingRetry, 4=GracePeriod, 5=Revoked.',
        },
        raw: {
          type: 'boolean',
          description:
            'Return Apple\'s signed JWS payloads instead of the verified, decoded fields.',
        },
      },
      required: ['transaction_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__check_entitlement',
    description:
      'Answer the single question "does this customer currently have access?". ' +
      'Returns a boolean plus the subscriptions backing it, checked against Apple\'s ' +
      'signature and decoded; `raw` returns the signed JWS strings instead. Optionally ' +
      'narrow to one product ID. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: {
          type: 'string',
          description: 'Any transaction ID belonging to the customer.',
        },
        product_id: {
          type: 'string',
          description: 'Only count this product as granting entitlement.',
        },
        raw: {
          type: 'boolean',
          description:
            'Return Apple\'s signed JWS payloads instead of the verified, decoded fields.',
        },
      },
      required: ['transaction_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__get_refund_history',
    description:
      'List every refunded transaction for a customer. Useful for auditing refund ' +
      'abuse before granting goodwill credit. Returns the transactions verified against ' +
      'Apple\'s signature and decoded; `raw` returns the signed JWS strings ' +
      'instead. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: {
          type: 'string',
          description: 'Any transaction ID belonging to the customer.',
        },
        raw: {
          type: 'boolean',
          description:
            'Return Apple\'s signed JWS payloads instead of the verified, decoded fields.',
        },
      },
      required: ['transaction_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__lookup_order',
    description:
      'Look up all transactions tied to an order ID from a customer receipt. ' +
      'Use when a customer sends you the order number from their email. The transactions ' +
      'come back checked against Apple\'s signature and decoded. `status` 1 means Apple ' +
      'does not know the order ID, so an empty list then is not "no purchases". ' +
      '[App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        order_id: { type: 'string', description: 'Order ID from the App Store receipt.' },
      },
      required: ['order_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__get_notification_history',
    description:
      'Retrieve App Store Server Notification delivery history, including failures. ' +
      'Use to debug a webhook endpoint that is missing events. Apple answers 20 at a time: ' +
      'when hasMore is true, pass the paginationToken it returned to read the next page. ' +
      '[App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'number', description: 'Start timestamp in milliseconds.' },
        end_date: { type: 'number', description: 'End timestamp in milliseconds.' },
        notification_type: { type: 'string', description: 'Filter by notification type.' },
        only_failures: { type: 'boolean', description: 'Return only failed deliveries.' },
        pagination_token: {
          type: 'string',
          description: "From the previous answer's paginationToken when hasMore is true.",
        },
      },
      // Apple refuses the request without them (error 4000015).
      required: ['start_date', 'end_date'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__request_test_notification',
    description:
      'Ask Apple to send a test notification to your configured webhook endpoint. ' +
      'Returns a token you can use to look up the delivery result. ' +
      '[App Store Server API]',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: false, destructiveHint: false },
  },
  {
    name: 'storekit__extend_renewal_date',
    description:
      "Extend ONE subscriber's renewal date — a service gesture for an outage or a support escalation. " +
      'For every subscriber of a product at once, use storekit__mass_extend_renewal_date. ' +
      '[App Store Server API] REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        original_transaction_id: {
          type: 'string',
          description: "The subscription's original transaction ID.",
        },
        extend_by_days: { type: 'integer', minimum: 1, maximum: 90, description: 'Days to extend, 1-90.' },
        reason: {
          type: 'integer',
          enum: [0, 1, 2, 3],
          description:
            '0 not declared, 1 customer satisfaction, 2 other, 3 service issue or outage. ' +
            'Omitted, 1 (customer satisfaction) is sent.',
        },
        request_identifier: {
          type: 'string',
          description: 'Your idempotency key for this extension.',
        },
      },
      required: ['original_transaction_id', 'extend_by_days', 'request_identifier'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'storekit__mass_extend_renewal_date',
    description:
      'Extend the renewal date of EVERY active subscriber of one subscription product, ' +
      'optionally only in some countries — the outage gesture for everyone at once. Apple ' +
      'runs it in the background; read progress with storekit__get_mass_extension_status. ' +
      '[App Store Server API] REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'string', description: 'The subscription product ID.' },
        extend_by_days: { type: 'integer', minimum: 1, maximum: 90, description: 'Days to extend, 1-90.' },
        reason: {
          type: 'integer',
          enum: [0, 1, 2, 3],
          description:
            '0 not declared, 1 customer satisfaction, 2 other, 3 service issue or outage. ' +
            'Omitted, 3 (service issue or outage) is sent.',
        },
        request_identifier: {
          type: 'string',
          description: 'A UUID you choose; the same one reads the status later.',
        },
        storefront_country_codes: {
          type: 'array',
          items: { type: 'string' },
          description: 'Only these storefronts, ISO-3166 alpha-3 (USA, TUR, DEU); US, TR and DE are turned into those. Omit for all.',
        },
      },
      required: ['product_id', 'extend_by_days', 'request_identifier'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'storekit__get_mass_extension_status',
    description:
      'Progress of a renewal-date extension for all subscribers: whether it completed and ' +
      'how many subscriptions succeeded or failed. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        request_identifier: { type: 'string', description: 'The UUID the extension was started with.' },
        product_id: { type: 'string', description: 'The subscription product ID.' },
      },
      required: ['request_identifier', 'product_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__send_consumption_info',
    description:
      'Answer Apple\'s refund CONSUMPTION_REQUEST for one transaction: whether the purchase ' +
      'was delivered, how much was used and which outcome you prefer. Apple weighs it when ' +
      'deciding the refund. Send only with the customer\'s consent. [App Store Server API] ' +
      'REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string', description: 'The transaction the refund request is for.' },
        customer_consented: {
          type: 'boolean',
          description: 'The customer agreed to share this data. Apple rejects the request without it.',
        },
        delivery_status: {
          type: 'string',
          enum: ['DELIVERED', 'UNDELIVERED_QUALITY_ISSUE', 'UNDELIVERED_WRONG_ITEM', 'UNDELIVERED_SERVER_OUTAGE', 'UNDELIVERED_OTHER'],
          description: 'Whether the purchase was delivered and works.',
        },
        sample_content_provided: {
          type: 'boolean',
          description: 'A free sample or trial was offered before the purchase.',
        },
        consumption_percentage: {
          type: 'integer',
          minimum: 0,
          maximum: 100000,
          description: 'How much was consumed, in milliunits of a percent: 25000 = 25%, 100000 = all of it.',
        },
        refund_preference: {
          type: 'string',
          enum: ['DECLINE', 'GRANT_FULL', 'GRANT_PRORATED'],
          description: 'The outcome you would prefer. Apple decides.',
        },
      },
      required: ['transaction_id', 'customer_consented', 'delivery_status', 'sample_content_provided'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'storekit__set_app_account_token',
    description:
      'Link a purchase to an account in your own system: sets its appAccountToken, or ' +
      'replaces the one it already has. [App Store Server API] REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        original_transaction_id: { type: 'string', description: "The purchase's original transaction ID." },
        app_account_token: { type: 'string', description: 'The UUID your system uses for the account.' },
      },
      required: ['original_transaction_id', 'app_account_token'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'storekit__finish_transaction',
    description:
      'Tell the App Store your server has finished processing a transaction. ' +
      '[App Store Server API] REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string', description: 'The transaction to mark as finished.' },
      },
      required: ['transaction_id'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'storekit__get_app_transaction',
    description:
      'Get the app transaction behind a customer: when they first got the app, the version ' +
      'they started on, and the environment. Takes any of their transaction IDs. ' +
      '[App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string', description: 'Any transaction ID belonging to the customer.' },
        raw: { type: 'boolean', description: 'Return the signed JWS instead of the verified fields.' },
      },
      required: ['transaction_id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__get_test_notification_status',
    description:
      'Whether the test notification from storekit__request_test_notification reached your ' +
      'webhook, with each send attempt and its result. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        test_notification_token: { type: 'string', description: 'The token the test request returned.' },
      },
      required: ['test_notification_token'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__get_retention_messaging',
    description:
      'Retention messaging setup: the messages and images uploaded for customers about to ' +
      'cancel, the realtime URL, and with product_id and locale the default message. ' +
      'With performance_test_id, that test\'s results. Apple enables retention messaging ' +
      'per account, on request; until then these calls answer 404. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'string', description: 'With locale: also read the default message.' },
        locale: { type: 'string', description: 'With product_id, e.g. en-US.' },
        performance_test_id: { type: 'string', description: 'Read this realtime performance test.' },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'storekit__manage_retention_messaging',
    description:
      'Change retention messaging, which Apple enables per account on request. `action`: ' +
      'upload_message / delete_message (a header, body, image and bullet points), ' +
      'upload_image / delete_image (a PNG messages refer to), set_default_message / ' +
      'delete_default_message (what one product shows in one locale), set_realtime_url / ' +
      'delete_realtime_url (your endpoint that picks a message per customer), ' +
      'start_performance_test (Apple tests that endpoint in Sandbox). Deletes are ' +
      'DESTRUCTIVE-level; the realtime URL is INFRASTRUCTURE-level. [App Store Server API]',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: [
            'upload_message', 'delete_message', 'upload_image', 'delete_image',
            'set_default_message', 'delete_default_message',
            'set_realtime_url', 'delete_realtime_url', 'start_performance_test',
          ],
        },
        message_id: { type: 'string', description: 'Lowercase UUID of the message.' },
        header: { type: 'string', description: 'upload_message: the header.' },
        body: { type: 'string', description: 'upload_message: the body.' },
        header_position: { type: 'string', enum: ['ABOVE_BODY', 'ABOVE_IMAGE'] },
        image_id: { type: 'string', description: 'Lowercase UUID of the image.' },
        image_alt_text: { type: 'string', description: 'upload_message: alt text for image_id.' },
        bullet_points: {
          type: 'array',
          description: 'upload_message: bullet points, each with an uploaded BULLET_POINT image.',
          items: {
            type: 'object',
            properties: {
              text: { type: 'string' },
              image_id: { type: 'string' },
              alt_text: { type: 'string' },
            },
            required: ['text', 'image_id', 'alt_text'],
          },
        },
        file_path: { type: 'string', description: 'upload_image: local PNG file.' },
        image_size: {
          type: 'string',
          enum: ['FULL_SIZE', 'UNIVERSAL_ASSET', 'BULLET_POINT'],
          description: 'upload_image: FULL_SIZE (3840 wide, 160–2160 high) or UNIVERSAL_ASSET (5244 × 2950) above the body; BULLET_POINT (1024 × 1024) for a bullet icon.',
        },
        product_id: { type: 'string', description: 'set_default_message / delete_default_message.' },
        locale: { type: 'string', description: 'set_default_message / delete_default_message, e.g. en-US.' },
        url: { type: 'string', description: 'set_realtime_url: your HTTPS endpoint.' },
        original_transaction_id: { type: 'string', description: 'start_performance_test.' },
      },
      required: ['action'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'storekit__sign_promotional_offer',
    description:
      'Sign a promotional offer, so your app can show it to a subscriber: Apple accepts the offer only with ' +
      'this signature. Returns the compact JWS StoreKit 2 takes, or the older signature with its nonce and ' +
      'timestamp. For testing an offer; in production your own server signs. Needs an In-App Purchase key, ' +
      'which setup can save. Sends nothing to Apple. REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'string', description: 'The subscription product ID.' },
        offer_id: { type: 'string', description: 'The promotional offer identifier (offer code) set in App Store Connect.' },
        format: {
          type: 'string', enum: ['jws', 'legacy'], default: 'jws',
          description: 'jws for promotionalOffer(_:compactJWS:). legacy for SKPaymentDiscount and promotionalOffer(offerID:keyID:nonce:signature:timestamp:).',
        },
        transaction_id: {
          type: 'string',
          description: 'jws only: any transaction ID or appTransactionId of the customer. Without it, any customer can use the signature.',
        },
        app_account_token: {
          type: 'string',
          description: 'legacy only: the appAccountToken or applicationUsername your app sets on the purchase. Leave out when it sets none; a mismatch makes Apple refuse the offer. It is signed in lower case, so the app must set it in lower case too.',
        },
      },
      required: ['product_id', 'offer_id'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'storekit__sign_introductory_offer',
    description:
      'Sign whether one customer may get the introductory offer or free trial of a subscription, overriding ' +
      "Apple's own eligibility check. Returns the compact JWS for introductoryOfferEligibility(compactJWS:). " +
      'For testing; in production your own server signs. Needs an In-App Purchase key, which setup can save. ' +
      'Sends nothing to Apple. REVENUE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'string', description: 'The subscription product ID.' },
        eligible: { type: 'boolean', description: 'true gives the customer the introductory offer, false withholds it.' },
        transaction_id: { type: 'string', description: 'Any transaction ID or appTransactionId of the customer.' },
      },
      required: ['product_id', 'eligible', 'transaction_id'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
];

/** These sign on this computer, so no App Store environment is involved. */
export const SIGNING_TOOLS: ReadonlySet<string> = new Set(['storekit__sign_promotional_offer', 'storekit__sign_introductory_offer']);

/** Writes that touch a customer's purchase or billing: typed CONFIRM, like a price change. */
const STOREKIT_REVENUE = new Set([
  'storekit__extend_renewal_date',
  'storekit__mass_extend_renewal_date',
  'storekit__send_consumption_info',
  'storekit__set_app_account_token',
  'storekit__finish_transaction',
  // A signature is a discount or a free trial someone can take.
  'storekit__sign_promotional_offer',
  'storekit__sign_introductory_offer',
]);

/** The risk a StoreKit call carries; these tools live outside the spec's risk stamps. */
export function storekitRisk(name: string, args: Record<string, unknown>): RiskLevel {
  if (STOREKIT_REVENUE.has(name)) return 'revenue';
  if (name !== 'storekit__manage_retention_messaging') return 'low';
  const action = String(args.action ?? '');
  if (action.startsWith('delete_')) return 'destructive';
  if (action === 'set_realtime_url') return 'infrastructure';
  return 'public';
}

// The macOS dialog for each StoreKit write, in words: ids are cut to a tail or a
// prefix, codes become what they mean. The approval form keeps the raw values.
const EXTEND_REASONS = ['not given', 'customer satisfaction', 'other', 'service issue or outage'];
const DELIVERY: Record<string, string> = {
  DELIVERED: 'delivered and working',
  UNDELIVERED_QUALITY_ISSUE: 'not delivered: quality issue',
  UNDELIVERED_WRONG_ITEM: 'not delivered: wrong item',
  UNDELIVERED_SERVER_OUTAGE: 'not delivered: server outage',
  UNDELIVERED_OTHER: 'not delivered: other reason',
};
const REFUND_PREFERENCE: Record<string, string> = {
  DECLINE: 'decline the refund',
  GRANT_FULL: 'full refund',
  GRANT_PRORATED: 'prorated refund',
};
const ending = (id: unknown) => `ending ${String(id ?? '').slice(-4)}`;
const prefix = (id: unknown) => `${String(id ?? '').slice(0, 8)}…`;
const dayCount = (n: unknown) => `${n} ${Number(n) === 1 ? 'day' : 'days'}`;
// Capped, so 175 countries still fit in the alert.
const andList = (names: string[]) => listWords(names, 8);
// Unset, the run sends a default reason (below), so the dialog names that one.
const reasonText = (reason: unknown, sent: ExtendReasonCode) => EXTEND_REASONS[Number(reason ?? sent)] ?? String(reason);
// The alert refuses a longer body, and a refused dialog blocks the write.
const MAX_DIALOG_BODY = 1500;
const clip = (text: unknown, max: number) => {
  const s = String(text ?? '');
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};
const HEADER_POSITION: Record<string, string> = { ABOVE_BODY: 'above the body', ABOVE_IMAGE: 'above the image' };
const MAX_BULLETS_SHOWN = 5;

/** Storefront codes as sent: uppercased, a lone string taken as one code. The run refuses any that is not alpha-3. */
function storefrontCodes(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  return (Array.isArray(value) ? value : [value]).map((c) => String(c).trim().toUpperCase());
}

/** scheme://host/path only: a token in the query or a password in the user info stays off screen. */
function urlForDialog(raw: unknown): string {
  try {
    const u = new URL(String(raw));
    return `${u.protocol}//${u.host}${u.pathname}${u.search || u.hash ? ' (query hidden)' : ''}`;
  } catch {
    return 'not a valid URL';
  }
}

/** The dialog text for a StoreKit write; undefined for reads and unknown actions. */
export function storekitDialog(
  name: string,
  args: Record<string, unknown>,
  defaults: { environment: 'Production' | 'Sandbox' }
): DialogText | undefined {
  const env = args.environment === 'Production' || args.environment === 'Sandbox' ? args.environment : defaults.environment;
  const app = typeof args.app === 'string' ? clip(args.app.trim(), 60) : '';
  const where = [
    app && (/^\d+$/.test(app) ? `Apple ID ${app}` : app),
    env === 'Production' ? 'Production — real customers' : 'Sandbox',
  ].filter(Boolean).join(' · ');
  const dialog = (title: string, action: string, lines: string[], note: string): DialogText => {
    const tail = `\n\n${note}`;
    return { title, body: clip([where, ...lines].join('\n'), MAX_DIALOG_BODY - 1 - tail.length) + tail, action };
  };

  switch (name) {
    case 'storekit__extend_renewal_date':
      return dialog(`Extend one subscription by ${dayCount(args.extend_by_days)}?`, 'Extend', [
        `Transaction ${ending(args.original_transaction_id)}`,
        `Reason: ${reasonText(args.reason, EXTEND_CUSTOMER_SATISFACTION)}`,
      ], `This subscriber's next charge moves ${dayCount(args.extend_by_days)} later.`);

    case 'storekit__mass_extend_renewal_date': {
      const codes = storefrontCodes(args.storefront_country_codes);
      return dialog(`Extend every ${args.product_id} subscription by ${dayCount(args.extend_by_days)}?`, 'Extend', [
        `Countries: ${codes.length ? andList(codes.map((c) => TERRITORY_NAMES[c] ?? clip(c, 12))) : 'all'}`,
        `Reason: ${reasonText(args.reason, EXTEND_SERVICE_ISSUE_OR_OUTAGE)}`,
      ], `Each subscriber's next charge moves ${dayCount(args.extend_by_days)} later.`);
    }

    case 'storekit__send_consumption_info': {
      const pct = args.consumption_percentage;
      const outcome = args.refund_preference;
      return dialog(`Send refund details for transaction ${ending(args.transaction_id)}?`, 'Send', [
        `Customer consented: ${args.customer_consented === true ? 'yes' : 'no'}`,
        `Delivery: ${DELIVERY[String(args.delivery_status)] ?? String(args.delivery_status)}`,
        // Apple's unit is milliunits of a percent: 25000 is 25%.
        ...(pct !== undefined ? [`Used: ${Number(pct) / 1000}%`] : []),
        `Free sample or trial before purchase: ${args.sample_content_provided ? 'yes' : 'no'}`,
        ...(outcome !== undefined ? [`Preferred outcome: ${REFUND_PREFERENCE[String(outcome)] ?? String(outcome)}`] : []),
      ], 'Apple weighs this when deciding the refund.');
    }

    case 'storekit__set_app_account_token':
      return dialog(`Link transaction ${ending(args.original_transaction_id)} to an account?`, 'Link', [
        `Account token: ${prefix(args.app_account_token)}`,
      ], 'Apple sets this token on the purchase, replacing any it had.');

    case 'storekit__finish_transaction':
      return dialog(`Finish transaction ${ending(args.transaction_id)}?`, 'Finish', [],
        'The App Store records that your server has finished processing it.');

    case 'storekit__request_test_notification':
      return dialog('Request a test notification?', 'Request', [],
        "Apple sends a test notification to your server; customers aren't affected.");

    case 'storekit__manage_retention_messaging':
      return retentionDialog(args, dialog);

    case 'storekit__sign_promotional_offer':
    case 'storekit__sign_introductory_offer': {
      const promo = name === 'storekit__sign_promotional_offer';
      return {
        title: promo ? `Sign offer ${clip(args.offer_id, 60)}?` : `Sign introductory offer eligibility for ${clip(args.product_id, 60)}?`,
        body: [
          ...(app ? [/^\d+$/.test(app) ? `Apple ID ${app}` : app] : []),
          ...(promo ? [`Product: ${clip(args.product_id, 100)}`] : [`Eligible: ${args.eligible === true ? 'yes' : 'no'}`]),
          args.transaction_id ? `Customer transaction ${ending(args.transaction_id)}`
            : args.app_account_token ? `Account token: ${prefix(args.app_account_token)}` : 'Not tied to a customer',
          '',
          promo ? 'Your app can use the signature to apply the discount.' : 'Your app can use the signature to override Apple\'s eligibility check.',
        ].join('\n'),
        action: 'Sign',
      };
    }

    default:
      return undefined;
  }
}

function retentionDialog(
  args: Record<string, unknown>,
  dialog: (title: string, action: string, lines: string[], note: string) => DialogText
): DialogText | undefined {
  switch (args.action) {
    case 'upload_message': {
      const bullets: any[] = Array.isArray(args.bullet_points) ? args.bullet_points : [];
      const altText = (alt: unknown) => (alt ? `alt text "${clip(alt, 40)}"` : 'no alt text');
      const position = args.header_position;
      return dialog('Upload a retention message?', 'Upload', [
        `Header: ${clip(args.header, 400)}`,
        ...(position !== undefined ? [`Header position: ${HEADER_POSITION[String(position)] ?? clip(position, 20)}`] : []),
        `Body: ${clip(args.body, 400)}`,
        ...(args.image_id ? [`Image: ${prefix(args.image_id)} (${altText(args.image_alt_text)})`] : []),
        ...bullets.slice(0, MAX_BULLETS_SHOWN).map((b) => `• ${clip(b?.text, 80)} (image ${prefix(b?.image_id)}, ${altText(b?.alt_text)})`),
        ...(bullets.length > MAX_BULLETS_SHOWN ? [`and ${bullets.length - MAX_BULLETS_SHOWN} more bullet points`] : []),
      ], 'Customers about to cancel see it once it is set as a default or picked by your realtime URL.');
    }
    case 'delete_message':
      return dialog('Delete a retention message?', 'Delete', [`Message ${prefix(args.message_id)}`],
        "A deleted message can't be restored; it would have to be uploaded again.");
    case 'upload_image':
      return dialog('Upload a retention image?', 'Upload', [
        `File: ${String(args.file_path ?? '').split('/').pop()}`,
        `Size: ${({ BULLET_POINT: 'bullet point', UNIVERSAL_ASSET: 'universal asset' } as Record<string, string>)[String(args.image_size)] ?? 'full size'}`,
      ], 'Customers see it only in a message that uses it.');
    case 'delete_image':
      return dialog('Delete a retention image?', 'Delete', [`Image ${prefix(args.image_id)}`],
        "A deleted image can't be restored; it would have to be uploaded again.");
    case 'set_default_message':
      return dialog(`Set the default retention message for ${args.product_id}?`, 'Set', [
        `Locale: ${args.locale}`,
        `Message ${prefix(args.message_id)}`,
      ], 'Customers about to cancel see this message by default.');
    case 'delete_default_message':
      return dialog(`Delete the default retention message for ${args.product_id}?`, 'Delete', [`Locale: ${args.locale}`],
        'The message itself stays uploaded; only the default is removed.');
    case 'set_realtime_url':
      return dialog('Set the retention realtime URL?', 'Set', [`URL: ${urlForDialog(args.url)}`],
        'Apple calls this URL, in Sandbox and Production, to pick a message for each customer about to cancel.');
    case 'delete_realtime_url':
      return dialog('Delete the retention realtime URL?', 'Delete', [],
        'Apple stops calling your endpoint to pick a message.');
    case 'start_performance_test':
      return dialog('Start a performance test of the realtime URL?', 'Start', [
        `Transaction ${ending(args.original_transaction_id)}`,
      ], "Apple sends test requests to your realtime URL in Sandbox; customers aren't affected.");
    default:
      return undefined;
  }
}

const MAX_RETENTION_IMAGE_BYTES = 10 * 1024 * 1024;

/** The reason code sent: the caller's, else the default; anything but 0-3 is refused before Apple sees it. */
function extendReason(reason: unknown, sent: ExtendReasonCode): ExtendReasonCode {
  if (reason === undefined || reason === null) return sent;
  if (![0, 1, 2, 3].includes(reason as number)) {
    throw new Error('reason must be 0 (not declared), 1 (customer satisfaction), 2 (other) or 3 (service issue or outage).');
  }
  return reason as ExtendReasonCode;
}

interface DecodedStatusGroup {
  subscriptionGroupIdentifier?: string;
  lastTransactions: Array<{
    status?: number;
    originalTransactionId?: string;
    transaction: Record<string, unknown> | null;
    renewalInfo: Record<string, unknown> | null;
  }>;
}

/** The fields of an app transaction worth showing; device-verification values are not. */
const APP_TRANSACTION_FIELDS = [
  'appTransactionId', 'bundleId', 'appAppleId', 'applicationVersion', 'originalApplicationVersion',
  'originalPurchaseDate', 'preorderDate', 'originalPlatform', 'receiptType', 'receiptCreationDate',
] as const;

// Every StoreKit tool accepts an optional environment override. A transaction
// ID exists in exactly one environment, so a caller who has a sandbox ID can
// force the sandbox client without reconfiguring the server.
for (const tool of STOREKIT_TOOLS) {
  if (!SIGNING_TOOLS.has(tool.name)) (tool.inputSchema.properties as Record<string, unknown>).environment = {
    type: 'string',
    enum: ['Production', 'Sandbox'],
    description:
      'Which App Store environment to query. Defaults to the server-configured ' +
      'environment (ASC_ENVIRONMENT). A transaction ID belongs to one environment only.',
  };
  (tool.inputSchema.properties as Record<string, unknown>).app = {
    type: 'string',
    description:
      'Which app: its name, bundle ID or Apple ID. Optional when the account has one app ' +
      'or ASC_BUNDLE_ID is set.',
  };
}

/** The app an App Store Server API token is scoped to. */
interface AppTarget {
  bundleId: string;
  appAppleId?: number;
}

export const STOREKIT_TOOL_NAMES = new Set(STOREKIT_TOOLS.map((t) => t.name));

export class StoreKitService {
  private readonly key: string;
  private readonly keyId: string;
  private readonly issuerId: string;
  private readonly defaultEnvironment: 'Production' | 'Sandbox';
  /** ASC_BUNDLE_ID, if set: the app a call without `app` goes to. */
  private readonly defaultApp?: AppTarget;
  private readonly http?: AscHttpClient;
  private readonly iapKey: ServerConfig['iapKey'];
  private readonly fromEnv: boolean;
  /** What each `app` argument resolved to, so a name costs one lookup per session. */
  private readonly targets = new Map<string, Promise<AppTarget>>();
  /** Apple's DER roots: the shipped G3 plus any configured, read once. */
  private readonly rootCertificates: Buffer[];
  // Apple scopes every App Store Server API token to one app (the `bid`
  // claim) and one environment, so both are built lazily and cached per pair.
  private readonly verifiers = new Map<string, SignedDataVerifier>();
  private readonly clients = new Map<string, AppStoreServerAPIClient>();

  constructor(config: ServerConfig, http?: AscHttpClient) {
    const storekit = config.storekit ?? { environment: 'Production' as const };

    this.key = config.credentials.privateKey?.replace(/\\n/g, '\n')
      ?? readFileSync(config.credentials.privateKeyPath!, 'utf8');
    this.keyId = config.credentials.keyId;
    this.issuerId = config.credentials.issuerId;
    this.defaultEnvironment = storekit.environment === 'Sandbox' ? 'Sandbox' : 'Production';
    this.defaultApp = storekit.bundleId
      ? { bundleId: storekit.bundleId, appAppleId: storekit.appAppleId }
      : undefined;
    this.http = http;
    this.iapKey = config.iapKey;
    this.fromEnv = config.credentialsFromEnv === true;
    this.rootCertificates = [APPLE_ROOT_CA_G3, ...readRootCertificates(storekit.appleRootCerts)];
  }

  /**
   * The app a call is about. The key already reads the account's app list, so
   * the bundle ID Apple wants in the token is looked up rather than asked for:
   * named by the caller, else ASC_BUNDLE_ID, else the account's only app.
   */
  private target(app: unknown, env: 'Production' | 'Sandbox' = this.defaultEnvironment): Promise<AppTarget> {
    const wanted = typeof app === 'string' ? app.trim() : '';
    if (!wanted && this.defaultApp) {
      // Production verification needs the app's Apple ID, which ASC_BUNDLE_ID alone does not carry.
      if (this.defaultApp.appAppleId !== undefined || env === 'Sandbox' || !this.http) return Promise.resolve(this.defaultApp);
      return this.target(this.defaultApp.bundleId, env);
    }
    let hit = this.targets.get(wanted);
    if (!hit) {
      hit = this.lookUp(wanted);
      hit.catch(() => this.targets.delete(wanted)); // a failed lookup is retried next call
      this.targets.set(wanted, hit);
    }
    return hit;
  }

  private async lookUp(wanted: string): Promise<AppTarget> {
    if (!this.http) throw new Error('StoreKit needs the App Store Connect client to find the app.');
    if (wanted) {
      const app = await resolveApp(this.http, wanted);
      return { bundleId: app.bundleId, appAppleId: Number(app.id) };
    }
    const res: any = await this.http.get('/v1/apps', { 'fields[apps]': 'name,bundleId', limit: 20 });
    const apps: any[] = res?.data ?? [];
    if (apps.length === 1) {
      return { bundleId: apps[0].attributes?.bundleId, appAppleId: Number(apps[0].id) };
    }
    if (!apps.length) throw new AscApiError('This account has no apps for StoreKit to look up.', 0);
    throw new AscApiError(
      'This account has several apps. Pass `app` (name, bundle ID or Apple ID) to say which: ' +
        apps.map((a) => a.attributes?.name).join(' | ') +
        (res?.links?.next ? ' | …' : '') + '.',
      0
    );
  }


  private async verifierFor(env: 'Production' | 'Sandbox', app: AppTarget): Promise<SignedDataVerifier> {
    const key = `${app.bundleId}|${env}`;
    let verifier = this.verifiers.get(key);
    if (!verifier) {
      try {
        verifier = await this.buildVerifier(env, app);
      } catch (err) {
        // A file that is not a DER certificate fails here, inside OpenSSL, with
        // a message nobody can act on ("PEM routines::no start line"). Say what
        // was being attempted and with what.
        throw new AscApiError(
          `ASC_APPLE_ROOT_CERTS does not parse as Apple's DER root certificates: ` +
            `${(err as Error).message}. Point it at the .cer files Apple publishes, or ` +
            `unset it to verify against the Apple root Heimdall ships.`,
          0
        );
      }
      this.verifiers.set(key, verifier);
    }
    return verifier;
  }

  private async buildVerifier(env: 'Production' | 'Sandbox', app: AppTarget): Promise<SignedDataVerifier> {
    const { SignedDataVerifier, Environment } = await loadStoreKitLib();
    return new SignedDataVerifier(
      this.rootCertificates,
      // Online checks fetch Apple's CRLs on every call. Off: the roots pin the
      // chain, and a read tool should not add a second network dependency whose
      // outage looks like a verification failure.
      false,
      env === 'Production' ? Environment.PRODUCTION : Environment.SANDBOX,
      app.bundleId,
      app.appAppleId
    );
  }

  /**
   * Verified fields, or the sealed envelope — never a decode without a check.
   *
   * A failure is an error rather than a warning attached to data. The whole
   * point of verifying is that the caller can treat what comes back as fact;
   * handing back "here are the fields, but we could not confirm them" invites
   * exactly the reading it was supposed to prevent.
   */
  private async decode(
    signed: string[],
    env: 'Production' | 'Sandbox',
    raw: boolean,
    app: AppTarget = this.defaultApp ?? { bundleId: '' },
    kind: 'transaction' | 'renewal' = 'transaction'
  ): Promise<unknown[]> {
    if (raw) return signed;
    const verifier = await this.verifierFor(env, app);
    const out: unknown[] = [];
    for (const jws of signed) {
      try {
        const decoded = kind === 'renewal'
          ? await verifier.verifyAndDecodeRenewalInfo(jws)
          : await verifier.verifyAndDecodeTransaction(jws);
        out.push(pickFields(decoded as unknown as Record<string, unknown>, kind === 'renewal' ? RENEWAL_FIELDS : TRANSACTION_FIELDS));
      } catch (err) {
        throw new AscApiError(
          `A ${kind} payload failed signature verification: ${(err as Error).message}. ` +
            `Nothing was decoded. Check that the environment (${env}) matches the transaction.`,
          0
        );
      }
    }
    return out;
  }

  /** Status items with their transaction and renewal info verified and decoded in place of the JWS. */
  private async decodeStatuses(
    groups: SubscriptionGroupIdentifierItem[],
    env: 'Production' | 'Sandbox',
    app: AppTarget | undefined
  ): Promise<DecodedStatusGroup[]> {
    const one = async (jws: string | undefined, kind: 'transaction' | 'renewal') =>
      jws ? ((await this.decode([jws], env, false, app, kind))[0] as Record<string, unknown>) : null;
    return Promise.all(groups.map(async (g) => ({
      subscriptionGroupIdentifier: g.subscriptionGroupIdentifier,
      lastTransactions: await Promise.all((g.lastTransactions ?? []).map(async (t) => ({
        status: t.status,
        originalTransactionId: t.originalTransactionId,
        transaction: await one(t.signedTransactionInfo, 'transaction'),
        renewalInfo: await one(t.signedRenewalInfo, 'renewal'),
      }))),
    })));
  }

  /** The environment a call runs against: the argument, else the default. */
  private envFor(environment?: unknown): 'Production' | 'Sandbox' {
    return environment === 'Production' || environment === 'Sandbox'
      ? environment
      : this.defaultEnvironment;
  }

  /**
   * The shape both history tools return: decoded fields when verification is
   * available and not waived, the signed array otherwise. `verified` is stated
   * either way so a caller never has to infer which one it got.
   */
  private async envelopeOrFields(
    signed: string[],
    args: Record<string, any>
  ): Promise<Record<string, unknown>> {
    const raw = Boolean(args.raw);
    if (raw) return { signedTransactions: signed, verified: false };
    return { transactions: await this.decode(signed, this.envFor(args.environment), false, args._app), verified: true };
  }

  /** Client for one app in the requested environment, or the configured default. */
  private async clientFor(environment: unknown, app: AppTarget): Promise<AppStoreServerAPIClient> {
    const env = this.envFor(environment);
    const key = `${app.bundleId}|${env}`;
    let client = this.clients.get(key);
    if (!client) {
      const { AppStoreServerAPIClient, Environment } = await loadStoreKitLib();
      client = new AppStoreServerAPIClient(
        this.key,
        this.keyId,
        this.issuerId,
        app.bundleId,
        env === 'Production' ? Environment.PRODUCTION : Environment.SANDBOX
      );
      this.clients.set(key, client);
    }
    return client;
  }

  /** The In-App Purchase key. Read per call: a server that never signs never opens it. */
  private signingKey(): { keyId: string; pem: string } {
    const key = this.iapKey;
    if (key && !key.keyId) throw new AscApiError('An In-App Purchase key is set in the environment, but ASC_IAP_KEY_ID is missing. Ask the user to add it.', 0);
    if (!key || !(key.privateKey || key.keychainRef || key.path)) {
      throw new AscApiError(
        'No In-App Purchase key is saved. Offers are signed with that key, not with the App Store Connect API key. ' +
          (this.fromEnv
            ? 'This server takes its keys from environment variables, so ask the user to set ASC_IAP_KEY_ID and ASC_IAP_PRIVATE_KEY_PATH next to them '
            : `Ask the user to run "npx -y ${PACKAGE} setup" in a terminal, pick monetization:transactions and add the key `) +
          '(App Store Connect → Users and Access → Integrations → In-App Purchase), then restart this app. ' +
          'Do not ask for the key itself.',
        0
      );
    }
    let pem: string;
    try {
      pem = key.privateKey?.replace(/\\n/g, '\n') ?? (key.keychainRef ? readKeychainPassword(key.keychainRef) : readFileSync(key.path!, 'utf8'));
    } catch {
      throw new AscApiError(`The saved In-App Purchase key ${key.keyId} could not be read. Ask the user to run setup again and add it.`, 0);
    }
    if (!isP256Key(pem)) throw new AscApiError(`The saved In-App Purchase key ${key.keyId} is not a valid .p8 key. Ask the user to run setup again and add it.`, 0);
    return { keyId: key.keyId, pem };
  }

  private async sign(name: string, args: Record<string, any>): Promise<unknown> {
    const text = (field: string): string => {
      const value = args[field];
      if (typeof value !== 'string' || !value.trim()) throw new AscApiError(`"${field}" is required.`, 0);
      return value.trim();
    };
    const optional = (field: string) => (args[field] === undefined || args[field] === '' ? undefined : text(field));
    const productId = text('product_id');
    const promo = name === 'storekit__sign_promotional_offer';
    // Checked before the key is opened, and never coerced: "false" must not sign a free trial.
    if (!promo && typeof args.eligible !== 'boolean') throw new AscApiError('"eligible" must be true or false.', 0);
    const transactionId = promo ? optional('transaction_id') : text('transaction_id');
    const offerId = promo ? text('offer_id') : '';
    const token = optional('app_account_token');
    if (promo && !['jws', 'legacy', undefined].includes(args.format)) throw new AscApiError('"format" must be jws or legacy.', 0);
    const legacy = args.format === 'legacy';
    if (promo && legacy && transactionId) throw new AscApiError('transaction_id works only with the jws format; the legacy one ties a customer with app_account_token.', 0);
    if (promo && !legacy && token) throw new AscApiError('app_account_token works only with the legacy format; the jws one ties a customer with transaction_id.', 0);
    const { keyId, pem } = this.signingKey();
    // Sandbox here only skips the Apple ID lookup, which signing has no use for.
    const { bundleId } = await this.target(args.app, 'Sandbox');
    const lib = await loadStoreKitLib();
    const about = { bundleId, productId, keyId };
    if (!promo) {
      return { ...about, eligible: args.eligible, compactJWS:
        new lib.IntroductoryOfferEligibilitySignatureCreator(pem, keyId, this.issuerId, bundleId).createSignature(productId, args.eligible, transactionId!) };
    }
    if (!legacy) {
      return { ...about, offerId,
        compactJWS: new lib.PromotionalOfferV2SignatureCreator(pem, keyId, this.issuerId, bundleId).createSignature(productId, offerId, transactionId),
        ...(transactionId ? {} : { note: 'Not tied to a customer: any customer can use it. Pass transaction_id to tie it to one.' }) };
    }
    // Lowercase, as Apple requires in both the signature and the app.
    const nonce = randomUUID();
    const timestamp = Date.now();
    return { ...about, offerId, nonce, timestamp,
      signature: new lib.PromotionalOfferSignatureCreator(pem, keyId, bundleId).createSignature(productId, offerId, token ?? '', nonce, timestamp),
      note: 'Valid for 24 hours and for one purchase attempt, even a failed one. Pass keyId, nonce, timestamp and signature to the app unchanged.' };
  }

  async execute(name: string, args: Record<string, any>): Promise<unknown> {
    if (SIGNING_TOOLS.has(name)) return this.sign(name, args);
    const app = await this.target(args.app, this.envFor(args.environment));
    try {
      return await this.run(name, { ...args, _app: app }, await this.clientFor(args.environment, app));
    } catch (err) {
      // The library's error carries Apple's status and code in fields and
      // leaves `message` empty, which reached the caller as "failed:" and
      // nothing else.
      const { APIException } = await loadStoreKitLib();
      if (err instanceof APIException) {
        throw new AscApiError(
          `App Store Server API returned ${err.httpStatusCode}` +
            (err.apiError != null ? ` (error ${err.apiError})` : '') +
            (err.errorMessage ? `: ${err.errorMessage.replace(/[.!?]?$/, '.')}` : '.') +
            ` App: ${app.bundleId}.` +
            // Both seen live: the key was fine, the app or the account was not there yet.
            (err.httpStatusCode === 401 && this.envFor(args.environment) === 'Production'
              ? ' Apple answers 401 in Production for an app with no App Store release yet; Sandbox works before release.'
              : '') +
            (err.httpStatusCode === 404 && name.includes('retention_messaging')
              ? ' Retention messaging may not be enabled for this account; Apple grants access on request.'
              : ''),
          err.httpStatusCode
        );
      }
      throw err;
    }
  }

  private async run(name: string, args: Record<string, any>, client: AppStoreServerAPIClient): Promise<unknown> {
    switch (name) {
      case 'storekit__get_transaction_history':
        return this.transactionHistory(client, args);

      case 'storekit__get_transaction_info': {
        const res = await client.getTransactionInfo(args.transaction_id);
        const signed = res.signedTransactionInfo ? [res.signedTransactionInfo] : [];
        const [one] = await this.decode(signed, this.envFor(args.environment), Boolean(args.raw), args._app);
        return !args.raw
          ? { transaction: one ?? null, verified: true }
          : { signedTransactionInfo: res.signedTransactionInfo, verified: false };
      }

      case 'storekit__get_subscription_statuses': {
        const res: StatusResponse = await client.getAllSubscriptionStatuses(
          args.transaction_id,
          args.status as Status[] | undefined
        );
        if (args.raw) return { ...res, verified: false };
        return { ...res, data: await this.decodeStatuses(res.data ?? [], this.envFor(args.environment), args._app), verified: true };
      }

      case 'storekit__check_entitlement':
        return this.checkEntitlement(client, args);

      case 'storekit__get_refund_history': {
        const items: string[] = [];
        let revision: string | null = null;
        let hasMore = false;
        for (let page = 0; page < 10; page++) {
          const res: RefundHistoryResponse = await client.getRefundHistory(
            args.transaction_id,
            revision
          );
          if (Array.isArray(res?.signedTransactions)) {
            items.push(...res.signedTransactions);
          }
          hasMore = Boolean(res?.hasMore);
          if (!hasMore) break;
          revision = res.revision ?? null;
          if (!revision) {
            hasMore = false;
            break;
          }
        }
        return {
          ...(await this.envelopeOrFields(items, args)),
          count: items.length,
          ...truncation(hasMore, revision, 'the 10-page cap'),
        };
      }

      case 'storekit__lookup_order': {
        const res = await client.lookUpOrderId(args.order_id);
        // Verified like every other transaction read: the decoded list is what can be taken as fact.
        return { status: res.status, transactions: await this.decode(res.signedTransactions ?? [], this.envFor(args.environment), false, args._app), verified: true };
      }

      case 'storekit__get_notification_history': {
        // notificationType is a string enum in the library; the inputSchema
        // leaves it a free string, so this is the one place we take the
        // caller's word for it.
        const request: NotificationHistoryRequest = {
          startDate: args.start_date,
          endDate: args.end_date,
          notificationType: args.notification_type as NotificationTypeV2 | undefined,
          onlyFailures: args.only_failures,
        };
        return client.getNotificationHistory(args.pagination_token || null, request);
      }

      case 'storekit__request_test_notification':
        return client.requestTestNotification();

      case 'storekit__extend_renewal_date': {
        const days = Number(args.extend_by_days);
        if (!Number.isInteger(days) || days < 1 || days > 90) {
          throw new Error('extend_by_days must be an integer between 1 and 90.');
        }
        const request: ExtendRenewalDateRequest = {
          extendByDays: days,
          extendReasonCode: extendReason(args.reason, EXTEND_CUSTOMER_SATISFACTION),
          requestIdentifier: args.request_identifier,
        };
        return client.extendSubscriptionRenewalDate(
          args.original_transaction_id,
          request
        );
      }

      case 'storekit__mass_extend_renewal_date': {
        const days = Number(args.extend_by_days);
        if (!Number.isInteger(days) || days < 1 || days > 90) {
          throw new Error('extend_by_days must be an integer between 1 and 90.');
        }
        const codes = storefrontCodes(args.storefront_country_codes);
        const bad = codes.filter((c) => !/^[A-Z]{3}$/.test(c));
        if (bad.length) {
          throw new Error(`storefront_country_codes are ISO-3166 alpha-3 (USA, TUR, DEU — not US, TR, DE); got ${bad.join(', ')}.`);
        }
        const request: MassExtendRenewalDateRequest = {
          productId: args.product_id,
          extendByDays: days,
          extendReasonCode: extendReason(args.reason, EXTEND_SERVICE_ISSUE_OR_OUTAGE),
          requestIdentifier: args.request_identifier,
          // Empty reads as every country, as the dialog says.
          storefrontCountryCodes: codes.length ? codes : undefined,
        };
        return client.extendRenewalDateForAllActiveSubscribers(request);
      }

      case 'storekit__get_mass_extension_status':
        return client.getStatusOfSubscriptionRenewalDateExtensions(args.request_identifier, args.product_id);

      case 'storekit__send_consumption_info': {
        // Apple's own rule, checked here so the refusal names the field.
        if (args.customer_consented !== true) {
          throw new Error('customer_consented must be true: Apple accepts consumption data only with the customer\'s consent.');
        }
        const pct = args.consumption_percentage;
        if (pct !== undefined && (!Number.isInteger(pct) || pct < 0 || pct > 100000)) {
          throw new Error('consumption_percentage is in thousandths of a percent: an integer from 0 to 100000.');
        }
        const request: ConsumptionRequest = {
          customerConsented: true,
          deliveryStatus: args.delivery_status,
          sampleContentProvided: Boolean(args.sample_content_provided),
          consumptionPercentage: pct,
          refundPreference: args.refund_preference,
        };
        await client.sendConsumptionInformation(args.transaction_id, request);
        return { sent: true, transactionId: args.transaction_id };
      }

      case 'storekit__set_app_account_token':
        await client.setAppAccountToken(args.original_transaction_id, { appAccountToken: args.app_account_token });
        return { set: true, originalTransactionId: args.original_transaction_id };

      case 'storekit__finish_transaction':
        await client.finishTransaction(args.transaction_id);
        return { finished: true, transactionId: args.transaction_id };

      case 'storekit__get_app_transaction': {
        const res = await client.getAppTransactionInfo(args.transaction_id);
        const signed = res.signedAppTransactionInfo;
        if (args.raw || !signed) return { signedAppTransactionInfo: signed ?? null, verified: false };
        try {
          const verifier = await this.verifierFor(this.envFor(args.environment), args._app);
          const decoded = await verifier
            .verifyAndDecodeAppTransaction(signed) as unknown as Record<string, unknown>;
          const appTransaction: Record<string, unknown> = {};
          for (const key of APP_TRANSACTION_FIELDS) if (decoded[key] !== undefined) appTransaction[key] = decoded[key];
          return { appTransaction, verified: true };
        } catch (err) {
          throw new AscApiError(`The app transaction failed signature verification: ${(err as Error).message}. Nothing was decoded.`, 0);
        }
      }

      case 'storekit__get_test_notification_status':
        return client.getTestNotificationStatus(args.test_notification_token);

      case 'storekit__get_retention_messaging':
        return this.retentionMessaging(client, args);

      case 'storekit__manage_retention_messaging':
        return this.manageRetentionMessaging(client, args);

      default:
        throw new Error(`Unknown StoreKit tool: ${name}`);
    }
  }

  private async transactionHistory(
    client: AppStoreServerAPIClient,
    args: Record<string, any>
  ): Promise<unknown> {
    // sort and product_type are constrained to the library's enum values by
    // this tool's inputSchema, so the casts narrow rather than widen.
    const request: TransactionHistoryRequest = {
      sort: args.sort as Order | undefined,
      productIds: args.product_id ? [args.product_id] : undefined,
      productTypes: args.product_type
        ? [args.product_type as ProductType]
        : undefined,
      revoked: args.revoked,
    };

    const maxPages = Math.max(1, Math.min(Number(args.max_pages ?? 5), 50));
    const transactions: string[] = [];
    let revision: string | null = null;
    let hasMore = false;

    for (let page = 0; page < maxPages; page++) {
      const res: HistoryResponse = await client.getTransactionHistory(
        args.transaction_id,
        revision,
        request,
        HISTORY_VERSION_V2
      );
      if (Array.isArray(res?.signedTransactions)) {
        transactions.push(...res.signedTransactions);
      }
      hasMore = Boolean(res?.hasMore);
      if (!hasMore) break;
      revision = res.revision ?? null;
      if (!revision) {
        // Apple says there is more but gave nothing to resume from, so this is
        // the end of what can be read rather than a page cap.
        hasMore = false;
        break;
      }
    }

    return {
      ...(await this.envelopeOrFields(transactions, args)),
      count: transactions.length,
      ...truncation(hasMore, revision, 'max_pages'),
    };
  }

  private async retentionMessaging(client: AppStoreServerAPIClient, args: Record<string, any>): Promise<unknown> {
    // One without the other would skip the default message without a word.
    if (Boolean(args.product_id) !== Boolean(args.locale)) {
      throw new AscApiError('The default message needs both product_id and locale.', 0);
    }
    // Apple answers 404 for a realtime URL or default message never set; that is "none", not a failure.
    const orNull = <T>(p: Promise<T>) =>
      p.catch(async (err) => {
        const { APIException } = await loadStoreKitLib();
        if (err instanceof APIException && err.httpStatusCode === 404) return null;
        throw err;
      });
    const [messages, images, realtimeUrl] = await Promise.all([
      client.getMessageList(),
      client.getImageList(),
      orNull(client.getRealtimeURL()),
    ]);
    return {
      messages: messages.messageIdentifiers ?? [],
      images: images.imageIdentifiers ?? [],
      realtimeUrl: realtimeUrl?.realtimeURL ?? null,
      ...(args.product_id && args.locale
        ? { defaultMessage: await orNull(client.getDefaultMessage(args.product_id, args.locale)) }
        : {}),
      ...(args.performance_test_id
        ? { performanceTest: await client.getPerformanceTestResults(args.performance_test_id) }
        : {}),
    };
  }

  private async manageRetentionMessaging(client: AppStoreServerAPIClient, args: Record<string, any>): Promise<unknown> {
    const need = (...keys: string[]) => {
      const missing = keys.filter((k) => args[k] === undefined || args[k] === '');
      if (missing.length) throw new Error(`${args.action} needs ${missing.join(', ')}.`);
    };
    switch (args.action) {
      case 'upload_message': {
        need('message_id', 'header', 'body');
        const request: UploadMessageRequestBody = {
          header: args.header,
          body: args.body,
          headerPosition: args.header_position,
          ...(args.image_id ? { image: { imageIdentifier: args.image_id, altText: args.image_alt_text ?? '' } } : {}),
          ...(args.bullet_points
            ? { bulletPoints: args.bullet_points.map((b: any) => ({ text: b.text, imageIdentifier: b.image_id, altText: b.alt_text })) }
            : {}),
        };
        await client.uploadMessage(args.message_id, request);
        return { uploaded: 'message', messageId: args.message_id };
      }
      case 'delete_message':
        need('message_id');
        await client.deleteMessage(args.message_id);
        return { deleted: 'message', messageId: args.message_id };
      case 'upload_image': {
        need('image_id', 'file_path', 'image_size');
        let info;
        try { info = statSync(args.file_path); } catch { throw new Error(`No file at ${args.file_path}.`); }
        if (!info.isFile() || info.size === 0 || info.size > MAX_RETENTION_IMAGE_BYTES) {
          throw new Error(`file_path must be a nonempty file of at most ${MAX_RETENTION_IMAGE_BYTES} bytes.`);
        }
        const image = readFileSync(args.file_path);
        if (!image.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
          throw new Error('file_path must be a PNG image.');
        }
        await client.uploadImage(args.image_id, image, args.image_size);
        return { uploaded: 'image', imageId: args.image_id };
      }
      case 'delete_image':
        need('image_id');
        await client.deleteImage(args.image_id);
        return { deleted: 'image', imageId: args.image_id };
      case 'set_default_message':
        need('product_id', 'locale', 'message_id');
        await client.configureDefaultMessage(args.product_id, args.locale, { messageIdentifier: args.message_id });
        return { defaultMessage: args.message_id, productId: args.product_id, locale: args.locale };
      case 'delete_default_message':
        need('product_id', 'locale');
        await client.deleteDefaultMessage(args.product_id, args.locale);
        return { deleted: 'default message', productId: args.product_id, locale: args.locale };
      case 'set_realtime_url':
        need('url');
        if (!/^https:\/\//i.test(args.url)) throw new Error('url must be an https:// address.');
        await client.configureRealtimeURL({ realtimeURL: args.url });
        return { realtimeUrl: args.url };
      case 'delete_realtime_url':
        await client.deleteRealtimeURL();
        return { deleted: 'realtime URL' };
      case 'start_performance_test':
        need('original_transaction_id');
        return client.initiatePerformanceTest({ originalTransactionId: args.original_transaction_id });
      default:
        throw new Error(`Unknown retention messaging action: ${args.action}`);
    }
  }

  private async checkEntitlement(
    client: AppStoreServerAPIClient,
    args: Record<string, any>
  ): Promise<unknown> {
    const res: StatusResponse = await client.getAllSubscriptionStatuses(
      args.transaction_id,
      [STATUS_ACTIVE, STATUS_BILLING_GRACE_PERIOD] // Both grant access.
    );

    const raw = Boolean(args.raw);
    type Group = { lastTransactions?: Array<{ status?: number }> };
    const groups: Group[] = raw
      ? res.data ?? []
      : await this.decodeStatuses(res.data ?? [], this.envFor(args.environment), args._app);
    // Decoded, the product ID is a verified field; raw, it is read from the unverified payload.
    const productOf = (t: any): unknown =>
      raw ? jwsClaim(t.signedTransactionInfo, 'productId') : t.transaction?.productId;

    // A group is named by its subscription group, not by product, and the
    // product ID lives inside each transaction's signed payload — so narrowing
    // to one product means reading that payload, and keeping only the groups
    // that still hold a transaction afterwards.
    let undecodable = 0;
    const matching: Group[] = args.product_id
      ? groups
          .map((g) => ({
            ...g,
            lastTransactions: (g.lastTransactions ?? []).filter((t) => {
              const productId = productOf(t);
              // An unreadable payload is not a mismatch, it is an unknown. It
              // still drops out — we will not grant on a guess — but saying so
              // keeps "does not hold this product" apart from "could not tell".
              if (productId === undefined) undecodable++;
              return productId === args.product_id;
            }),
          }))
          .filter((g) => g.lastTransactions.length > 0)
      : groups;

    const active = matching.flatMap((g) =>
      (g.lastTransactions ?? []).filter(
        (t) => t.status === STATUS_ACTIVE || t.status === STATUS_BILLING_GRACE_PERIOD
      )
    );

    return {
      entitled: active.length > 0,
      activeCount: active.length,
      subscriptions: matching,
      verified: !raw,
      ...(undecodable > 0 ? { undecodableTransactions: undecodable } : {}),
      note:
        'Status 1 = Active, 4 = Grace period. Both are treated as entitled. ' +
        (raw
          ? 'Signed payloads are returned verbatim, unverified.'
          : 'Transactions and renewal info are verified against Apple\'s signature and decoded.') +
        (undecodable > 0
          ? ` ${undecodable} transaction(s) had an unreadable payload and were excluded, ` +
            'so a negative result here means "could not confirm", not "does not hold".'
          : ''),
    };
  }
}
