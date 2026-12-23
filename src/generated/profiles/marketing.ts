// AUTO-GENERATED — do not edit by hand.
// Profile chunk: marketing (56 operations, 20 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "app_custom_product_page_localizations.create",
    "domain": "marketing",
    "method": "POST",
    "path": "/v1/appCustomProductPageLocalizations",
    "description": "Create an app custom product page localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_custom_product_page_localizations.delete",
    "domain": "marketing",
    "method": "DELETE",
    "path": "/v1/appCustomProductPageLocalizations/{id}",
    "description": "Delete an app custom product page localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_custom_product_page_localizations.get",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appCustomProductPageLocalizations/{id}",
    "description": "Read one app custom product page localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appCustomProductPageLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCustomProductPageLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "promotionalText",
          "appCustomProductPageVersion",
          "appScreenshotSets",
          "appPreviewSets",
          "searchKeywords",
          "placements"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appCustomProductPageVersion",
          "appScreenshotSets",
          "appPreviewSets",
          "searchKeywords",
          "placements"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_custom_product_page_localizations.search_keywords.add",
    "domain": "marketing",
    "method": "POST",
    "path": "/v1/appCustomProductPageLocalizations/{id}/relationships/searchKeywords",
    "description": "Link search keywords to an app custom product page localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageLocalizationSearchKeywordsLinkagesRequest",
    "risk": "public"
  },
  {
    "name": "app_custom_product_page_localizations.search_keywords.list",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appCustomProductPageLocalizations/{id}/searchKeywords",
    "description": "List the search keywords belonging to an app custom product page localization.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[platform]",
        "type": "array",
        "description": "filter by platform"
      },
      {
        "name": "filter[locale]",
        "type": "array",
        "description": "filter by locale"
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
    "name": "app_custom_product_page_localizations.search_keywords.remove",
    "domain": "marketing",
    "method": "DELETE",
    "path": "/v1/appCustomProductPageLocalizations/{id}/relationships/searchKeywords",
    "description": "Unlink search keywords from an app custom product page localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageLocalizationSearchKeywordsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "app_custom_product_page_localizations.update",
    "domain": "marketing",
    "method": "PATCH",
    "path": "/v1/appCustomProductPageLocalizations/{id}",
    "description": "Update an app custom product page localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_custom_product_page_versions.app_custom_product_page_localizations.list",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appCustomProductPageVersions/{id}/appCustomProductPageLocalizations",
    "description": "List the app custom product page localizations belonging to an app custom product page version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[locale]",
        "type": "array",
        "description": "filter by attribute 'locale'"
      },
      {
        "name": "fields[appCustomProductPageLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCustomProductPageLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "promotionalText",
          "appCustomProductPageVersion",
          "appScreenshotSets",
          "appPreviewSets",
          "searchKeywords",
          "placements"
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
          "appCustomProductPageVersion",
          "appScreenshotSets",
          "appPreviewSets",
          "searchKeywords",
          "placements"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_custom_product_page_versions.create",
    "domain": "marketing",
    "method": "POST",
    "path": "/v1/appCustomProductPageVersions",
    "description": "Create an app custom product page version.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageVersionCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_custom_product_page_versions.get",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appCustomProductPageVersions/{id}",
    "description": "Read one app custom product page version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appCustomProductPageVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCustomProductPageVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "deepLink",
          "appCustomProductPage",
          "appCustomProductPageLocalizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appCustomProductPage",
          "appCustomProductPageLocalizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_custom_product_page_versions.update",
    "domain": "marketing",
    "method": "PATCH",
    "path": "/v1/appCustomProductPageVersions/{id}",
    "description": "Update an app custom product page version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageVersionUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_custom_product_pages.app_custom_product_page_versions.list",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appCustomProductPages/{id}/appCustomProductPageVersions",
    "description": "List the app custom product page versions belonging to an app custom product page.",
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
          "REJECTED"
        ]
      },
      {
        "name": "fields[appCustomProductPageVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCustomProductPageVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "deepLink",
          "appCustomProductPage",
          "appCustomProductPageLocalizations"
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
          "appCustomProductPage",
          "appCustomProductPageLocalizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_custom_product_pages.create",
    "domain": "marketing",
    "method": "POST",
    "path": "/v1/appCustomProductPages",
    "description": "Create a custom product page — an alternative store page with its own screenshots and text, reached by a campaign link, for testing a message with one audience.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_custom_product_pages.delete",
    "domain": "marketing",
    "method": "DELETE",
    "path": "/v1/appCustomProductPages/{id}",
    "description": "Delete an app custom product page.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_custom_product_pages.get",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appCustomProductPages/{id}",
    "description": "Read one app custom product page by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appCustomProductPages]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCustomProductPages Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "url",
          "visible",
          "app",
          "appCustomProductPageVersions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "appCustomProductPageVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_custom_product_pages.update",
    "domain": "marketing",
    "method": "PATCH",
    "path": "/v1/appCustomProductPages/{id}",
    "description": "Update an app custom product page.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppCustomProductPageUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_event_localizations.create",
    "domain": "marketing",
    "method": "POST",
    "path": "/v1/appEventLocalizations",
    "description": "Create an app event localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppEventLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_event_localizations.delete",
    "domain": "marketing",
    "method": "DELETE",
    "path": "/v1/appEventLocalizations/{id}",
    "description": "Delete an app event localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_event_localizations.get",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appEventLocalizations/{id}",
    "description": "Read one app event localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appEventLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appEventLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "shortDescription",
          "longDescription",
          "appEvent",
          "appEventScreenshots",
          "appEventVideoClips",
          "placements"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appEvent",
          "appEventScreenshots",
          "appEventVideoClips",
          "placements"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_event_localizations.update",
    "domain": "marketing",
    "method": "PATCH",
    "path": "/v1/appEventLocalizations/{id}",
    "description": "Update an app event localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppEventLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_events.create",
    "domain": "marketing",
    "method": "POST",
    "path": "/v1/appEvents",
    "description": "Create an in-app event — a limited-time activity Apple features on your store page, such as a tournament, a live stream, a challenge or a premiere. Localize it and add artwork before submitting it for review.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppEventCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_events.delete",
    "domain": "marketing",
    "method": "DELETE",
    "path": "/v1/appEvents/{id}",
    "description": "Delete an app event.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_events.get",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appEvents/{id}",
    "description": "Read one app event by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appEvents]",
        "type": "array",
        "description": "the fields to include for returned resources of type appEvents Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "badge",
          "eventState",
          "deepLink",
          "purchaseRequirement",
          "primaryLocale",
          "priority",
          "purpose",
          "territorySchedules",
          "archivedTerritorySchedules",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_events.localizations.list",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/appEvents/{id}/localizations",
    "description": "List the localizations belonging to an app event.",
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
          "appEvent",
          "appEventScreenshots",
          "appEventVideoClips",
          "placements"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_events.update",
    "domain": "marketing",
    "method": "PATCH",
    "path": "/v1/appEvents/{id}",
    "description": "Update an app event.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppEventUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_store_version_experiment_treatment_localizations.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersionExperimentTreatmentLocalizations",
    "description": "Create an App Store version experiment treatment localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionExperimentTreatmentLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_store_version_experiment_treatment_localizations.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appStoreVersionExperimentTreatmentLocalizations/{id}",
    "description": "Delete an App Store version experiment treatment localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_store_version_experiment_treatment_localizations.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersionExperimentTreatmentLocalizations/{id}",
    "description": "Read one App Store version experiment treatment localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appStoreVersionExperimentTreatmentLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersionExperimentTreatmentLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "appStoreVersionExperimentTreatment",
          "appScreenshotSets",
          "appPreviewSets",
          "placements"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appStoreVersionExperimentTreatment",
          "appScreenshotSets",
          "appPreviewSets",
          "placements"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_version_experiment_treatments.app_store_version_experiment_treatment_localizations.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersionExperimentTreatments/{id}/appStoreVersionExperimentTreatmentLocalizations",
    "description": "List the App Store version experiment treatment localizations belonging to an App Store version experiment treatment.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[locale]",
        "type": "array",
        "description": "filter by attribute 'locale'"
      },
      {
        "name": "fields[appStoreVersionExperimentTreatmentLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersionExperimentTreatmentLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "appStoreVersionExperimentTreatment",
          "appScreenshotSets",
          "appPreviewSets",
          "placements"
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
          "appStoreVersionExperimentTreatment",
          "appScreenshotSets",
          "appPreviewSets",
          "placements"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_version_experiment_treatments.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersionExperimentTreatments",
    "description": "Create an App Store version experiment treatment.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionExperimentTreatmentCreateRequest",
    "risk": "low"
  },
  {
    "name": "app_store_version_experiment_treatments.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appStoreVersionExperimentTreatments/{id}",
    "description": "Delete an App Store version experiment treatment.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_store_version_experiment_treatments.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersionExperimentTreatments/{id}",
    "description": "Read one App Store version experiment treatment by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appStoreVersionExperimentTreatments]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersionExperimentTreatments Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "appIcon",
          "appIconName",
          "promotedDate",
          "appStoreVersionExperiment",
          "appStoreVersionExperimentV2",
          "appStoreVersionExperimentTreatmentLocalizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appStoreVersionExperiment",
          "appStoreVersionExperimentV2",
          "appStoreVersionExperimentTreatmentLocalizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_version_experiment_treatments.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appStoreVersionExperimentTreatments/{id}",
    "description": "Update an App Store version experiment treatment.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionExperimentTreatmentUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_store_version_experiments_v2.app_store_version_experiment_treatments.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v2/appStoreVersionExperiments/{id}/appStoreVersionExperimentTreatments",
    "description": "List the App Store version experiment treatments belonging to an App Store version experiments (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appStoreVersionExperimentTreatments]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersionExperimentTreatments Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "appIcon",
          "appIconName",
          "promotedDate",
          "appStoreVersionExperiment",
          "appStoreVersionExperimentV2",
          "appStoreVersionExperimentTreatmentLocalizations"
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
          "appStoreVersionExperiment",
          "appStoreVersionExperimentV2",
          "appStoreVersionExperimentTreatmentLocalizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_version_experiments_v2.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v2/appStoreVersionExperiments",
    "description": "Start an A/B test on a version’s product page: up to three treatments against the live one, split by traffic share. Treatments and their assets are attached separately.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionExperimentV2CreateRequest",
    "risk": "low"
  },
  {
    "name": "app_store_version_experiments_v2.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v2/appStoreVersionExperiments/{id}",
    "description": "Delete a product page experiment and its results. Halt it with an update instead if you still want the numbers.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_store_version_experiments_v2.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v2/appStoreVersionExperiments/{id}",
    "description": "Read one App Store version experiments (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appStoreVersionExperiments]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersionExperiments Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "trafficProportion",
          "state",
          "reviewRequired",
          "startDate",
          "endDate",
          "app",
          "latestControlVersion",
          "controlVersions",
          "appStoreVersionExperimentTreatments"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "latestControlVersion",
          "controlVersions",
          "appStoreVersionExperimentTreatments"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_version_experiments_v2.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v2/appStoreVersionExperiments/{id}",
    "description": "Change a product page experiment — begin or halt it, or adjust its traffic split. Halting it keeps the results readable; deleting does not.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionExperimentV2UpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_store_version_promotions.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersionPromotions",
    "description": "Create an App Store version promotion.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionPromotionCreateRequest",
    "risk": "release"
  },
  {
    "name": "app_store_versions.app_store_version_experiments_v2.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/appStoreVersionExperimentsV2",
    "description": "List the App Store version experiments (v2) belonging to an App Store version.",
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
          "REJECTED",
          "COMPLETED",
          "STOPPED"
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
          "latestControlVersion",
          "controlVersions",
          "appStoreVersionExperimentTreatments"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_versions.customer_reviews.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/customerReviews",
    "description": "List the customer reviews belonging to an App Store version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by attribute 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them.",
        "enum": [
          "ABW",
          "AFG",
          "AGO",
          "AIA",
          "ALB",
          "AND",
          "ANT",
          "ARE",
          "ARG",
          "ARM",
          "ASM",
          "ATG",
          "AUS",
          "AUT",
          "AZE",
          "BDI",
          "BEL",
          "BEN",
          "BES",
          "BFA",
          "BGD",
          "BGR",
          "BHR",
          "BHS",
          "BIH",
          "BLR",
          "BLZ",
          "BMU",
          "BOL",
          "BRA",
          "BRB",
          "BRN",
          "BTN",
          "BWA",
          "CAF",
          "CAN",
          "CHE",
          "CHL",
          "CHN",
          "CIV"
        ]
      },
      {
        "name": "filter[rating]",
        "type": "array",
        "description": "filter by attribute 'rating'"
      },
      {
        "name": "filter[reviewTerritory]",
        "type": "array",
        "description": "filter by id(s) of related 'reviewTerritory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "exists[publishedResponse]",
        "type": "boolean",
        "description": "filter by publishedResponse"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "rating",
          "-rating",
          "createdDate",
          "-createdDate"
        ]
      },
      {
        "name": "fields[customerReviews]",
        "type": "array",
        "description": "the fields to include for returned resources of type customerReviews Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "rating",
          "title",
          "body",
          "reviewerNickname",
          "createdDate",
          "territory",
          "response",
          "reviewTerritory"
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
          "response",
          "reviewTerritory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_custom_product_pages.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appCustomProductPages",
    "description": "List the app custom product pages belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[visible]",
        "type": "array",
        "description": "filter by attribute 'visible'"
      },
      {
        "name": "fields[appCustomProductPages]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCustomProductPages Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "url",
          "visible",
          "app",
          "appCustomProductPageVersions"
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
          "appCustomProductPageVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_events.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appEvents",
    "description": "List the app events belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[eventState]",
        "type": "array",
        "description": "filter by attribute 'eventState' An event that has ended is PAST, set by Apple on its own. ARCHIVED is only an event someone archived by hand. Filter on both to see every finished event.",
        "enum": [
          "DRAFT",
          "READY_FOR_REVIEW",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "REJECTED",
          "ACCEPTED",
          "APPROVED",
          "PUBLISHED",
          "PAST",
          "ARCHIVED"
        ]
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "fields[appEvents]",
        "type": "array",
        "description": "the fields to include for returned resources of type appEvents Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "badge",
          "eventState",
          "deepLink",
          "purchaseRequirement",
          "primaryLocale",
          "priority",
          "purpose",
          "territorySchedules",
          "archivedTerritorySchedules",
          "localizations"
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
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_store_version_experiments_v2.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appStoreVersionExperimentsV2",
    "description": "List the App Store version experiments (v2) belonging to an app.",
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
          "REJECTED",
          "COMPLETED",
          "STOPPED"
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
          "latestControlVersion",
          "controlVersions",
          "appStoreVersionExperimentTreatments"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.customer_review_summarizations.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/customerReviewSummarizations",
    "description": "List the customer review summarizations belonging to an app.",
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
        ],
        "required": true
      },
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by id(s) of related 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "fields[customerReviewSummarizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type customerReviewSummarizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "createdDate",
          "locale",
          "platform",
          "text",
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
          "territory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.customer_reviews.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/customerReviews",
    "description": "List customer reviews for an app. Filter by rating or territory; sort by -createdDate for the newest.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[territory]",
        "type": "array",
        "description": "filter by attribute 'territory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them.",
        "enum": [
          "ABW",
          "AFG",
          "AGO",
          "AIA",
          "ALB",
          "AND",
          "ANT",
          "ARE",
          "ARG",
          "ARM",
          "ASM",
          "ATG",
          "AUS",
          "AUT",
          "AZE",
          "BDI",
          "BEL",
          "BEN",
          "BES",
          "BFA",
          "BGD",
          "BGR",
          "BHR",
          "BHS",
          "BIH",
          "BLR",
          "BLZ",
          "BMU",
          "BOL",
          "BRA",
          "BRB",
          "BRN",
          "BTN",
          "BWA",
          "CAF",
          "CAN",
          "CHE",
          "CHL",
          "CHN",
          "CIV"
        ]
      },
      {
        "name": "filter[rating]",
        "type": "array",
        "description": "filter by attribute 'rating'"
      },
      {
        "name": "filter[reviewTerritory]",
        "type": "array",
        "description": "filter by id(s) of related 'reviewTerritory' Three-letter ISO-3166 alpha-3 code — USA, TUR, DEU, GBR. Heimdall turns US, TR into them."
      },
      {
        "name": "exists[publishedResponse]",
        "type": "boolean",
        "description": "filter by publishedResponse"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "rating",
          "-rating",
          "createdDate",
          "-createdDate"
        ]
      },
      {
        "name": "fields[customerReviews]",
        "type": "array",
        "description": "the fields to include for returned resources of type customerReviews Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "rating",
          "title",
          "body",
          "reviewerNickname",
          "createdDate",
          "territory",
          "response",
          "reviewTerritory"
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
          "response",
          "reviewTerritory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "customer_review_responses.create",
    "domain": "reviews",
    "method": "POST",
    "path": "/v1/customerReviewResponses",
    "description": "Publish a developer response to a customer review. One response per review; use update to change it.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "CustomerReviewResponseV1CreateRequest",
    "risk": "public"
  },
  {
    "name": "customer_review_responses.delete",
    "domain": "reviews",
    "method": "DELETE",
    "path": "/v1/customerReviewResponses/{id}",
    "description": "Delete your response to a customer review.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "customer_review_responses.get",
    "domain": "reviews",
    "method": "GET",
    "path": "/v1/customerReviewResponses/{id}",
    "description": "Read one customer review response by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[customerReviewResponses]",
        "type": "array",
        "description": "the fields to include for returned resources of type customerReviewResponses Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "responseBody",
          "lastModifiedDate",
          "state",
          "review"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "review"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "customer_reviews.get",
    "domain": "reviews",
    "method": "GET",
    "path": "/v1/customerReviews/{id}",
    "description": "Read one customer review by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[customerReviews]",
        "type": "array",
        "description": "the fields to include for returned resources of type customerReviews Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "rating",
          "title",
          "body",
          "reviewerNickname",
          "createdDate",
          "territory",
          "response",
          "reviewTerritory"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "response",
          "reviewTerritory"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "customer_reviews.response.get",
    "domain": "reviews",
    "method": "GET",
    "path": "/v1/customerReviews/{id}/response",
    "description": "Read the response for a customer review.",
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
          "review"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "nominations.create",
    "domain": "marketing",
    "method": "POST",
    "path": "/v1/nominations",
    "description": "Create a nomination.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "NominationCreateRequest",
    "risk": "public"
  },
  {
    "name": "nominations.delete",
    "domain": "marketing",
    "method": "DELETE",
    "path": "/v1/nominations/{id}",
    "description": "Delete a nomination.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "nominations.get",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/nominations/{id}",
    "description": "Read one nomination by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[nominations]",
        "type": "array",
        "description": "the fields to include for returned resources of type nominations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "type",
          "description",
          "createdDate",
          "lastModifiedDate",
          "submittedDate",
          "state",
          "publishStartDate",
          "publishEndDate",
          "deviceFamilies",
          "locales",
          "supplementalMaterialsUris",
          "hasInAppEvents",
          "launchInSelectMarketsFirst",
          "notes",
          "preOrderEnabled",
          "relatedApps",
          "createdByActor",
          "lastModifiedByActor",
          "submittedByActor",
          "inAppEvents",
          "supportedTerritories"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "relatedApps",
          "createdByActor",
          "lastModifiedByActor",
          "submittedByActor",
          "inAppEvents",
          "supportedTerritories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "nominations.list",
    "domain": "marketing",
    "method": "GET",
    "path": "/v1/nominations",
    "description": "List nominations.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[type]",
        "type": "array",
        "description": "filter by attribute 'type'",
        "enum": [
          "APP_LAUNCH",
          "APP_ENHANCEMENTS",
          "NEW_CONTENT"
        ]
      },
      {
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "DRAFT",
          "SUBMITTED",
          "ARCHIVED"
        ],
        "required": true
      },
      {
        "name": "filter[hasInAppEvents]",
        "type": "array",
        "description": "filter by attribute 'hasInAppEvents'"
      },
      {
        "name": "filter[relatedApps]",
        "type": "array",
        "description": "filter by id(s) of related 'relatedApps' Takes a 'relatedApps' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "lastModifiedDate",
          "-lastModifiedDate",
          "publishStartDate",
          "-publishStartDate",
          "publishEndDate",
          "-publishEndDate",
          "name",
          "-name",
          "type",
          "-type"
        ]
      },
      {
        "name": "fields[nominations]",
        "type": "array",
        "description": "the fields to include for returned resources of type nominations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "type",
          "description",
          "createdDate",
          "lastModifiedDate",
          "submittedDate",
          "state",
          "publishStartDate",
          "publishEndDate",
          "deviceFamilies",
          "locales",
          "supplementalMaterialsUris",
          "hasInAppEvents",
          "launchInSelectMarketsFirst",
          "notes",
          "preOrderEnabled",
          "relatedApps",
          "createdByActor",
          "lastModifiedByActor",
          "submittedByActor",
          "inAppEvents",
          "supportedTerritories"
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
          "relatedApps",
          "createdByActor",
          "lastModifiedByActor",
          "submittedByActor",
          "inAppEvents",
          "supportedTerritories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "nominations.update",
    "domain": "marketing",
    "method": "PATCH",
    "path": "/v1/nominations/{id}",
    "description": "Update a nomination.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "NominationUpdateRequest",
    "risk": "public"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "AppCustomProductPageCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appCustomProductPages"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       }
      },
      "required": [
       "name"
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
       "appCustomProductPageVersions": {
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
              "appCustomProductPageVersions"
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
       "appStoreVersionTemplate": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appStoreVersions"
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
       "customProductPageTemplate": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCustomProductPages"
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
          "appCustomProductPageLocalizations"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "locale": {
           "type": "string"
          },
          "promotionalText": {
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
          "appCustomProductPageVersion": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "appCustomProductPageVersions"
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
          "placements": {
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
          "appCustomProductPageVersions"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "deepLink": {
           "type": "string",
           "format": "uri",
           "nullable": true
          }
         },
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "appCustomProductPage": {
           "type": "object",
           "properties": {
            "data": {
             "type": "object",
             "properties": {
              "type": {
               "type": "string",
               "enum": [
                "appCustomProductPages"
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
          "appCustomProductPageLocalizations": {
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
                 "appCustomProductPageLocalizations"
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
 "AppCustomProductPageLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appCustomProductPageLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "locale": {
        "type": "string"
       },
       "promotionalText": {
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
       "appCustomProductPageVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCustomProductPageVersions"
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
       "placements": {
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
         }
        },
        "additionalProperties": false
       }
      },
      "required": [
       "appCustomProductPageVersion"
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
 "AppCustomProductPageLocalizationSearchKeywordsLinkagesRequest": {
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
        "appKeywords"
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
 "AppCustomProductPageLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appCustomProductPageLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "promotionalText": {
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
 "AppCustomProductPageUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appCustomProductPages"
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
       "visible": {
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
 "AppCustomProductPageVersionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appCustomProductPageVersions"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "deepLink": {
        "type": "string",
        "format": "uri",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appCustomProductPage": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCustomProductPages"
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
       "appCustomProductPageLocalizations": {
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
              "appCustomProductPageLocalizations"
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
       "appCustomProductPage"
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
 "AppCustomProductPageVersionUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appCustomProductPageVersions"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "deepLink": {
        "type": "string",
        "format": "uri",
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
 "AppEventCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appEvents"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "badge": {
        "type": "string",
        "nullable": true,
        "enum": [
         "LIVE_EVENT",
         "PREMIERE",
         "CHALLENGE",
         "COMPETITION",
         "NEW_SEASON",
         "MAJOR_UPDATE",
         "SPECIAL_EVENT"
        ]
       },
       "deepLink": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "purchaseRequirement": {
        "type": "string",
        "nullable": true
       },
       "primaryLocale": {
        "type": "string",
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
       "purpose": {
        "type": "string",
        "nullable": true,
        "enum": [
         "APPROPRIATE_FOR_ALL_USERS",
         "ATTRACT_NEW_USERS",
         "KEEP_ACTIVE_USERS_INFORMED",
         "BRING_BACK_LAPSED_USERS"
        ]
       },
       "territorySchedules": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "territories": {
           "type": "array",
           "items": {
            "type": "string"
           }
          },
          "publishStart": {
           "type": "string",
           "format": "date-time"
          },
          "eventStart": {
           "type": "string",
           "format": "date-time"
          },
          "eventEnd": {
           "type": "string",
           "format": "date-time"
          }
         },
         "additionalProperties": false
        },
        "nullable": true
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
 "AppEventLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appEventLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "locale": {
        "type": "string"
       },
       "name": {
        "type": "string",
        "nullable": true
       },
       "shortDescription": {
        "type": "string",
        "nullable": true
       },
       "longDescription": {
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
       "appEvent": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appEvents"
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
       "placements": {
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
         }
        },
        "additionalProperties": false
       }
      },
      "required": [
       "appEvent"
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
 "AppEventLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appEventLocalizations"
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
       "shortDescription": {
        "type": "string",
        "nullable": true
       },
       "longDescription": {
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
 "AppEventUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appEvents"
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
       },
       "badge": {
        "type": "string",
        "nullable": true,
        "enum": [
         "LIVE_EVENT",
         "PREMIERE",
         "CHALLENGE",
         "COMPETITION",
         "NEW_SEASON",
         "MAJOR_UPDATE",
         "SPECIAL_EVENT"
        ]
       },
       "deepLink": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "purchaseRequirement": {
        "type": "string",
        "nullable": true
       },
       "primaryLocale": {
        "type": "string",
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
       "purpose": {
        "type": "string",
        "nullable": true,
        "enum": [
         "APPROPRIATE_FOR_ALL_USERS",
         "ATTRACT_NEW_USERS",
         "KEEP_ACTIVE_USERS_INFORMED",
         "BRING_BACK_LAPSED_USERS"
        ]
       },
       "territorySchedules": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "territories": {
           "type": "array",
           "items": {
            "type": "string"
           }
          },
          "publishStart": {
           "type": "string",
           "format": "date-time"
          },
          "eventStart": {
           "type": "string",
           "format": "date-time"
          },
          "eventEnd": {
           "type": "string",
           "format": "date-time"
          }
         },
         "additionalProperties": false
        },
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
 "AppStoreVersionExperimentTreatmentCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionExperimentTreatments"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "appIconName": {
        "type": "string",
        "nullable": true
       }
      },
      "required": [
       "name"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appStoreVersionExperiment": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appStoreVersionExperiments"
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
       "appStoreVersionExperimentV2": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appStoreVersionExperiments"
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
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "AppStoreVersionExperimentTreatmentLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionExperimentTreatmentLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "locale": {
        "type": "string"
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
       "appStoreVersionExperimentTreatment": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appStoreVersionExperimentTreatments"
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
       "placements": {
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
         }
        },
        "additionalProperties": false
       }
      },
      "required": [
       "appStoreVersionExperimentTreatment"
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
 "AppStoreVersionExperimentTreatmentUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionExperimentTreatments"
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
       "appIconName": {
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
 "AppStoreVersionExperimentV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionExperiments"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "platform": {
        "type": "string",
        "enum": [
         "IOS",
         "MAC_OS",
         "TV_OS",
         "VISION_OS"
        ]
       },
       "trafficProportion": {
        "type": "integer"
       }
      },
      "required": [
       "trafficProportion",
       "name",
       "platform"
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
 "AppStoreVersionExperimentV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionExperiments"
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
       "trafficProportion": {
        "type": "integer",
        "nullable": true
       },
       "started": {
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
 "AppStoreVersionPromotionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionPromotions"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appStoreVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appStoreVersions"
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
       "appStoreVersionExperimentTreatment": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appStoreVersionExperimentTreatments"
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
       "appStoreVersionExperimentTreatment",
       "appStoreVersion"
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
 "CustomerReviewResponseV1CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "customerReviewResponses"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "responseBody": {
        "type": "string"
       }
      },
      "required": [
       "responseBody"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "review": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "customerReviews"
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
       "review"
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
 "NominationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "nominations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "type": {
        "type": "string",
        "enum": [
         "APP_LAUNCH",
         "APP_ENHANCEMENTS",
         "NEW_CONTENT"
        ]
       },
       "description": {
        "type": "string"
       },
       "submitted": {
        "type": "boolean"
       },
       "publishStartDate": {
        "type": "string",
        "format": "date-time"
       },
       "publishEndDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "deviceFamilies": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "IPHONE",
          "IPAD",
          "APPLE_TV",
          "APPLE_WATCH",
          "MAC",
          "VISION"
         ]
        },
        "nullable": true
       },
       "locales": {
        "type": "array",
        "items": {
         "type": "string"
        },
        "nullable": true
       },
       "supplementalMaterialsUris": {
        "type": "array",
        "items": {
         "type": "string",
         "format": "uri"
        },
        "nullable": true
       },
       "hasInAppEvents": {
        "type": "boolean",
        "nullable": true
       },
       "launchInSelectMarketsFirst": {
        "type": "boolean",
        "nullable": true
       },
       "notes": {
        "type": "string",
        "nullable": true
       },
       "preOrderEnabled": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "submitted",
       "publishStartDate",
       "name",
       "description",
       "type"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "relatedApps": {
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
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       },
       "inAppEvents": {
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
              "appEvents"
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
       "supportedTerritories": {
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
      "required": [
       "relatedApps"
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
 "NominationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "nominations"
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
       "type": {
        "type": "string",
        "nullable": true,
        "enum": [
         "APP_LAUNCH",
         "APP_ENHANCEMENTS",
         "NEW_CONTENT"
        ]
       },
       "description": {
        "type": "string",
        "nullable": true
       },
       "submitted": {
        "type": "boolean",
        "nullable": true
       },
       "archived": {
        "type": "boolean",
        "nullable": true
       },
       "publishStartDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "publishEndDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "deviceFamilies": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "IPHONE",
          "IPAD",
          "APPLE_TV",
          "APPLE_WATCH",
          "MAC",
          "VISION"
         ]
        },
        "nullable": true
       },
       "locales": {
        "type": "array",
        "items": {
         "type": "string"
        },
        "nullable": true
       },
       "supplementalMaterialsUris": {
        "type": "array",
        "items": {
         "type": "string",
         "format": "uri"
        },
        "nullable": true
       },
       "hasInAppEvents": {
        "type": "boolean",
        "nullable": true
       },
       "launchInSelectMarketsFirst": {
        "type": "boolean",
        "nullable": true
       },
       "notes": {
        "type": "string",
        "nullable": true
       },
       "preOrderEnabled": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "relatedApps": {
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
         }
        },
        "additionalProperties": false
       },
       "inAppEvents": {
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
              "appEvents"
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
       "supportedTerritories": {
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
 }
};
