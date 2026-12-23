// AUTO-GENERATED — do not edit by hand.
// Profile chunk: monetization (161 operations, 58 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "app_price_points_v3.equalizations.list",
    "domain": "pricing",
    "method": "GET",
    "path": "/v3/appPricePoints/{id}/equalizations",
    "description": "List the equalizations belonging to an app price points v3.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_price_points_v3.get",
    "domain": "pricing",
    "method": "GET",
    "path": "/v3/appPricePoints/{id}",
    "description": "Read one app price points v3 by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appPricePoints]",
        "type": "array",
        "description": "the fields to include for returned resources of type appPricePoints Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "customerPrice",
          "proceeds",
          "app",
          "equalizations",
          "territory"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_price_schedules.automatic_prices.list",
    "domain": "pricing",
    "method": "GET",
    "path": "/v1/appPriceSchedules/{id}/automaticPrices",
    "description": "List the automatic prices belonging to an app price schedule.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[startDate]",
        "type": "array",
        "description": "filter by attribute 'startDate'"
      },
      {
        "name": "filter[endDate]",
        "type": "array",
        "description": "filter by attribute 'endDate'"
      },
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=appPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "appPricePoint",
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_price_schedules.base_territory.get",
    "domain": "pricing",
    "method": "GET",
    "path": "/v1/appPriceSchedules/{id}/baseTerritory",
    "description": "Read the base territory for an app price schedule.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "app_price_schedules.create",
    "domain": "pricing",
    "method": "POST",
    "path": "/v1/appPriceSchedules",
    "description": "Change or set an app's price: create a price schedule with base territory and manual prices. Find price point IDs with apps__price_points__list first.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppPriceScheduleCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "app_price_schedules.get",
    "domain": "pricing",
    "method": "GET",
    "path": "/v1/appPriceSchedules/{id}",
    "description": "Read one app price schedule by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appPriceSchedules]",
        "type": "array",
        "description": "the fields to include for returned resources of type appPriceSchedules Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "app",
          "baseTerritory",
          "manualPrices",
          "automaticPrices"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "baseTerritory",
          "manualPrices",
          "automaticPrices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_price_schedules.manual_prices.list",
    "domain": "pricing",
    "method": "GET",
    "path": "/v1/appPriceSchedules/{id}/manualPrices",
    "description": "List the manual prices belonging to an app price schedule.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[startDate]",
        "type": "array",
        "description": "filter by attribute 'startDate'"
      },
      {
        "name": "filter[endDate]",
        "type": "array",
        "description": "filter by attribute 'endDate'"
      },
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=appPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "appPricePoint",
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_price_points.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appPricePoints",
    "description": "List the allowed price points for an app's purchase price. Filter by territory (country) to find the price point ID matching the price you want to set.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "fields[appPricePoints]",
        "type": "array",
        "description": "the fields to include for returned resources of type appPricePoints Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "customerPrice",
          "proceeds",
          "app",
          "equalizations",
          "territory"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_price_schedule.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appPriceSchedule",
    "description": "Read the app price schedule for an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "baseTerritory",
          "manualPrices",
          "automaticPrices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.promoted_purchases.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/promotedPurchases",
    "description": "List the promoted purchases belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[promotedPurchases]",
        "type": "array",
        "description": "the fields to include for returned resources of type promotedPurchases Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "visibleForAllUsers",
          "enabled",
          "state",
          "inAppPurchaseV2",
          "subscription"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchaseV2",
          "subscription"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.promoted_purchases.replace",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/apps/{id}/relationships/promotedPurchases",
    "description": "Replace the full set of promoted purchases linked to an app.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppPromotedPurchasesLinkagesRequest",
    "risk": "revenue"
  },
  {
    "name": "apps.retention_messages.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/retentionMessages",
    "description": "List the retention messages belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[retentionMessages]",
        "type": "array",
        "description": "the fields to include for returned resources of type retentionMessages Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "versions",
          "subscriptions"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "versions",
          "subscriptions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.subscription_grace_period.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/subscriptionGracePeriod",
    "description": "Read the subscription grace period for an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_app_store_review_screenshots.update",
    "domain": "iap",
    "method": "PATCH",
    "path": "/v1/inAppPurchaseAppStoreReviewScreenshots/{id}",
    "description": "Commit the uploaded reviewer screenshot for an in-app purchase after the file transfer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseAppStoreReviewScreenshotUpdateRequest",
    "risk": "low"
  },
  {
    "name": "in_app_purchase_availabilities.available_territories.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseAvailabilities/{id}/availableTerritories",
    "description": "List the available territories belonging to an in-app purchase availability.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_availabilities.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v1/inAppPurchaseAvailabilities",
    "description": "Create an in-app purchase availability.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseAvailabilityCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_availabilities.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseAvailabilities/{id}",
    "description": "Read one in-app purchase availability by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchaseAvailabilities]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchaseAvailabilities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "availableInNewTerritories",
          "availableTerritories"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "availableTerritories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_localizations_v2.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v2/inAppPurchaseLocalizations",
    "description": "Create a in-app purchase localization on an existing editable version ID. List versions and reuse the open draft; after 409 ALREADY_EXISTS, list again to find its ID.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseLocalizationV2CreateRequest",
    "risk": "public"
  },
  {
    "name": "in_app_purchase_localizations_v2.delete",
    "domain": "iap",
    "method": "DELETE",
    "path": "/v2/inAppPurchaseLocalizations/{id}",
    "description": "Delete an in-app purchase localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "in_app_purchase_localizations_v2.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchaseLocalizations/{id}",
    "description": "Read a in-app purchase localization by ID and see its version relationship.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchaseLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchaseLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "locale",
          "description",
          "version"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_localizations_v2.update",
    "domain": "iap",
    "method": "PATCH",
    "path": "/v2/inAppPurchaseLocalizations/{id}",
    "description": "Update a in-app purchase localization by ID on its editable version draft.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseLocalizationV2UpdateRequest",
    "risk": "public"
  },
  {
    "name": "in_app_purchase_offer_code_custom_codes.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v1/inAppPurchaseOfferCodeCustomCodes",
    "description": "Create an in-app purchase offer code custom code.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseOfferCodeCustomCodeCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_offer_code_custom_codes.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseOfferCodeCustomCodes/{id}",
    "description": "Read one in-app purchase offer code custom code by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchaseOfferCodeCustomCodes]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchaseOfferCodeCustomCodes Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "customCode",
          "numberOfCodes",
          "createdDate",
          "expirationDate",
          "active",
          "createdByActor",
          "deactivatedByActor"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "createdByActor",
          "deactivatedByActor"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_offer_code_custom_codes.update",
    "domain": "iap",
    "method": "PATCH",
    "path": "/v1/inAppPurchaseOfferCodeCustomCodes/{id}",
    "description": "Update an in-app purchase offer code custom code.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseOfferCodeCustomCodeUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_offer_code_one_time_use_codes.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v1/inAppPurchaseOfferCodeOneTimeUseCodes",
    "description": "Create an in-app purchase offer code one time use code.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseOfferCodeOneTimeUseCodeCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_offer_code_one_time_use_codes.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}",
    "description": "Read one in-app purchase offer code one time use code by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchaseOfferCodeOneTimeUseCodes]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchaseOfferCodeOneTimeUseCodes Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "numberOfCodes",
          "createdDate",
          "expirationDate",
          "active",
          "environment",
          "values",
          "createdByActor",
          "deactivatedByActor"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "createdByActor",
          "deactivatedByActor"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_offer_code_one_time_use_codes.update",
    "domain": "iap",
    "method": "PATCH",
    "path": "/v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}",
    "description": "Update an in-app purchase offer code one time use code.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseOfferCodeOneTimeUseCodeUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_offer_code_one_time_use_codes.values.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}/values",
    "description": "Read the value for an in-app purchase offer code one time use code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "accept": "text/csv"
  },
  {
    "name": "in_app_purchase_offer_codes.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v1/inAppPurchaseOfferCodes",
    "description": "Create an in-app purchase offer code.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseOfferCodeCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_offer_codes.custom_codes.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseOfferCodes/{id}/customCodes",
    "description": "List the custom codes belonging to an in-app purchase offer code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "createdByActor",
          "deactivatedByActor"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_offer_codes.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseOfferCodes/{id}",
    "description": "Read one in-app purchase offer code by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchaseOfferCodes]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchaseOfferCodes Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "customerEligibilities",
          "productionCodeCount",
          "sandboxCodeCount",
          "active",
          "oneTimeUseCodes",
          "customCodes",
          "prices"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "oneTimeUseCodes",
          "customCodes",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_offer_codes.one_time_use_codes.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseOfferCodes/{id}/oneTimeUseCodes",
    "description": "List the one time use codes belonging to an in-app purchase offer code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "createdByActor",
          "deactivatedByActor"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_offer_codes.prices.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseOfferCodes/{id}/prices",
    "description": "List the prices belonging to an in-app purchase offer code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territory",
          "pricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_offer_codes.update",
    "domain": "iap",
    "method": "PATCH",
    "path": "/v1/inAppPurchaseOfferCodes/{id}",
    "description": "Update an in-app purchase offer code.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseOfferCodeUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_price_points.equalizations.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchasePricePoints/{id}/equalizations",
    "description": "List the equalizations belonging to an in-app purchase price point.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "filter[inAppPurchaseV2]",
        "type": "array",
        "description": "filter by id(s) of related 'inAppPurchaseV2' Takes a 'inAppPurchaseV2' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_price_schedules.automatic_prices.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchasePriceSchedules/{id}/automaticPrices",
    "description": "List the automatic prices belonging to an in-app purchase price schedule.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=inAppPurchasePricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "inAppPurchasePricePoint",
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_price_schedules.base_territory.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchasePriceSchedules/{id}/baseTerritory",
    "description": "Read the base territory for an in-app purchase price schedule.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_price_schedules.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v1/inAppPurchasePriceSchedules",
    "description": "Change or set an in-app purchase (IAP) price: create a price schedule from price point IDs. Find them with iaps_v2__price_points__list, filtered by territory.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchasePriceScheduleCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchase_price_schedules.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchasePriceSchedules/{id}",
    "description": "Read one in-app purchase price schedule by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchasePriceSchedules]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchasePriceSchedules Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "baseTerritory",
          "manualPrices",
          "automaticPrices"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "baseTerritory",
          "manualPrices",
          "automaticPrices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_price_schedules.manual_prices.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchasePriceSchedules/{id}/manualPrices",
    "description": "List the manual prices belonging to an in-app purchase price schedule.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=inAppPurchasePricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "inAppPurchasePricePoint",
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_versions.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v1/inAppPurchaseVersions",
    "description": "Create one editable in-app purchase review version. List versions first and reuse an existing PREPARE_FOR_SUBMISSION or DEVELOPER_REJECTED draft. Apple permits one open draft per product; if create returns 409 ALREADY_EXISTS, list again and use the draft ID in the error detail. Draft versions cannot be deleted.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseVersionCreateRequest",
    "risk": "release"
  },
  {
    "name": "in_app_purchase_versions.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseVersions/{id}",
    "description": "Read a in-app purchase review version by ID, including its version number and review state.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchaseVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchaseVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "inAppPurchase",
          "image",
          "images",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchase",
          "image",
          "images",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_versions.image.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseVersions/{id}/image",
    "description": "Read the image for an in-app purchase version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "in_app_purchase_versions.localizations.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/inAppPurchaseVersions/{id}/localizations",
    "description": "List the localizations belonging to an in-app purchase version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.content.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}/content",
    "description": "Read the content for an in-app purchases (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchaseV2"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v2/inAppPurchases",
    "description": "Create an in-app purchase. Set the product ID, type (CONSUMABLE, NON_CONSUMABLE, NON_RENEWING_SUBSCRIPTION) and reference name.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseV2CreateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchases_v2.delete",
    "domain": "iap",
    "method": "DELETE",
    "path": "/v2/inAppPurchases/{id}",
    "description": "Delete an in-app purchases (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "in_app_purchases_v2.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}",
    "description": "Read one in-app purchases (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[inAppPurchases]",
        "type": "array",
        "description": "the fields to include for returned resources of type inAppPurchases Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "productId",
          "inAppPurchaseType",
          "state",
          "reviewNote",
          "familySharable",
          "contentHosting",
          "inAppPurchaseLocalizations",
          "pricePoints",
          "content",
          "appStoreReviewScreenshot",
          "promotedPurchase",
          "iapPriceSchedule",
          "inAppPurchaseAvailability",
          "images",
          "offerCodes",
          "versions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchaseLocalizations",
          "pricePoints",
          "content",
          "appStoreReviewScreenshot",
          "promotedPurchase",
          "iapPriceSchedule",
          "inAppPurchaseAvailability",
          "images",
          "offerCodes",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.iap_price_schedule.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}/iapPriceSchedule",
    "description": "Read the IAP price schedule for an in-app purchases (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "baseTerritory",
          "manualPrices",
          "automaticPrices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.in_app_purchase_availability.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}/inAppPurchaseAvailability",
    "description": "Read the in-app purchase availability for an in-app purchases (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "availableTerritories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.offer_codes.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}/offerCodes",
    "description": "List the offer codes belonging to an in-app purchases (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by territory Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "oneTimeUseCodes",
          "customCodes",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.price_points.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}/pricePoints",
    "description": "List the allowed price points for an in-app purchase. Filter by territory (country) to find the price point ID for a specific price before scheduling a price change.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.promoted_purchase.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}/promotedPurchase",
    "description": "Read the promoted purchase for an in-app purchases (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchaseV2",
          "subscription"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "in_app_purchases_v2.update",
    "domain": "iap",
    "method": "PATCH",
    "path": "/v2/inAppPurchases/{id}",
    "description": "Update an in-app purchases (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "InAppPurchaseV2UpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "in_app_purchases_v2.versions.list",
    "domain": "iap",
    "method": "GET",
    "path": "/v2/inAppPurchases/{id}/versions",
    "description": "List the versions belonging to an in-app purchases (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "PREPARE_FOR_SUBMISSION",
          "READY_FOR_REVIEW",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "ACCEPTED",
          "APPROVED",
          "REPLACED_WITH_NEW_VERSION",
          "REJECTED",
          "DEVELOPER_REJECTED"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchase",
          "image",
          "images",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "promoted_purchases.create",
    "domain": "iap",
    "method": "POST",
    "path": "/v1/promotedPurchases",
    "description": "Create a promoted purchase.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "PromotedPurchaseCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "promoted_purchases.delete",
    "domain": "iap",
    "method": "DELETE",
    "path": "/v1/promotedPurchases/{id}",
    "description": "Delete a promoted purchase.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "promoted_purchases.get",
    "domain": "iap",
    "method": "GET",
    "path": "/v1/promotedPurchases/{id}",
    "description": "Read one promoted purchase by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[promotedPurchases]",
        "type": "array",
        "description": "the fields to include for returned resources of type promotedPurchases Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "visibleForAllUsers",
          "enabled",
          "state",
          "inAppPurchaseV2",
          "subscription"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchaseV2",
          "subscription"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "promoted_purchases.update",
    "domain": "iap",
    "method": "PATCH",
    "path": "/v1/promotedPurchases/{id}",
    "description": "Update a promoted purchase.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "PromotedPurchaseUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "retention_message_localizations.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/retentionMessageLocalizations",
    "description": "Create a retention message localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "RetentionMessageLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "retention_message_localizations.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/retentionMessageLocalizations/{id}",
    "description": "Delete a retention message localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "retention_message_localizations.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionMessageLocalizations/{id}",
    "description": "Read one retention message localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[retentionMessageLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type retentionMessageLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "header",
          "body",
          "retentionMessageVersion"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "retentionMessageVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_message_localizations.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/retentionMessageLocalizations/{id}",
    "description": "Change the header and body text of a retention message in one language.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "RetentionMessageLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "retention_message_versions.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/retentionMessageVersions",
    "description": "Start a new version of a retention message to edit its text and submit for review; the approved version stays live meanwhile.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "RetentionMessageVersionCreateRequest",
    "risk": "release"
  },
  {
    "name": "retention_message_versions.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionMessageVersions/{id}",
    "description": "Read one retention message version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[retentionMessageVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type retentionMessageVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "state",
          "retentionMessage",
          "localizations",
          "placement"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "retentionMessage",
          "localizations",
          "placement"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_message_versions.localizations.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionMessageVersions/{id}/localizations",
    "description": "List the localizations belonging to a retention message version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "retentionMessageVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_messages.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/retentionMessages",
    "description": "Create a retention message for an app: what a subscriber sees on starting to cancel a subscription. An app holds at most 10 retention messages.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "RetentionMessageCreateRequest",
    "risk": "low"
  },
  {
    "name": "retention_messages.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/retentionMessages/{id}",
    "description": "Delete a retention message.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "retention_messages.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionMessages/{id}",
    "description": "Read one retention message by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[retentionMessages]",
        "type": "array",
        "description": "the fields to include for returned resources of type retentionMessages Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "versions",
          "subscriptions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "versions",
          "subscriptions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_messages.subscriptions.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionMessages/{id}/subscriptions",
    "description": "List the subscriptions belonging to a retention message.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[productId]",
        "type": "array",
        "description": "filter by attribute 'productId'"
      },
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "MISSING_METADATA",
          "READY_TO_SUBMIT",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "DEVELOPER_ACTION_NEEDED",
          "PENDING_BINARY_APPROVAL",
          "APPROVED",
          "DEVELOPER_REMOVED_FROM_SALE",
          "REMOVED_FROM_SALE",
          "REJECTED"
        ]
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "name",
          "-name"
        ]
      },
      {
        "name": "fields[subscriptions]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "productId",
          "familySharable",
          "state",
          "subscriptionPeriod",
          "reviewNote",
          "groupLevel",
          "multiSeatStatus",
          "marketSettings",
          "subscriptionLocalizations",
          "appStoreReviewScreenshot",
          "group",
          "introductoryOffers",
          "promotionalOffers",
          "offerCodes",
          "prices",
          "pricePoints",
          "promotedPurchase",
          "subscriptionAvailability",
          "winBackOffers",
          "images",
          "planAvailabilities",
          "versions",
          "retentionOffers",
          "retentionMessage",
          "retentionMessageOffers"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscriptionLocalizations",
          "appStoreReviewScreenshot",
          "group",
          "introductoryOffers",
          "promotionalOffers",
          "offerCodes",
          "prices",
          "promotedPurchase",
          "subscriptionAvailability",
          "winBackOffers",
          "images",
          "planAvailabilities",
          "versions",
          "retentionOffers",
          "retentionMessage",
          "retentionMessageOffers"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_messages.versions.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionMessages/{id}/versions",
    "description": "List the versions belonging to a retention message.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "retentionMessage",
          "localizations",
          "placement"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_offers.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/retentionOffers",
    "description": "Create a retention offer for a subscription, shown to subscribers who start to cancel. Each country price goes inline: included retentionOfferPrices, each with a territory and a subscription price point. Link it to the retention message offers to show it. At most 10 per subscription and billing plan.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "RetentionOfferCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "retention_offers.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/retentionOffers/{id}",
    "description": "Delete a retention offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "retention_offers.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionOffers/{id}",
    "description": "Read one retention offer by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[retentionOffers]",
        "type": "array",
        "description": "the fields to include for returned resources of type retentionOffers Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "offerId",
          "duration",
          "offerMode",
          "periodCount",
          "customerEligibilityPaidSubscriptionDurationInMonths",
          "customerEligibilityWaitBetweenOffersInMonths",
          "targetSubscriptionPlanType",
          "subscription",
          "prices"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_offers.prices.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/retentionOffers/{id}/prices",
    "description": "List the prices belonging to a retention offer.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "territory",
          "subscriptionPricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "retention_offers.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/retentionOffers/{id}",
    "description": "Update a retention offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "RetentionOfferUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_app_store_review_screenshots.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionAppStoreReviewScreenshots/{id}",
    "description": "Commit the uploaded reviewer screenshot for a subscription after the file transfer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionAppStoreReviewScreenshotUpdateRequest",
    "risk": "low"
  },
  {
    "name": "subscription_grace_periods.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionGracePeriods/{id}",
    "description": "Read one subscription grace period by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionGracePeriods]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionGracePeriods Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "optIn",
          "sandboxOptIn",
          "duration",
          "renewalType"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_grace_periods.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionGracePeriods/{id}",
    "description": "Update a subscription grace period.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionGracePeriodUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_group_localizations_v2.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v2/subscriptionGroupLocalizations",
    "description": "Create a subscription group localization on an existing editable version ID. List versions and reuse the open draft; after 409 ALREADY_EXISTS, list again to find its ID.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionGroupLocalizationV2CreateRequest",
    "risk": "public"
  },
  {
    "name": "subscription_group_localizations_v2.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v2/subscriptionGroupLocalizations/{id}",
    "description": "Delete a subscription group localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "subscription_group_localizations_v2.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v2/subscriptionGroupLocalizations/{id}",
    "description": "Read a subscription group localization by ID and see its version relationship.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionGroupLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionGroupLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "customAppName",
          "locale",
          "version"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_group_localizations_v2.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v2/subscriptionGroupLocalizations/{id}",
    "description": "Update a subscription group localization by ID on its editable version draft.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionGroupLocalizationV2UpdateRequest",
    "risk": "public"
  },
  {
    "name": "subscription_group_versions.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionGroupVersions",
    "description": "Create one editable subscription group review version. List versions first and reuse an existing PREPARE_FOR_SUBMISSION or DEVELOPER_REJECTED draft. Apple permits one open draft per product; if create returns 409 ALREADY_EXISTS, list again and use the draft ID in the error detail. Draft versions cannot be deleted.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionGroupVersionCreateRequest",
    "risk": "release"
  },
  {
    "name": "subscription_group_versions.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionGroupVersions/{id}",
    "description": "Read a subscription group review version by ID, including its version number and review state.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionGroupVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionGroupVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "subscriptionGroup",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscriptionGroup",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_group_versions.localizations.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionGroupVersions/{id}/localizations",
    "description": "List the localizations belonging to a subscription group version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_groups.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionGroups",
    "description": "Create a subscription group. Subscriptions in the same group are mutually exclusive upgrade/downgrade options.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionGroupCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_groups.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptionGroups/{id}",
    "description": "Delete a subscription group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "subscription_groups.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionGroups/{id}",
    "description": "Read one subscription group by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionGroups]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionGroups Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "subscriptions",
          "subscriptionGroupLocalizations",
          "versions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscriptions",
          "subscriptionGroupLocalizations",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_groups.subscriptions.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionGroups/{id}/subscriptions",
    "description": "List the subscriptions belonging to a subscription group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[productId]",
        "type": "array",
        "description": "filter by attribute 'productId'"
      },
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "MISSING_METADATA",
          "READY_TO_SUBMIT",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "DEVELOPER_ACTION_NEEDED",
          "PENDING_BINARY_APPROVAL",
          "APPROVED",
          "DEVELOPER_REMOVED_FROM_SALE",
          "REMOVED_FROM_SALE",
          "REJECTED"
        ]
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "name",
          "-name"
        ]
      },
      {
        "name": "fields[subscriptions]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "productId",
          "familySharable",
          "state",
          "subscriptionPeriod",
          "reviewNote",
          "groupLevel",
          "multiSeatStatus",
          "marketSettings",
          "subscriptionLocalizations",
          "appStoreReviewScreenshot",
          "group",
          "introductoryOffers",
          "promotionalOffers",
          "offerCodes",
          "prices",
          "pricePoints",
          "promotedPurchase",
          "subscriptionAvailability",
          "winBackOffers",
          "images",
          "planAvailabilities",
          "versions",
          "retentionOffers",
          "retentionMessage",
          "retentionMessageOffers"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscriptionLocalizations",
          "appStoreReviewScreenshot",
          "group",
          "introductoryOffers",
          "promotionalOffers",
          "offerCodes",
          "prices",
          "promotedPurchase",
          "subscriptionAvailability",
          "winBackOffers",
          "images",
          "planAvailabilities",
          "versions",
          "retentionOffers",
          "retentionMessage",
          "retentionMessageOffers"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_groups.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionGroups/{id}",
    "description": "Update a subscription group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionGroupUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_groups.versions.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionGroups/{id}/versions",
    "description": "List the versions belonging to a subscription group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "PREPARE_FOR_SUBMISSION",
          "READY_FOR_REVIEW",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "ACCEPTED",
          "APPROVED",
          "REPLACED_WITH_NEW_VERSION",
          "REJECTED",
          "DEVELOPER_REJECTED"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscriptionGroup",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_introductory_offers.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionIntroductoryOffers",
    "description": "Create a subscription introductory offer.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionIntroductoryOfferCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_introductory_offers.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptionIntroductoryOffers/{id}",
    "description": "Delete a subscription introductory offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "subscription_introductory_offers.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionIntroductoryOffers/{id}",
    "description": "Update a subscription introductory offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionIntroductoryOfferUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_localizations_v2.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v2/subscriptionLocalizations",
    "description": "Create a subscription localization on an existing editable version ID. List versions and reuse the open draft; after 409 ALREADY_EXISTS, list again to find its ID.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionLocalizationV2CreateRequest",
    "risk": "public"
  },
  {
    "name": "subscription_localizations_v2.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v2/subscriptionLocalizations/{id}",
    "description": "Delete a subscription localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "subscription_localizations_v2.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v2/subscriptionLocalizations/{id}",
    "description": "Read a subscription localization by ID and see its version relationship.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "locale",
          "description",
          "version"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_localizations_v2.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v2/subscriptionLocalizations/{id}",
    "description": "Update a subscription localization by ID on its editable version draft.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionLocalizationV2UpdateRequest",
    "risk": "public"
  },
  {
    "name": "subscription_offer_code_custom_codes.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionOfferCodeCustomCodes",
    "description": "Create a subscription offer code custom code.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionOfferCodeCustomCodeCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_offer_code_custom_codes.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionOfferCodeCustomCodes/{id}",
    "description": "Read one subscription offer code custom code by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionOfferCodeCustomCodes]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionOfferCodeCustomCodes Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "customCode",
          "numberOfCodes",
          "createdDate",
          "expirationDate",
          "active",
          "offerCode"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "offerCode"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_offer_code_custom_codes.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionOfferCodeCustomCodes/{id}",
    "description": "Update a subscription offer code custom code.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionOfferCodeCustomCodeUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_offer_code_one_time_use_codes.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionOfferCodeOneTimeUseCodes",
    "description": "Create a subscription offer code one time use code.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionOfferCodeOneTimeUseCodeCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_offer_code_one_time_use_codes.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionOfferCodeOneTimeUseCodes/{id}",
    "description": "Read one subscription offer code one time use code by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionOfferCodeOneTimeUseCodes]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionOfferCodeOneTimeUseCodes Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "numberOfCodes",
          "createdDate",
          "expirationDate",
          "active",
          "environment",
          "offerCode",
          "values"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "offerCode"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_offer_code_one_time_use_codes.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionOfferCodeOneTimeUseCodes/{id}",
    "description": "Update a subscription offer code one time use code.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionOfferCodeOneTimeUseCodeUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_offer_code_one_time_use_codes.values.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionOfferCodeOneTimeUseCodes/{id}/values",
    "description": "Read the value for a subscription offer code one time use code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "accept": "text/csv"
  },
  {
    "name": "subscription_offer_codes.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionOfferCodes",
    "description": "Create a redeemable offer code for a subscription — a code a customer types in to claim a free or discounted period, for a campaign or a support gesture.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionOfferCodeCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_offer_codes.custom_codes.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionOfferCodes/{id}/customCodes",
    "description": "List the custom codes belonging to a subscription offer code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "offerCode"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_offer_codes.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionOfferCodes/{id}",
    "description": "Read one subscription offer code by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionOfferCodes]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionOfferCodes Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "customerEligibilities",
          "offerEligibility",
          "duration",
          "offerMode",
          "numberOfPeriods",
          "totalNumberOfCodes",
          "productionCodeCount",
          "sandboxCodeCount",
          "active",
          "autoRenewEnabled",
          "targetSubscriptionPlanType",
          "subscription",
          "oneTimeUseCodes",
          "customCodes",
          "prices"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "oneTimeUseCodes",
          "customCodes",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_offer_codes.one_time_use_codes.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionOfferCodes/{id}/oneTimeUseCodes",
    "description": "List the one time use codes belonging to a subscription offer code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "offerCode"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_offer_codes.prices.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionOfferCodes/{id}/prices",
    "description": "List the prices belonging to a subscription offer code.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "territory",
          "subscriptionPricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_offer_codes.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionOfferCodes/{id}",
    "description": "Update a subscription offer code.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionOfferCodeUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_plan_availabilities.available_territories.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPlanAvailabilities/{id}/availableTerritories",
    "description": "List the available territories belonging to a subscription plan availability.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_plan_availabilities.available_territories.replace",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionPlanAvailabilities/{id}/relationships/availableTerritories",
    "description": "Replace the full set of available territories linked to a subscription plan availability.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPlanAvailabilityAvailableTerritoriesLinkagesRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_plan_availabilities.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionPlanAvailabilities",
    "description": "Make a subscription available in a country, and set its territory availability overall — the list of countries it is sold in. Putting a country here is what puts the subscription on sale there; a price alone does not.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPlanAvailabilityCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_plan_availabilities.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPlanAvailabilities/{id}",
    "description": "Read one subscription plan availability by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionPlanAvailabilities]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionPlanAvailabilities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "availableInNewTerritories",
          "planType",
          "availableTerritories"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "availableTerritories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_plan_availabilities.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionPlanAvailabilities/{id}",
    "description": "Update a subscription plan availability.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPlanAvailabilityUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_price_change_previews.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionPriceChangePreviews",
    "description": "Check a planned subscription price change before making it. Send the proposed price point per country; Apple answers for each whether it is an increase existing subscribers can keep (INCREASE_PRESERVABLE), a decrease or mixed change they cannot, or no change. A calculation: nothing is saved.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPriceChangePreviewCreateRequest",
    "risk": "low"
  },
  {
    "name": "subscription_price_points.adjusted_equalizations.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPricePoints/{id}/adjustedEqualizations",
    "description": "List the adjusted equalizations belonging to a subscription price point.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "filter[subscription]",
        "type": "array",
        "description": "filter by id(s) of related 'subscription' Takes a 'subscription' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[upfrontPricePointId]",
        "type": "array",
        "description": "filter by upfrontPricePointId"
      },
      {
        "name": "filter[planType]",
        "type": "array",
        "description": "filter by planType",
        "required": true
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_price_points.equalizations.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPricePoints/{id}/equalizations",
    "description": "Given one price point in a base country, list the equivalent (equalized) price points in every other territory — for per-country pricing aligned to one anchor price.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "filter[subscription]",
        "type": "array",
        "description": "filter by id(s) of related 'subscription' Takes a 'subscription' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[upfrontPricePointId]",
        "type": "array",
        "description": "filter by upfrontPricePointId"
      },
      {
        "name": "filter[planType]",
        "type": "array",
        "description": "filter by planType"
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_price_points.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPricePoints/{id}",
    "description": "Read one subscription price point by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionPricePoints]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionPricePoints Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "customerPrice",
          "proceeds",
          "proceedsYear2",
          "territory",
          "equalizations",
          "adjustedEqualizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_price_tier_equalizations.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionPriceTierEqualizations",
    "description": "Work out a quantity price ladder from one base price point: send the tiers (minQuantity and a price point each) and Apple answers the equalized subscription price points per territory. A calculation: nothing is saved.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "priceTierPricePoints"
        ]
      },
      {
        "name": "fields[subscriptionPriceTierEqualizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionPriceTierEqualizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "equalizedPrices",
          "priceTierPricePoints"
        ]
      }
    ],
    "hasBody": true,
    "bodyRef": "SubscriptionPriceTierEqualizationCreateRequest",
    "risk": "low"
  },
  {
    "name": "subscription_price_tiers.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPriceTiers",
    "description": "List a subscription's quantity price tiers: each is a minimum quantity (minQuantity) and the price point that applies from it. Filter by subscription and territory.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[subscription]",
        "type": "array",
        "description": "filter by subscription",
        "required": true
      },
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by territory Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "fields[subscriptionPriceTiers]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionPriceTiers Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "minQuantity",
          "subscriptionPricePoint"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "subscriptionPricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_prices.additional_price_tiers.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPrices/{id}/additionalPriceTiers",
    "description": "List the quantity price tiers attached to one subscription price (one country, one start date): each is a minimum quantity and its price point.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[subscription]",
        "type": "array",
        "description": "filter by subscription"
      },
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by territory Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "subscriptionPricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_prices.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionPrices",
    "description": "Change or set a subscription price in a specific territory (country). This is the write step for raising or lowering a subscription price: first find the price point ID with subs__price_points__list (filtered by territory), then create the price with it. preserveCurrentPrice decides whether existing subscribers keep their old price or move to the new one.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPriceCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_prices.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptionPrices/{id}",
    "description": "Cancel a scheduled subscription price change before it takes effect.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "subscription_promotional_offers.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionPromotionalOffers",
    "description": "Create a subscription promotional offer.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPromotionalOfferCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_promotional_offers.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptionPromotionalOffers/{id}",
    "description": "Delete a subscription promotional offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "subscription_promotional_offers.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPromotionalOffers/{id}",
    "description": "Read one subscription promotional offer by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionPromotionalOffers]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionPromotionalOffers Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "duration",
          "name",
          "numberOfPeriods",
          "offerCode",
          "offerMode",
          "targetSubscriptionPlanType",
          "subscription",
          "prices"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_promotional_offers.prices.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionPromotionalOffers/{id}/prices",
    "description": "List the prices belonging to a subscription promotional offer.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "territory",
          "subscriptionPricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_promotional_offers.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptionPromotionalOffers/{id}",
    "description": "Update a subscription promotional offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPromotionalOfferUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscription_versions.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptionVersions",
    "description": "Create one editable subscription review version. List versions first and reuse an existing PREPARE_FOR_SUBMISSION or DEVELOPER_REJECTED draft. Apple permits one open draft per product; if create returns 409 ALREADY_EXISTS, list again and use the draft ID in the error detail. Draft versions cannot be deleted.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionVersionCreateRequest",
    "risk": "release"
  },
  {
    "name": "subscription_versions.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionVersions/{id}",
    "description": "Read a subscription review version by ID, including its version number and review state.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptionVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptionVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "subscription",
          "image",
          "images",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "image",
          "images",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscription_versions.image.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionVersions/{id}/image",
    "description": "Read the image for a subscription version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "subscription_versions.localizations.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptionVersions/{id}/localizations",
    "description": "List the localizations belonging to a subscription version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptions",
    "description": "Create an auto-renewable subscription inside a subscription group.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscriptions.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptions/{id}",
    "description": "Remove a recurring product entirely: delete a subscription from the catalogue. Possible only before Apple has ever approved it; anything that has been on sale is withdrawn by emptying the countries it sells in.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "subscriptions.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}",
    "description": "Read one subscription by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[subscriptions]",
        "type": "array",
        "description": "the fields to include for returned resources of type subscriptions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "productId",
          "familySharable",
          "state",
          "subscriptionPeriod",
          "reviewNote",
          "groupLevel",
          "multiSeatStatus",
          "marketSettings",
          "subscriptionLocalizations",
          "appStoreReviewScreenshot",
          "group",
          "introductoryOffers",
          "promotionalOffers",
          "offerCodes",
          "prices",
          "pricePoints",
          "promotedPurchase",
          "subscriptionAvailability",
          "winBackOffers",
          "images",
          "planAvailabilities",
          "versions",
          "retentionOffers",
          "retentionMessage",
          "retentionMessageOffers"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscriptionLocalizations",
          "appStoreReviewScreenshot",
          "group",
          "introductoryOffers",
          "promotionalOffers",
          "offerCodes",
          "prices",
          "promotedPurchase",
          "subscriptionAvailability",
          "winBackOffers",
          "images",
          "planAvailabilities",
          "versions",
          "retentionOffers",
          "retentionMessage",
          "retentionMessageOffers"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.introductory_offers.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/introductoryOffers",
    "description": "List the introductory offers belonging to a subscription.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "subscription",
          "territory",
          "subscriptionPricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.introductory_offers.remove",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptions/{id}/relationships/introductoryOffers",
    "description": "Unlink introductory offers from a subscription.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionIntroductoryOffersLinkagesRequest",
    "risk": "revenue"
  },
  {
    "name": "subscriptions.offer_codes.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/offerCodes",
    "description": "List the offer codes belonging to a subscription.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by territory Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "oneTimeUseCodes",
          "customCodes",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.plan_availabilities.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/planAvailabilities",
    "description": "List the plan availabilities belonging to a subscription.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "availableTerritories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.price_points.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/pricePoints",
    "description": "List the allowed price points for a subscription — the first step when you want to change, set, raise or lower a subscription price. ALWAYS filter by territory (filter_territory, e.g. TUR, USA) — unfiltered, this returns thousands of rows. Find the price point whose customerPrice matches the price you want, then pass its ID to sub_prices__create.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "filter[upfrontPricePointId]",
        "type": "array",
        "description": "filter by upfrontPricePointId"
      },
      {
        "name": "filter[planType]",
        "type": "array",
        "description": "filter by planType"
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.prices.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/prices",
    "description": "List the current and scheduled prices of a subscription per territory (country) — what a subscription costs today in each storefront. Each row is a start date and a reference: the amount and the currency live in the price point, so a row read without include=subscriptionPricePoint,territory carries no price at all. pricing__get_subscription_price resolves that in one call, for one country or for every one.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[planType]",
        "type": "array",
        "description": "filter by attribute 'planType'",
        "enum": [
          "MONTHLY",
          "UPFRONT"
        ]
      },
      {
        "name": "filter[subscriptionPricePoint]",
        "type": "array",
        "description": "filter by id(s) of related 'subscriptionPricePoint' Takes a 'subscriptionPricePoint' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "territory",
          "subscriptionPricePoint",
          "additionalPriceTiers"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.prices.remove",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptions/{id}/relationships/prices",
    "description": "Unlink prices from a subscription.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionPricesLinkagesRequest",
    "risk": "revenue"
  },
  {
    "name": "subscriptions.promoted_purchase.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/promotedPurchase",
    "description": "Read the promoted purchase for a subscription.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "inAppPurchaseV2",
          "subscription"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.promotional_offers.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/promotionalOffers",
    "description": "List the promotional offers belonging to a subscription.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by territory Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.retention_message_offers.add",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/subscriptions/{id}/relationships/retentionMessageOffers",
    "description": "Show existing retention offers of this subscription with its retention message.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionRetentionMessageOffersLinkagesRequest",
    "risk": "revenue"
  },
  {
    "name": "subscriptions.retention_message_offers.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/retentionMessageOffers",
    "description": "List the retention offers this subscription shows with its retention message.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.retention_message_offers.remove",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/subscriptions/{id}/relationships/retentionMessageOffers",
    "description": "Unlink retention message offers from a subscription.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionRetentionMessageOffersLinkagesRequest",
    "risk": "revenue"
  },
  {
    "name": "subscriptions.retention_message.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/retentionMessage",
    "description": "Read the retention message for a subscription.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "versions",
          "subscriptions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.retention_message.set",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptions/{id}/relationships/retentionMessage",
    "description": "Set the retention message linked to a subscription.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionRetentionMessageLinkageRequest",
    "risk": "revenue"
  },
  {
    "name": "subscriptions.retention_offers.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/retentionOffers",
    "description": "List every retention offer created for a subscription, whether or not its retention message shows it.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[retentionOffers]",
        "type": "array",
        "description": "the fields to include for returned resources of type retentionOffers Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "offerId",
          "duration",
          "offerMode",
          "periodCount",
          "customerEligibilityPaidSubscriptionDurationInMonths",
          "customerEligibilityWaitBetweenOffersInMonths",
          "targetSubscriptionPlanType",
          "subscription",
          "prices"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/subscriptions/{id}",
    "description": "Update a subscription.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SubscriptionUpdateRequest",
    "risk": "revenue"
  },
  {
    "name": "subscriptions.versions.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/versions",
    "description": "List the versions belonging to a subscription.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "PREPARE_FOR_SUBMISSION",
          "READY_FOR_REVIEW",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "ACCEPTED",
          "APPROVED",
          "REPLACED_WITH_NEW_VERSION",
          "REJECTED",
          "DEVELOPER_REJECTED"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subscription",
          "image",
          "images",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "subscriptions.win_back_offers.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/subscriptions/{id}/winBackOffers",
    "description": "List the win-back offers on a subscription — the discounts shown to lapsed subscribers who cancelled, to bring them back.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[winBackOffers]",
        "type": "array",
        "description": "the fields to include for returned resources of type winBackOffers Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "offerId",
          "duration",
          "offerMode",
          "periodCount",
          "customerEligibilityPaidSubscriptionDurationInMonths",
          "customerEligibilityTimeSinceLastSubscribedInMonths",
          "customerEligibilityWaitBetweenOffersInMonths",
          "startDate",
          "endDate",
          "priority",
          "promotionIntent",
          "targetSubscriptionPlanType",
          "prices"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "win_back_offers.create",
    "domain": "subscriptions",
    "method": "POST",
    "path": "/v1/winBackOffers",
    "description": "Create a win back offer.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "WinBackOfferCreateRequest",
    "risk": "revenue"
  },
  {
    "name": "win_back_offers.delete",
    "domain": "subscriptions",
    "method": "DELETE",
    "path": "/v1/winBackOffers/{id}",
    "description": "Delete a win back offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "revenue"
  },
  {
    "name": "win_back_offers.get",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/winBackOffers/{id}",
    "description": "Read one win back offer by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[winBackOffers]",
        "type": "array",
        "description": "the fields to include for returned resources of type winBackOffers Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "offerId",
          "duration",
          "offerMode",
          "periodCount",
          "customerEligibilityPaidSubscriptionDurationInMonths",
          "customerEligibilityTimeSinceLastSubscribedInMonths",
          "customerEligibilityWaitBetweenOffersInMonths",
          "startDate",
          "endDate",
          "priority",
          "promotionIntent",
          "targetSubscriptionPlanType",
          "prices"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "prices"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "win_back_offers.prices.list",
    "domain": "subscriptions",
    "method": "GET",
    "path": "/v1/winBackOffers/{id}/prices",
    "description": "List the prices belonging to a win back offer.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned. ALWAYS pass include=subscriptionPricePoint,territory — without it every row is an opaque id with no price and no currency, which reads as \"there is no price here\".",
        "enum": [
          "territory",
          "subscriptionPricePoint"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "win_back_offers.update",
    "domain": "subscriptions",
    "method": "PATCH",
    "path": "/v1/winBackOffers/{id}",
    "description": "Update a win back offer.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "WinBackOfferUpdateRequest",
    "risk": "revenue"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "AppPriceScheduleCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appPriceSchedules"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "app": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "apps"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "baseTerritory": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "territories"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "manualPrices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "appPrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "app",
       "manualPrices",
       "baseTerritory"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "oneOf": [
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "appPrices"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "startDate": {
           "type": "string",
           "format": "date",
           "nullable": true
          },
          "endDate": {
           "type": "string",
           "format": "date",
           "nullable": true
          }
         },
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "appPricePoint": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "appPricePoints"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "required": [
        "type"
       ],
       "additionalProperties": false
      },
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "territories"
         ]
        },
        "id": {
         "type": "string"
        }
       },
       "required": [
        "type"
       ],
       "additionalProperties": false
      }
     ]
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "AppPromotedPurchasesLinkagesRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "promotedPurchases"
       ]
      },
      "id": {
       "type": "string"
      }
     },
     "required": [
      "id",
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseAppStoreReviewScreenshotUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseAppStoreReviewScreenshots"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "sourceFileChecksum": {
        "type": "string",
        "nullable": true
       },
       "uploaded": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseAvailabilityCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseAvailabilities"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "availableInNewTerritories": {
        "type": "boolean"
       }
      },
      "required": [
       "availableInNewTerritories"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "inAppPurchase": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchases"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "availableTerritories": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "inAppPurchase",
       "availableTerritories"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseLocalizationV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "locale": {
        "type": "string"
       },
       "description": {
        "type": "string",
        "nullable": true
       }
      },
      "required": [
       "name",
       "locale"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "version": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchaseVersions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseLocalizationV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string",
        "nullable": true
       },
       "description": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseOfferCodeCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseOfferCodes"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "customerEligibilities": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "NON_SPENDER",
          "ACTIVE_SPENDER",
          "CHURNED_SPENDER"
         ]
        }
       }
      },
      "required": [
       "name",
       "customerEligibilities"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "inAppPurchase": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchases"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "prices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "inAppPurchaseOfferPrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "inAppPurchase",
       "prices"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "inAppPurchaseOfferPrices"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "territory": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        },
        "pricePoint": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "inAppPurchasePricePoints"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "additionalProperties": false
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseOfferCodeCustomCodeCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseOfferCodeCustomCodes"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "customCode": {
        "type": "string"
       },
       "numberOfCodes": {
        "type": "integer"
       },
       "expirationDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       }
      },
      "required": [
       "numberOfCodes",
       "customCode"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "offerCode": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchaseOfferCodes"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "offerCode"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseOfferCodeCustomCodeUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseOfferCodeCustomCodes"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "active": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseOfferCodeOneTimeUseCodeCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseOfferCodeOneTimeUseCodes"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "numberOfCodes": {
        "type": "integer"
       },
       "expirationDate": {
        "type": "string",
        "format": "date"
       },
       "environment": {
        "type": "string",
        "enum": [
         "PRODUCTION",
         "SANDBOX"
        ]
       }
      },
      "required": [
       "numberOfCodes",
       "expirationDate"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "offerCode": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchaseOfferCodes"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "offerCode"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseOfferCodeOneTimeUseCodeUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseOfferCodeOneTimeUseCodes"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "active": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseOfferCodeUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseOfferCodes"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "active": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchasePriceScheduleCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchasePriceSchedules"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "inAppPurchase": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchases"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "baseTerritory": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "territories"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "manualPrices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "inAppPurchasePrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "inAppPurchase",
       "manualPrices",
       "baseTerritory"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "oneOf": [
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "inAppPurchasePrices"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "startDate": {
           "type": "string",
           "format": "date",
           "nullable": true
          },
          "endDate": {
           "type": "string",
           "format": "date",
           "nullable": true
          }
         },
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "inAppPurchaseV2": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "inAppPurchases"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          },
          "inAppPurchasePricePoint": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "inAppPurchasePricePoints"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "required": [
        "type"
       ],
       "additionalProperties": false
      },
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "territories"
         ]
        },
        "id": {
         "type": "string"
        }
       },
       "required": [
        "type"
       ],
       "additionalProperties": false
      }
     ]
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchases"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "productId": {
        "type": "string"
       },
       "inAppPurchaseType": {
        "type": "string",
        "enum": [
         "CONSUMABLE",
         "NON_CONSUMABLE",
         "NON_RENEWING_SUBSCRIPTION"
        ]
       },
       "reviewNote": {
        "type": "string",
        "nullable": true
       },
       "familySharable": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "productId",
       "name",
       "inAppPurchaseType"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "app": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "apps"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "app"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchases"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string",
        "nullable": true
       },
       "reviewNote": {
        "type": "string",
        "nullable": true
       },
       "familySharable": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "InAppPurchaseVersionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "inAppPurchaseVersions"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "inAppPurchase": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchases"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "inAppPurchase"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "PromotedPurchaseCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "promotedPurchases"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "visibleForAllUsers": {
        "type": "boolean"
       },
       "enabled": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "visibleForAllUsers"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "app": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "apps"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "inAppPurchaseV2": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "inAppPurchases"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       }
      },
      "required": [
       "app"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "PromotedPurchaseUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "promotedPurchases"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "visibleForAllUsers": {
        "type": "boolean",
        "nullable": true
       },
       "enabled": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "RetentionMessageCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "retentionMessages"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       }
      },
      "required": [
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "app": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "apps"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "app"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "RetentionMessageLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "retentionMessageLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "locale": {
        "type": "string"
       },
       "header": {
        "type": "string",
        "nullable": true
       },
       "body": {
        "type": "string",
        "nullable": true
       }
      },
      "required": [
       "locale"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "retentionMessageVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "retentionMessageVersions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "retentionMessageVersion"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "RetentionMessageLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "retentionMessageLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "header": {
        "type": "string",
        "nullable": true
       },
       "body": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "RetentionMessageVersionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "retentionMessageVersions"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "retentionMessage": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "retentionMessages"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "placement": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appAssetLibraryPlacements"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       }
      },
      "required": [
       "retentionMessage"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "RetentionOfferCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "retentionOffers"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "offerId": {
        "type": "string"
       },
       "duration": {
        "type": "string",
        "enum": [
         "THREE_DAYS",
         "ONE_WEEK",
         "TWO_WEEKS",
         "ONE_MONTH",
         "TWO_MONTHS",
         "THREE_MONTHS",
         "SIX_MONTHS",
         "ONE_YEAR"
        ]
       },
       "offerMode": {
        "type": "string",
        "enum": [
         "PAY_AS_YOU_GO",
         "PAY_UP_FRONT",
         "FREE_TRIAL"
        ]
       },
       "periodCount": {
        "type": "integer"
       },
       "customerEligibilityPaidSubscriptionDurationInMonths": {
        "type": "integer"
       },
       "customerEligibilityWaitBetweenOffersInMonths": {
        "type": "integer",
        "nullable": true
       },
       "targetSubscriptionPlanType": {
        "type": "string",
        "enum": [
         "MONTHLY",
         "UPFRONT"
        ]
       }
      },
      "required": [
       "duration",
       "periodCount",
       "offerId",
       "offerMode",
       "customerEligibilityPaidSubscriptionDurationInMonths",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "prices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "retentionOfferPrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "subscription",
       "prices"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "retentionOfferPrices"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "territory": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        },
        "subscriptionPricePoint": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPricePoints"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "additionalProperties": false
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "RetentionOfferUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "retentionOffers"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "customerEligibilityPaidSubscriptionDurationInMonths": {
        "type": "integer",
        "nullable": true
       },
       "customerEligibilityWaitBetweenOffersInMonths": {
        "type": "integer",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionAppStoreReviewScreenshotUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionAppStoreReviewScreenshots"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "sourceFileChecksum": {
        "type": "string",
        "nullable": true
       },
       "uploaded": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptions"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "productId": {
        "type": "string"
       },
       "familySharable": {
        "type": "boolean",
        "nullable": true
       },
       "subscriptionPeriod": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ONE_WEEK",
         "ONE_MONTH",
         "TWO_MONTHS",
         "THREE_MONTHS",
         "SIX_MONTHS",
         "ONE_YEAR"
        ]
       },
       "reviewNote": {
        "type": "string",
        "nullable": true
       },
       "groupLevel": {
        "type": "integer",
        "nullable": true
       }
      },
      "required": [
       "productId",
       "name"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "group": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionGroups"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "group"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionGracePeriodUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionGracePeriods"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "optIn": {
        "type": "boolean",
        "nullable": true
       },
       "sandboxOptIn": {
        "type": "boolean",
        "nullable": true
       },
       "duration": {
        "type": "string",
        "enum": [
         "THREE_DAYS",
         "SIXTEEN_DAYS",
         "TWENTY_EIGHT_DAYS"
        ]
       },
       "renewalType": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ALL_RENEWALS",
         "PAID_TO_PAID_ONLY"
        ]
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionGroupCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionGroups"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       }
      },
      "required": [
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "app": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "apps"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "app"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionGroupLocalizationV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionGroupLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "customAppName": {
        "type": "string",
        "nullable": true
       },
       "locale": {
        "type": "string"
       }
      },
      "required": [
       "name",
       "locale"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "version": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionGroupVersions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionGroupLocalizationV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionGroupLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string",
        "nullable": true
       },
       "customAppName": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionGroupUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionGroups"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionGroupVersionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionGroupVersions"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscriptionGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionGroups"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "subscriptionGroup"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionIntroductoryOfferCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionIntroductoryOffers"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "startDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       },
       "endDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       },
       "duration": {
        "type": "string",
        "enum": [
         "THREE_DAYS",
         "ONE_WEEK",
         "TWO_WEEKS",
         "ONE_MONTH",
         "TWO_MONTHS",
         "THREE_MONTHS",
         "SIX_MONTHS",
         "ONE_YEAR"
        ]
       },
       "offerMode": {
        "type": "string",
        "enum": [
         "PAY_AS_YOU_GO",
         "PAY_UP_FRONT",
         "FREE_TRIAL"
        ]
       },
       "numberOfPeriods": {
        "type": "integer"
       },
       "targetSubscriptionPlanType": {
        "type": "string",
        "enum": [
         "MONTHLY",
         "UPFRONT"
        ]
       }
      },
      "required": [
       "duration",
       "numberOfPeriods",
       "offerMode"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "territory": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "territories"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "subscriptionPricePoint": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionPricePoints"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       }
      },
      "required": [
       "subscription"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "subscriptionPricePoints"
       ]
      },
      "id": {
       "type": "string"
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionIntroductoryOfferUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionIntroductoryOffers"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "endDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionIntroductoryOffersLinkagesRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "subscriptionIntroductoryOffers"
       ]
      },
      "id": {
       "type": "string"
      }
     },
     "required": [
      "id",
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionLocalizationV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "locale": {
        "type": "string"
       },
       "description": {
        "type": "string",
        "nullable": true
       }
      },
      "required": [
       "name",
       "locale"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "version": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionVersions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionLocalizationV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string",
        "nullable": true
       },
       "description": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionOfferCodeCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionOfferCodes"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "customerEligibilities": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "NEW",
          "EXISTING",
          "EXPIRED"
         ]
        }
       },
       "offerEligibility": {
        "type": "string",
        "enum": [
         "STACK_WITH_INTRO_OFFERS",
         "REPLACE_INTRO_OFFERS"
        ]
       },
       "duration": {
        "type": "string",
        "enum": [
         "THREE_DAYS",
         "ONE_WEEK",
         "TWO_WEEKS",
         "ONE_MONTH",
         "TWO_MONTHS",
         "THREE_MONTHS",
         "SIX_MONTHS",
         "ONE_YEAR"
        ]
       },
       "offerMode": {
        "type": "string",
        "enum": [
         "PAY_AS_YOU_GO",
         "PAY_UP_FRONT",
         "FREE_TRIAL"
        ]
       },
       "numberOfPeriods": {
        "type": "integer"
       },
       "autoRenewEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "targetSubscriptionPlanType": {
        "type": "string",
        "enum": [
         "MONTHLY",
         "UPFRONT"
        ]
       }
      },
      "required": [
       "duration",
       "offerEligibility",
       "name",
       "numberOfPeriods",
       "offerMode",
       "customerEligibilities"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "prices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionOfferCodePrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "subscription",
       "prices"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "subscriptionOfferCodePrices"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "territory": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        },
        "subscriptionPricePoint": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPricePoints"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "additionalProperties": false
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionOfferCodeCustomCodeCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionOfferCodeCustomCodes"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "customCode": {
        "type": "string"
       },
       "numberOfCodes": {
        "type": "integer"
       },
       "expirationDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       }
      },
      "required": [
       "numberOfCodes",
       "customCode"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "offerCode": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionOfferCodes"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "offerCode"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionOfferCodeCustomCodeUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionOfferCodeCustomCodes"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "active": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionOfferCodeOneTimeUseCodeCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionOfferCodeOneTimeUseCodes"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "numberOfCodes": {
        "type": "integer"
       },
       "expirationDate": {
        "type": "string",
        "format": "date"
       },
       "environment": {
        "type": "string",
        "enum": [
         "PRODUCTION",
         "SANDBOX"
        ]
       }
      },
      "required": [
       "numberOfCodes",
       "expirationDate"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "offerCode": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionOfferCodes"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "offerCode"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionOfferCodeOneTimeUseCodeUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionOfferCodeOneTimeUseCodes"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "active": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionOfferCodeUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionOfferCodes"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "active": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPlanAvailabilityAvailableTerritoriesLinkagesRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "territories"
       ]
      },
      "id": {
       "type": "string"
      }
     },
     "required": [
      "id",
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPlanAvailabilityCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionPlanAvailabilities"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "availableInNewTerritories": {
        "type": "boolean",
        "nullable": true
       },
       "planType": {
        "type": "string",
        "enum": [
         "MONTHLY",
         "UPFRONT"
        ]
       }
      },
      "required": [
       "planType"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "availableTerritories": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "availableTerritories",
       "subscription"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPlanAvailabilityUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionPlanAvailabilities"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "availableInNewTerritories": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "availableTerritories": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "additionalProperties": false
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPriceChangePreviewCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionPriceChangePreviews"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "proposedChanges": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "territoryId": {
           "type": "string"
          },
          "startDate": {
           "type": "string",
           "format": "date"
          },
          "basePricePointId": {
           "type": "string"
          },
          "additionalPriceTiers": {
           "type": "array",
           "items": {
            "type": "object",
            "properties": {
             "minQuantity": {
              "type": "integer"
             },
             "subscriptionPricePointId": {
              "type": "string"
             }
            },
            "required": [
             "minQuantity",
             "subscriptionPricePointId"
            ],
            "additionalProperties": false
           }
          }
         },
         "additionalProperties": false
        },
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "subscription"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPriceCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionPrices"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "startDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       },
       "preserveCurrentPrice": {
        "type": "boolean",
        "nullable": true
       },
       "planType": {
        "type": "string",
        "enum": [
         "MONTHLY",
         "UPFRONT"
        ]
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "territory": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "territories"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "subscriptionPricePoint": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionPricePoints"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "additionalPriceTiers": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPriceTiers"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "additionalProperties": false
       }
      },
      "required": [
       "subscription",
       "subscriptionPricePoint"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "subscriptionPriceTiers"
       ]
      },
      "id": {
       "type": "string"
      },
      "attributes": {
       "type": "object",
       "properties": {
        "minQuantity": {
         "type": "integer",
         "nullable": true
        }
       },
       "additionalProperties": false
      },
      "relationships": {
       "type": "object",
       "properties": {
        "subscriptionPricePoint": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPricePoints"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "additionalProperties": false
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPriceTierEqualizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionPriceTierEqualizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "additionalPriceTiers": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "minQuantity": {
           "type": "integer"
          },
          "subscriptionPricePointId": {
           "type": "string"
          }
         },
         "required": [
          "minQuantity",
          "subscriptionPricePointId"
         ],
         "additionalProperties": false
        },
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "basePricePoint": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptionPricePoints"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "basePricePoint",
       "subscription"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPricesLinkagesRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "subscriptionPrices"
       ]
      },
      "id": {
       "type": "string"
      }
     },
     "required": [
      "id",
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPromotionalOfferCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionPromotionalOffers"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "duration": {
        "type": "string",
        "enum": [
         "THREE_DAYS",
         "ONE_WEEK",
         "TWO_WEEKS",
         "ONE_MONTH",
         "TWO_MONTHS",
         "THREE_MONTHS",
         "SIX_MONTHS",
         "ONE_YEAR"
        ]
       },
       "name": {
        "type": "string"
       },
       "numberOfPeriods": {
        "type": "integer"
       },
       "offerCode": {
        "type": "string"
       },
       "offerMode": {
        "type": "string",
        "enum": [
         "PAY_AS_YOU_GO",
         "PAY_UP_FRONT",
         "FREE_TRIAL"
        ]
       },
       "targetSubscriptionPlanType": {
        "type": "string",
        "enum": [
         "MONTHLY",
         "UPFRONT"
        ]
       }
      },
      "required": [
       "duration",
       "offerCode",
       "name",
       "numberOfPeriods",
       "offerMode"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "prices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPromotionalOfferPrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "subscription",
       "prices"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "subscriptionPromotionalOfferPrices"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "territory": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        },
        "subscriptionPricePoint": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPricePoints"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "additionalProperties": false
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionPromotionalOfferUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionPromotionalOffers"
      ]
     },
     "id": {
      "type": "string"
     },
     "relationships": {
      "type": "object",
      "properties": {
       "prices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPromotionalOfferPrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "additionalProperties": false
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "subscriptionPromotionalOfferPrices"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "territory": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        },
        "subscriptionPricePoint": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPricePoints"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "additionalProperties": false
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionRetentionMessageLinkageRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "retentionMessages"
      ]
     },
     "id": {
      "type": "string"
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionRetentionMessageOffersLinkagesRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "retentionOffers"
       ]
      },
      "id": {
       "type": "string"
      }
     },
     "required": [
      "id",
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptions"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string",
        "nullable": true
       },
       "familySharable": {
        "type": "boolean",
        "nullable": true
       },
       "subscriptionPeriod": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ONE_WEEK",
         "ONE_MONTH",
         "TWO_MONTHS",
         "THREE_MONTHS",
         "SIX_MONTHS",
         "ONE_YEAR"
        ]
       },
       "reviewNote": {
        "type": "string",
        "nullable": true
       },
       "groupLevel": {
        "type": "integer",
        "nullable": true
       },
       "multiSeatStatus": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ENABLED",
         "DISABLED"
        ]
       },
       "marketSettings": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "APPLE_SCHOOL",
          "APP_STORE",
          "APPLE_BUSINESS"
         ]
        },
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "introductoryOffers": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionIntroductoryOffers"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "additionalProperties": false
       },
       "promotionalOffers": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPromotionalOffers"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "additionalProperties": false
       },
       "prices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "additionalProperties": false
       },
       "retentionMessage": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "retentionMessages"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "retentionMessageOffers": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "retentionOffers"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "additionalProperties": false
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "oneOf": [
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "subscriptionPriceTiers"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "minQuantity": {
           "type": "integer",
           "nullable": true
          }
         },
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "subscriptionPricePoint": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "subscriptionPricePoints"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "required": [
        "type"
       ],
       "additionalProperties": false
      },
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "subscriptionPromotionalOffers"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "duration": {
           "type": "string",
           "enum": [
            "THREE_DAYS",
            "ONE_WEEK",
            "TWO_WEEKS",
            "ONE_MONTH",
            "TWO_MONTHS",
            "THREE_MONTHS",
            "SIX_MONTHS",
            "ONE_YEAR"
           ]
          },
          "name": {
           "type": "string"
          },
          "numberOfPeriods": {
           "type": "integer"
          },
          "offerCode": {
           "type": "string"
          },
          "offerMode": {
           "type": "string",
           "enum": [
            "PAY_AS_YOU_GO",
            "PAY_UP_FRONT",
            "FREE_TRIAL"
           ]
          },
          "targetSubscriptionPlanType": {
           "type": "string",
           "enum": [
            "MONTHLY",
            "UPFRONT"
           ]
          }
         },
         "required": [
          "duration",
          "offerCode",
          "name",
          "numberOfPeriods",
          "offerMode"
         ],
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "subscription": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "subscriptions"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          },
          "prices": {
           "type": "object",
           "properties": {
            "data": {
             "type": "array",
             "items": {
              "type": "object",
              "properties": {
               "type": {
                "type": "string",
                "enum": [
                 "subscriptionPromotionalOfferPrices"
                ]
               },
               "id": {
                "type": "string"
               }
              },
              "required": [
               "id",
               "type"
              ],
              "additionalProperties": false
             }
            }
           },
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "required": [
        "attributes",
        "type"
       ],
       "additionalProperties": false
      },
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "subscriptionPrices"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "startDate": {
           "type": "string",
           "format": "date",
           "nullable": true
          },
          "preserveCurrentPrice": {
           "type": "boolean",
           "nullable": true
          },
          "planType": {
           "type": "string",
           "enum": [
            "MONTHLY",
            "UPFRONT"
           ]
          }
         },
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "subscription": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "subscriptions"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          },
          "territory": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "territories"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          },
          "subscriptionPricePoint": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "subscriptionPricePoints"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          },
          "additionalPriceTiers": {
           "type": "object",
           "properties": {
            "data": {
             "type": "array",
             "items": {
              "type": "object",
              "properties": {
               "type": {
                "type": "string",
                "enum": [
                 "subscriptionPriceTiers"
                ]
               },
               "id": {
                "type": "string"
               }
              },
              "required": [
               "id",
               "type"
              ],
              "additionalProperties": false
             }
            }
           },
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "required": [
        "type"
       ],
       "additionalProperties": false
      },
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "subscriptionIntroductoryOffers"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "startDate": {
           "type": "string",
           "format": "date",
           "nullable": true
          },
          "endDate": {
           "type": "string",
           "format": "date",
           "nullable": true
          },
          "duration": {
           "type": "string",
           "enum": [
            "THREE_DAYS",
            "ONE_WEEK",
            "TWO_WEEKS",
            "ONE_MONTH",
            "TWO_MONTHS",
            "THREE_MONTHS",
            "SIX_MONTHS",
            "ONE_YEAR"
           ]
          },
          "offerMode": {
           "type": "string",
           "enum": [
            "PAY_AS_YOU_GO",
            "PAY_UP_FRONT",
            "FREE_TRIAL"
           ]
          },
          "numberOfPeriods": {
           "type": "integer"
          },
          "targetSubscriptionPlanType": {
           "type": "string",
           "enum": [
            "MONTHLY",
            "UPFRONT"
           ]
          }
         },
         "required": [
          "duration",
          "numberOfPeriods",
          "offerMode"
         ],
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "subscription": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "subscriptions"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          },
          "territory": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "territories"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          },
          "subscriptionPricePoint": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "subscriptionPricePoints"
               ]
              },
              "id": {
               "type": "string"
              }
             },
             "required": [
              "id",
              "type"
             ],
             "additionalProperties": false
            }
           },
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "required": [
        "attributes",
        "type"
       ],
       "additionalProperties": false
      }
     ]
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "SubscriptionVersionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "subscriptionVersions"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "subscription"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "WinBackOfferCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "winBackOffers"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "offerId": {
        "type": "string"
       },
       "duration": {
        "type": "string",
        "enum": [
         "THREE_DAYS",
         "ONE_WEEK",
         "TWO_WEEKS",
         "ONE_MONTH",
         "TWO_MONTHS",
         "THREE_MONTHS",
         "SIX_MONTHS",
         "ONE_YEAR"
        ]
       },
       "offerMode": {
        "type": "string",
        "enum": [
         "PAY_AS_YOU_GO",
         "PAY_UP_FRONT",
         "FREE_TRIAL"
        ]
       },
       "periodCount": {
        "type": "integer"
       },
       "customerEligibilityPaidSubscriptionDurationInMonths": {
        "type": "integer"
       },
       "customerEligibilityTimeSinceLastSubscribedInMonths": {
        "type": "object",
        "properties": {
         "minimum": {
          "type": "integer"
         },
         "maximum": {
          "type": "integer"
         }
        },
        "additionalProperties": false
       },
       "customerEligibilityWaitBetweenOffersInMonths": {
        "type": "integer",
        "nullable": true
       },
       "startDate": {
        "type": "string",
        "format": "date"
       },
       "endDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       },
       "priority": {
        "type": "string",
        "enum": [
         "HIGH",
         "NORMAL"
        ]
       },
       "promotionIntent": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NOT_PROMOTED",
         "USE_AUTO_GENERATED_ASSETS"
        ]
       },
       "targetSubscriptionPlanType": {
        "type": "string",
        "enum": [
         "MONTHLY",
         "UPFRONT"
        ]
       }
      },
      "required": [
       "duration",
       "customerEligibilityTimeSinceLastSubscribedInMonths",
       "periodCount",
       "offerId",
       "offerMode",
       "priority",
       "customerEligibilityPaidSubscriptionDurationInMonths",
       "startDate",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "subscription": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "subscriptions"
            ]
           },
           "id": {
            "type": "string"
           }
          },
          "required": [
           "id",
           "type"
          ],
          "additionalProperties": false
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "prices": {
        "type": "object",
        "properties": {
         "data": {
          "type": "array",
          "items": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "winBackOfferPrices"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "subscription",
       "prices"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "attributes",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "type": {
       "type": "string",
       "enum": [
        "winBackOfferPrices"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "territory": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "territories"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        },
        "subscriptionPricePoint": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "subscriptionPricePoints"
             ]
            },
            "id": {
             "type": "string"
            }
           },
           "required": [
            "id",
            "type"
           ],
           "additionalProperties": false
          }
         },
         "additionalProperties": false
        }
       },
       "additionalProperties": false
      }
     },
     "required": [
      "type"
     ],
     "additionalProperties": false
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "WinBackOfferUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "winBackOffers"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "customerEligibilityPaidSubscriptionDurationInMonths": {
        "type": "integer",
        "nullable": true
       },
       "customerEligibilityTimeSinceLastSubscribedInMonths": {
        "type": "object",
        "properties": {
         "minimum": {
          "type": "integer"
         },
         "maximum": {
          "type": "integer"
         }
        },
        "additionalProperties": false
       },
       "customerEligibilityWaitBetweenOffersInMonths": {
        "type": "integer",
        "nullable": true
       },
       "startDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       },
       "endDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       },
       "priority": {
        "type": "string",
        "nullable": true,
        "enum": [
         "HIGH",
         "NORMAL"
        ]
       },
       "promotionIntent": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NOT_PROMOTED",
         "USE_AUTO_GENERATED_ASSETS"
        ]
       }
      },
      "additionalProperties": false
     }
    },
    "required": [
     "id",
     "type"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 }
};
