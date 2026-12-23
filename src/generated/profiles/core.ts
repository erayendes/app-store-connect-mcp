// AUTO-GENERATED — do not edit by hand.
// Profile chunk: core (8 operations, 0 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "actors.get",
    "domain": "users",
    "method": "GET",
    "path": "/v1/actors/{id}",
    "description": "Read one actor by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[actors]",
        "type": "array",
        "description": "the fields to include for returned resources of type actors Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "actorType",
          "userFirstName",
          "userLastName",
          "userEmail",
          "apiKeyId"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "actors.list",
    "domain": "users",
    "method": "GET",
    "path": "/v1/actors",
    "description": "List actors.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)",
        "required": true
      },
      {
        "name": "fields[actors]",
        "type": "array",
        "description": "the fields to include for returned resources of type actors Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "actorType",
          "userFirstName",
          "userLastName",
          "userEmail",
          "apiKeyId"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_store_versions.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appStoreVersions",
    "description": "List App Store versions for an app, with their review state (e.g. PREPARE_FOR_SUBMISSION, WAITING_FOR_REVIEW, READY_FOR_SALE).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[platform]",
        "type": "array",
        "description": "filter by attribute 'platform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[versionString]",
        "type": "array",
        "description": "filter by attribute 'versionString'"
      },
      {
        "name": "filter[appStoreState]",
        "type": "array",
        "description": "filter by attribute 'appStoreState'",
        "enum": [
          "ACCEPTED",
          "DEVELOPER_REMOVED_FROM_SALE",
          "DEVELOPER_REJECTED",
          "IN_REVIEW",
          "INVALID_BINARY",
          "METADATA_REJECTED",
          "PENDING_APPLE_RELEASE",
          "PENDING_CONTRACT",
          "PENDING_DEVELOPER_RELEASE",
          "PREPARE_FOR_SUBMISSION",
          "PREORDER_READY_FOR_SALE",
          "PROCESSING_FOR_APP_STORE",
          "READY_FOR_REVIEW",
          "READY_FOR_SALE",
          "REJECTED",
          "REMOVED_FROM_SALE",
          "WAITING_FOR_EXPORT_COMPLIANCE",
          "WAITING_FOR_REVIEW",
          "REPLACED_WITH_NEW_VERSION",
          "NOT_APPLICABLE"
        ]
      },
      {
        "name": "filter[appVersionState]",
        "type": "array",
        "description": "filter by attribute 'appVersionState'",
        "enum": [
          "ACCEPTED",
          "DEVELOPER_REJECTED",
          "IN_REVIEW",
          "INVALID_BINARY",
          "METADATA_REJECTED",
          "PENDING_APPLE_RELEASE",
          "PENDING_DEVELOPER_RELEASE",
          "PREPARE_FOR_SUBMISSION",
          "PROCESSING_FOR_DISTRIBUTION",
          "READY_FOR_DISTRIBUTION",
          "READY_FOR_REVIEW",
          "REJECTED",
          "REPLACED_WITH_NEW_VERSION",
          "WAITING_FOR_EXPORT_COMPLIANCE",
          "WAITING_FOR_REVIEW"
        ]
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "fields[appStoreVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "platform",
          "versionString",
          "appStoreState",
          "appVersionState",
          "copyright",
          "reviewType",
          "releaseType",
          "earliestReleaseDate",
          "usesIdfa",
          "downloadable",
          "createdDate",
          "app",
          "appStoreVersionLocalizations",
          "build",
          "appStoreVersionPhasedRelease",
          "gameCenterAppVersion",
          "routingAppCoverage",
          "appStoreReviewDetail",
          "appStoreVersionSubmission",
          "appClipDefaultExperience",
          "appStoreVersionExperiments",
          "appStoreVersionExperimentsV2",
          "customerReviews",
          "alternativeDistributionPackage"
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
          "appStoreVersionLocalizations",
          "build",
          "appStoreVersionPhasedRelease",
          "gameCenterAppVersion",
          "routingAppCoverage",
          "appStoreReviewDetail",
          "appStoreVersionSubmission",
          "appClipDefaultExperience",
          "appStoreVersionExperiments",
          "appStoreVersionExperimentsV2",
          "alternativeDistributionPackage"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.builds.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/builds",
    "description": "List builds uploaded for an app, newest first when sorted by -uploadedDate.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[builds]",
        "type": "array",
        "description": "the fields to include for returned resources of type builds Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "uploadedDate",
          "expirationDate",
          "expired",
          "minOsVersion",
          "lsMinimumSystemVersion",
          "computedMinMacOsVersion",
          "computedMinVisionOsVersion",
          "iconAssetToken",
          "processingState",
          "buildAudienceType",
          "usesNonExemptEncryption",
          "preReleaseVersion",
          "individualTesters",
          "betaGroups",
          "betaBuildLocalizations",
          "appEncryptionDeclaration",
          "betaAppReviewSubmission",
          "app",
          "buildBetaDetail",
          "appStoreVersion",
          "icons",
          "buildBundles",
          "buildUpload",
          "perfPowerMetrics",
          "diagnosticSignatures"
        ]
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}",
    "description": "Read one app by ID, including bundle ID, SKU and primary locale.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[apps]",
        "type": "array",
        "description": "the fields to include for returned resources of type apps Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "accessibilityUrl",
          "name",
          "bundleId",
          "sku",
          "primaryLocale",
          "isOrEverWasMadeForKids",
          "subscriptionStatusUrl",
          "subscriptionStatusUrlVersion",
          "subscriptionStatusUrlForSandbox",
          "subscriptionStatusUrlVersionForSandbox",
          "contentRightsDeclaration",
          "streamlinedPurchasingEnabled",
          "groupPurchaseInvitationMode",
          "accessibilityDeclarations",
          "appEncryptionDeclarations",
          "appStoreIcon",
          "ciProduct",
          "betaTesters",
          "betaGroups",
          "appStoreVersions",
          "appTags",
          "preReleaseVersions",
          "betaAppLocalizations",
          "builds",
          "betaLicenseAgreement",
          "betaAppReviewDetail",
          "appInfos",
          "appClips",
          "appPricePoints",
          "endUserLicenseAgreement",
          "appPriceSchedule",
          "appAvailabilityV2",
          "inAppPurchases",
          "subscriptionGroups",
          "retentionMessages",
          "gameCenterEnabledVersions",
          "performanceOverviews",
          "perfPowerMetrics",
          "appCustomProductPages",
          "inAppPurchasesV2"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appEncryptionDeclarations",
          "appStoreIcon",
          "ciProduct",
          "betaGroups",
          "appStoreVersions",
          "preReleaseVersions",
          "betaAppLocalizations",
          "builds",
          "betaLicenseAgreement",
          "betaAppReviewDetail",
          "appInfos",
          "appClips",
          "endUserLicenseAgreement",
          "inAppPurchases",
          "subscriptionGroups",
          "retentionMessages",
          "gameCenterEnabledVersions",
          "appCustomProductPages",
          "inAppPurchasesV2",
          "promotedPurchases",
          "appEvents",
          "reviewSubmissions",
          "subscriptionGracePeriod",
          "gameCenterDetail",
          "appStoreVersionExperimentsV2",
          "androidToIosAppMappingDetails"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.in_app_purchases_v2.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/inAppPurchasesV2",
    "description": "List the in-app purchases (v2) belonging to an app.",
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
          "WAITING_FOR_UPLOAD",
          "PROCESSING_CONTENT",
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
        "name": "filter[inAppPurchaseType]",
        "type": "array",
        "description": "filter by attribute 'inAppPurchaseType'",
        "enum": [
          "CONSUMABLE",
          "NON_CONSUMABLE",
          "NON_RENEWING_SUBSCRIPTION"
        ]
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "name",
          "-name",
          "inAppPurchaseType",
          "-inAppPurchaseType"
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
          "inAppPurchaseLocalizations",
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
    "name": "apps.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps",
    "description": "List all apps in your App Store Connect account. Start here when you need an app ID.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[bundleId]",
        "type": "array",
        "description": "filter by attribute 'bundleId'"
      },
      {
        "name": "filter[sku]",
        "type": "array",
        "description": "filter by attribute 'sku'"
      },
      {
        "name": "filter[appStoreVersions.appStoreState]",
        "type": "array",
        "description": "filter by attribute 'appStoreVersions.appStoreState'",
        "enum": [
          "ACCEPTED",
          "DEVELOPER_REMOVED_FROM_SALE",
          "DEVELOPER_REJECTED",
          "IN_REVIEW",
          "INVALID_BINARY",
          "METADATA_REJECTED",
          "PENDING_APPLE_RELEASE",
          "PENDING_CONTRACT",
          "PENDING_DEVELOPER_RELEASE",
          "PREPARE_FOR_SUBMISSION",
          "PREORDER_READY_FOR_SALE",
          "PROCESSING_FOR_APP_STORE",
          "READY_FOR_REVIEW",
          "READY_FOR_SALE",
          "REJECTED",
          "REMOVED_FROM_SALE",
          "WAITING_FOR_EXPORT_COMPLIANCE",
          "WAITING_FOR_REVIEW",
          "REPLACED_WITH_NEW_VERSION",
          "NOT_APPLICABLE"
        ]
      },
      {
        "name": "filter[appStoreVersions.platform]",
        "type": "array",
        "description": "filter by attribute 'appStoreVersions.platform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[appStoreVersions.appVersionState]",
        "type": "array",
        "description": "filter by attribute 'appStoreVersions.appVersionState'",
        "enum": [
          "ACCEPTED",
          "DEVELOPER_REJECTED",
          "IN_REVIEW",
          "INVALID_BINARY",
          "METADATA_REJECTED",
          "PENDING_APPLE_RELEASE",
          "PENDING_DEVELOPER_RELEASE",
          "PREPARE_FOR_SUBMISSION",
          "PROCESSING_FOR_DISTRIBUTION",
          "READY_FOR_DISTRIBUTION",
          "READY_FOR_REVIEW",
          "REJECTED",
          "REPLACED_WITH_NEW_VERSION",
          "WAITING_FOR_EXPORT_COMPLIANCE",
          "WAITING_FOR_REVIEW"
        ]
      },
      {
        "name": "filter[reviewSubmissions.state]",
        "type": "array",
        "description": "filter by attribute 'reviewSubmissions.state'",
        "enum": [
          "READY_FOR_REVIEW",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "UNRESOLVED_ISSUES",
          "CANCELING",
          "COMPLETING",
          "COMPLETE"
        ]
      },
      {
        "name": "filter[reviewSubmissions.platform]",
        "type": "array",
        "description": "filter by attribute 'reviewSubmissions.platform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[appStoreVersions]",
        "type": "array",
        "description": "filter by id(s) of related 'appStoreVersions' Takes a 'appStoreVersions' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "exists[gameCenterEnabledVersions]",
        "type": "boolean",
        "description": "filter by existence or non-existence of related 'gameCenterEnabledVersions'"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "name",
          "-name",
          "bundleId",
          "-bundleId",
          "sku",
          "-sku"
        ]
      },
      {
        "name": "fields[apps]",
        "type": "array",
        "description": "the fields to include for returned resources of type apps Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "accessibilityUrl",
          "name",
          "bundleId",
          "sku",
          "primaryLocale",
          "isOrEverWasMadeForKids",
          "subscriptionStatusUrl",
          "subscriptionStatusUrlVersion",
          "subscriptionStatusUrlForSandbox",
          "subscriptionStatusUrlVersionForSandbox",
          "contentRightsDeclaration",
          "streamlinedPurchasingEnabled",
          "groupPurchaseInvitationMode",
          "accessibilityDeclarations",
          "appEncryptionDeclarations",
          "appStoreIcon",
          "ciProduct",
          "betaTesters",
          "betaGroups",
          "appStoreVersions",
          "appTags",
          "preReleaseVersions",
          "betaAppLocalizations",
          "builds",
          "betaLicenseAgreement",
          "betaAppReviewDetail",
          "appInfos",
          "appClips",
          "appPricePoints",
          "endUserLicenseAgreement",
          "appPriceSchedule",
          "appAvailabilityV2",
          "inAppPurchases",
          "subscriptionGroups",
          "retentionMessages",
          "gameCenterEnabledVersions",
          "performanceOverviews",
          "perfPowerMetrics",
          "appCustomProductPages",
          "inAppPurchasesV2"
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
          "appEncryptionDeclarations",
          "appStoreIcon",
          "ciProduct",
          "betaGroups",
          "appStoreVersions",
          "preReleaseVersions",
          "betaAppLocalizations",
          "builds",
          "betaLicenseAgreement",
          "betaAppReviewDetail",
          "appInfos",
          "appClips",
          "endUserLicenseAgreement",
          "inAppPurchases",
          "subscriptionGroups",
          "retentionMessages",
          "gameCenterEnabledVersions",
          "appCustomProductPages",
          "inAppPurchasesV2",
          "promotedPurchases",
          "appEvents",
          "reviewSubmissions",
          "subscriptionGracePeriod",
          "gameCenterDetail",
          "appStoreVersionExperimentsV2",
          "androidToIosAppMappingDetails"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.subscription_groups.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/subscriptionGroups",
    "description": "List the subscription groups belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[subscriptions.state]",
        "type": "array",
        "description": "filter by attribute 'subscriptions.state'",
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
          "referenceName",
          "-referenceName"
        ]
      },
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
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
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
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {};
