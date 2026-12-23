// AUTO-GENERATED — do not edit by hand.
// Profile chunk: app-clips (33 operations, 13 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "app_clip_advanced_experiences.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appClipAdvancedExperiences",
    "description": "Create an App Clip advanced experience.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipAdvancedExperienceCreateRequest",
    "risk": "low"
  },
  {
    "name": "app_clip_advanced_experiences.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClipAdvancedExperiences/{id}",
    "description": "Read one App Clip advanced experience by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appClipAdvancedExperiences]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClipAdvancedExperiences Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "link",
          "version",
          "status",
          "action",
          "isPoweredBy",
          "place",
          "placeStatus",
          "businessCategory",
          "defaultLanguage",
          "appClip",
          "headerImage",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appClip",
          "headerImage",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clip_advanced_experiences.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appClipAdvancedExperiences/{id}",
    "description": "Update an App Clip advanced experience.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipAdvancedExperienceUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_clip_app_store_review_details.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appClipAppStoreReviewDetails",
    "description": "Create an App Clip App Store review detail.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipAppStoreReviewDetailCreateRequest",
    "risk": "low"
  },
  {
    "name": "app_clip_app_store_review_details.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClipAppStoreReviewDetails/{id}",
    "description": "Read one App Clip App Store review detail by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appClipAppStoreReviewDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClipAppStoreReviewDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "invocationUrls",
          "appClipDefaultExperience"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appClipDefaultExperience"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clip_app_store_review_details.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appClipAppStoreReviewDetails/{id}",
    "description": "Update an App Clip App Store review detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipAppStoreReviewDetailUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_clip_default_experience_localizations.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appClipDefaultExperienceLocalizations",
    "description": "Create an App Clip default experience localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipDefaultExperienceLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_clip_default_experience_localizations.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appClipDefaultExperienceLocalizations/{id}",
    "description": "Delete an App Clip default experience localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_clip_default_experience_localizations.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClipDefaultExperienceLocalizations/{id}",
    "description": "Read one App Clip default experience localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appClipDefaultExperienceLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClipDefaultExperienceLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "subtitle",
          "appClipDefaultExperience",
          "appClipHeaderImage"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appClipDefaultExperience",
          "appClipHeaderImage"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clip_default_experience_localizations.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appClipDefaultExperienceLocalizations/{id}",
    "description": "Update an App Clip default experience localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipDefaultExperienceLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_clip_default_experiences.app_clip_app_store_review_detail.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClipDefaultExperiences/{id}/appClipAppStoreReviewDetail",
    "description": "Read the App Clip App Store review detail for an App Clip default experience.",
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
          "appClipDefaultExperience"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clip_default_experiences.app_clip_default_experience_localizations.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClipDefaultExperiences/{id}/appClipDefaultExperienceLocalizations",
    "description": "List the App Clip default experience localizations belonging to an App Clip default experience.",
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
        "name": "fields[appClipDefaultExperienceLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClipDefaultExperienceLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "subtitle",
          "appClipDefaultExperience",
          "appClipHeaderImage"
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
          "appClipDefaultExperience",
          "appClipHeaderImage"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clip_default_experiences.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appClipDefaultExperiences",
    "description": "Create an App Clip default experience.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipDefaultExperienceCreateRequest",
    "risk": "low"
  },
  {
    "name": "app_clip_default_experiences.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appClipDefaultExperiences/{id}",
    "description": "Delete an App Clip default experience.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_clip_default_experiences.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClipDefaultExperiences/{id}",
    "description": "Read one App Clip default experience by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appClipDefaultExperiences]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClipDefaultExperiences Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "action",
          "appClip",
          "releaseWithAppStoreVersion",
          "appClipDefaultExperienceLocalizations",
          "appClipAppStoreReviewDetail"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appClip",
          "releaseWithAppStoreVersion",
          "appClipDefaultExperienceLocalizations",
          "appClipAppStoreReviewDetail"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clip_default_experiences.release_with_app_store_version.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClipDefaultExperiences/{id}/releaseWithAppStoreVersion",
    "description": "Read the release with App Store version for an App Clip default experience.",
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
    "name": "app_clip_default_experiences.release_with_app_store_version.set",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appClipDefaultExperiences/{id}/relationships/releaseWithAppStoreVersion",
    "description": "Set the release with App Store version linked to an App Clip default experience.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipDefaultExperienceReleaseWithAppStoreVersionLinkageRequest",
    "risk": "low"
  },
  {
    "name": "app_clip_default_experiences.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appClipDefaultExperiences/{id}",
    "description": "Update an App Clip default experience.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppClipDefaultExperienceUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_clips.app_clip_advanced_experiences.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClips/{id}/appClipAdvancedExperiences",
    "description": "List the App Clip advanced experiences belonging to an App Clip.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[status]",
        "type": "array",
        "description": "filter by attribute 'status'",
        "enum": [
          "RECEIVED",
          "DEACTIVATED",
          "APP_TRANSFER_IN_PROGRESS"
        ]
      },
      {
        "name": "filter[placeStatus]",
        "type": "array",
        "description": "filter by attribute 'placeStatus'",
        "enum": [
          "PENDING",
          "MATCHED",
          "NO_MATCH"
        ]
      },
      {
        "name": "filter[action]",
        "type": "array",
        "description": "filter by attribute 'action'",
        "enum": [
          "OPEN",
          "VIEW",
          "PLAY"
        ]
      },
      {
        "name": "fields[appClipAdvancedExperiences]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClipAdvancedExperiences Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "link",
          "version",
          "status",
          "action",
          "isPoweredBy",
          "place",
          "placeStatus",
          "businessCategory",
          "defaultLanguage",
          "appClip",
          "headerImage",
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
          "appClip",
          "headerImage",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clips.app_clip_default_experiences.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClips/{id}/appClipDefaultExperiences",
    "description": "List the App Clip default experiences belonging to an App Clip.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "exists[releaseWithAppStoreVersion]",
        "type": "boolean",
        "description": "filter by existence or non-existence of related 'releaseWithAppStoreVersion'"
      },
      {
        "name": "fields[appClipDefaultExperiences]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClipDefaultExperiences Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "action",
          "appClip",
          "releaseWithAppStoreVersion",
          "appClipDefaultExperienceLocalizations",
          "appClipAppStoreReviewDetail"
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
          "appClip",
          "releaseWithAppStoreVersion",
          "appClipDefaultExperienceLocalizations",
          "appClipAppStoreReviewDetail"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_clips.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appClips/{id}",
    "description": "Read one App Clip by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appClips]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClips Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "bundleId",
          "app",
          "appClipDefaultExperiences",
          "appClipAdvancedExperiences"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "appClipDefaultExperiences"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_versions.app_clip_default_experience.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/appClipDefaultExperience",
    "description": "Read the App Clip default experience for an App Store version.",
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
          "appClip",
          "releaseWithAppStoreVersion",
          "appClipDefaultExperienceLocalizations",
          "appClipAppStoreReviewDetail"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_clips.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appClips",
    "description": "List the App Clips belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[bundleId]",
        "type": "array",
        "description": "filter by attribute 'bundleId'"
      },
      {
        "name": "fields[appClips]",
        "type": "array",
        "description": "the fields to include for returned resources of type appClips Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "bundleId",
          "app",
          "appClipDefaultExperiences",
          "appClipAdvancedExperiences"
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
          "appClipDefaultExperiences"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_app_clip_invocation_localizations.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaAppClipInvocationLocalizations",
    "description": "Create a beta App Clip invocation localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppClipInvocationLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "beta_app_clip_invocation_localizations.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaAppClipInvocationLocalizations/{id}",
    "description": "Delete a beta App Clip invocation localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_app_clip_invocation_localizations.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaAppClipInvocationLocalizations/{id}",
    "description": "Update a beta App Clip invocation localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppClipInvocationLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "beta_app_clip_invocations.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaAppClipInvocations",
    "description": "Create a beta App Clip invocation.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppClipInvocationCreateRequest",
    "risk": "low"
  },
  {
    "name": "beta_app_clip_invocations.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaAppClipInvocations/{id}",
    "description": "Delete a beta App Clip invocation.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_app_clip_invocations.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppClipInvocations/{id}",
    "description": "Read one beta App Clip invocation by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaAppClipInvocations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppClipInvocations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "url",
          "betaAppClipInvocationLocalizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "betaAppClipInvocationLocalizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_app_clip_invocations.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaAppClipInvocations/{id}",
    "description": "Update a beta App Clip invocation.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppClipInvocationUpdateRequest",
    "risk": "low"
  },
  {
    "name": "build_bundles.app_clip_domain_cache_status.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/buildBundles/{id}/appClipDomainCacheStatus",
    "description": "Read the App Clip domain cache statu for a build bundle.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "build_bundles.app_clip_domain_debug_status.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/buildBundles/{id}/appClipDomainDebugStatus",
    "description": "Read the App Clip domain debug statu for a build bundle.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "build_bundles.beta_app_clip_invocations.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/buildBundles/{id}/betaAppClipInvocations",
    "description": "List the beta App Clip invocations belonging to a build bundle.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaAppClipInvocations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppClipInvocations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "url",
          "betaAppClipInvocationLocalizations"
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
          "betaAppClipInvocationLocalizations"
        ]
      }
    ],
    "hasBody": false
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "AppClipAdvancedExperienceCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipAdvancedExperiences"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "link": {
        "type": "string",
        "format": "uri"
       },
       "action": {
        "type": "string",
        "enum": [
         "OPEN",
         "VIEW",
         "PLAY"
        ]
       },
       "isPoweredBy": {
        "type": "boolean"
       },
       "place": {
        "type": "object",
        "properties": {
         "placeId": {
          "type": "string"
         },
         "names": {
          "type": "array",
          "items": {
           "type": "string"
          }
         },
         "mainAddress": {
          "type": "object",
          "properties": {
           "fullAddress": {
            "type": "string"
           },
           "structuredAddress": {
            "type": "object",
            "properties": {
             "streetAddress": {
              "type": "array",
              "items": {
               "type": "string"
              }
             },
             "floor": {
              "type": "string"
             },
             "neighborhood": {
              "type": "string"
             },
             "locality": {
              "type": "string"
             },
             "stateProvince": {
              "type": "string"
             },
             "postalCode": {
              "type": "string"
             },
             "countryCode": {
              "type": "string"
             }
            },
            "additionalProperties": false
           }
          },
          "additionalProperties": false
         },
         "displayPoint": {
          "type": "object",
          "properties": {
           "coordinates": {
            "type": "object",
            "properties": {
             "latitude": {
              "type": "number"
             },
             "longitude": {
              "type": "number"
             }
            },
            "additionalProperties": false
           },
           "source": {
            "type": "string",
            "enum": [
             "CALCULATED",
             "MANUALLY_PLACED"
            ]
           }
          },
          "additionalProperties": false
         },
         "mapAction": {
          "type": "string",
          "enum": [
           "BUY_TICKETS",
           "VIEW_AVAILABILITY",
           "VIEW_PRICING",
           "HOTEL_BOOK_ROOM",
           "PARKING_RESERVE_PARKING",
           "RESTAURANT_JOIN_WAITLIST",
           "RESTAURANT_ORDER_DELIVERY",
           "RESTAURANT_ORDER_FOOD",
           "RESTAURANT_ORDER_TAKEOUT",
           "RESTAURANT_RESERVATION",
           "SCHEDULE_APPOINTMENT",
           "RESTAURANT_VIEW_MENU",
           "THEATER_NOW_PLAYING",
           "AIRLINE_BOOK_TRAVEL",
           "AIRLINE_CHECK_IN",
           "AIRLINE_FLIGHT_STATUS",
           "APPLY",
           "BOOK",
           "BOOK_ACTIVITIES",
           "BOOK_RIDES",
           "BOOK_TEETIMES",
           "BOOK_TOURS",
           "CAREERS",
           "CHARGE_EV",
           "COUPONS",
           "DONATE",
           "EVENTS",
           "EVENTS_SHOWS",
           "EVENTS_SPORTS",
           "GIFT_CARD",
           "HOTEL_AMENITIES",
           "JOIN",
           "PARKING_AVAILABLE",
           "RESTAURANT_PICKUP",
           "RETAIL_SERVICE_QUOTE",
           "RETAIL_STORE_DELIVERY",
           "RETAIL_STORE_PICKUP",
           "RETAIL_STORE_SHOP",
           "SERVICES",
           "SUPPORT",
           "PAY_TO_PARK"
          ]
         },
         "relationship": {
          "type": "string",
          "enum": [
           "OWNER",
           "AUTHORIZED",
           "OTHER"
          ]
         },
         "phoneNumber": {
          "type": "object",
          "properties": {
           "number": {
            "type": "string"
           },
           "type": {
            "type": "string",
            "enum": [
             "FAX",
             "LANDLINE",
             "MOBILE",
             "TOLLFREE"
            ]
           },
           "intent": {
            "type": "string"
           }
          },
          "additionalProperties": false
         },
         "homePage": {
          "type": "string"
         },
         "categories": {
          "type": "array",
          "items": {
           "type": "string"
          }
         }
        },
        "nullable": true,
        "additionalProperties": false
       },
       "businessCategory": {
        "type": "string",
        "nullable": true,
        "enum": [
         "AUTOMOTIVE",
         "BEAUTY",
         "BIKES",
         "BOOKS",
         "CASINO",
         "EDUCATION",
         "EDUCATION_JAPAN",
         "ENTERTAINMENT",
         "EV_CHARGER",
         "FINANCIAL_USD",
         "FINANCIAL_CNY",
         "FINANCIAL_GBP",
         "FINANCIAL_JPY",
         "FINANCIAL_EUR",
         "FITNESS",
         "FOOD_AND_DRINK",
         "GAS",
         "GROCERY",
         "HEALTH_AND_MEDICAL",
         "HOTEL_AND_TRAVEL",
         "MUSIC",
         "PARKING",
         "PET_SERVICES",
         "PROFESSIONAL_SERVICES",
         "SHOPPING",
         "TICKETING",
         "TRANSIT"
        ]
       },
       "defaultLanguage": {
        "type": "string",
        "enum": [
         "AR",
         "CA",
         "CS",
         "DA",
         "DE",
         "EL",
         "EN",
         "ES",
         "FI",
         "FR",
         "HE",
         "HI",
         "HR",
         "HU",
         "ID",
         "IT",
         "JA",
         "KO",
         "MS",
         "NL",
         "NO",
         "PL",
         "PT",
         "RO",
         "RU",
         "SK",
         "SV",
         "TH",
         "TR",
         "UK",
         "VI",
         "ZH"
        ]
       }
      },
      "required": [
       "defaultLanguage",
       "isPoweredBy",
       "link"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appClip": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClips"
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
       "headerImage": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClipAdvancedExperienceImages"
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
       "localizations": {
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
              "appClipAdvancedExperienceLocalizations"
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
       "appClip",
       "headerImage",
       "localizations"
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
        "appClipAdvancedExperienceLocalizations"
       ]
      },
      "id": {
       "type": "string"
      },
      "attributes": {
       "type": "object",
       "properties": {
        "language": {
         "type": "string",
         "enum": [
          "AR",
          "CA",
          "CS",
          "DA",
          "DE",
          "EL",
          "EN",
          "ES",
          "FI",
          "FR",
          "HE",
          "HI",
          "HR",
          "HU",
          "ID",
          "IT",
          "JA",
          "KO",
          "MS",
          "NL",
          "NO",
          "PL",
          "PT",
          "RO",
          "RU",
          "SK",
          "SV",
          "TH",
          "TR",
          "UK",
          "VI",
          "ZH"
         ]
        },
        "title": {
         "type": "string",
         "nullable": true
        },
        "subtitle": {
         "type": "string",
         "nullable": true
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
 "AppClipAdvancedExperienceUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipAdvancedExperiences"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "action": {
        "type": "string",
        "enum": [
         "OPEN",
         "VIEW",
         "PLAY"
        ]
       },
       "isPoweredBy": {
        "type": "boolean",
        "nullable": true
       },
       "place": {
        "type": "object",
        "properties": {
         "placeId": {
          "type": "string"
         },
         "names": {
          "type": "array",
          "items": {
           "type": "string"
          }
         },
         "mainAddress": {
          "type": "object",
          "properties": {
           "fullAddress": {
            "type": "string"
           },
           "structuredAddress": {
            "type": "object",
            "properties": {
             "streetAddress": {
              "type": "array",
              "items": {
               "type": "string"
              }
             },
             "floor": {
              "type": "string"
             },
             "neighborhood": {
              "type": "string"
             },
             "locality": {
              "type": "string"
             },
             "stateProvince": {
              "type": "string"
             },
             "postalCode": {
              "type": "string"
             },
             "countryCode": {
              "type": "string"
             }
            },
            "additionalProperties": false
           }
          },
          "additionalProperties": false
         },
         "displayPoint": {
          "type": "object",
          "properties": {
           "coordinates": {
            "type": "object",
            "properties": {
             "latitude": {
              "type": "number"
             },
             "longitude": {
              "type": "number"
             }
            },
            "additionalProperties": false
           },
           "source": {
            "type": "string",
            "enum": [
             "CALCULATED",
             "MANUALLY_PLACED"
            ]
           }
          },
          "additionalProperties": false
         },
         "mapAction": {
          "type": "string",
          "enum": [
           "BUY_TICKETS",
           "VIEW_AVAILABILITY",
           "VIEW_PRICING",
           "HOTEL_BOOK_ROOM",
           "PARKING_RESERVE_PARKING",
           "RESTAURANT_JOIN_WAITLIST",
           "RESTAURANT_ORDER_DELIVERY",
           "RESTAURANT_ORDER_FOOD",
           "RESTAURANT_ORDER_TAKEOUT",
           "RESTAURANT_RESERVATION",
           "SCHEDULE_APPOINTMENT",
           "RESTAURANT_VIEW_MENU",
           "THEATER_NOW_PLAYING",
           "AIRLINE_BOOK_TRAVEL",
           "AIRLINE_CHECK_IN",
           "AIRLINE_FLIGHT_STATUS",
           "APPLY",
           "BOOK",
           "BOOK_ACTIVITIES",
           "BOOK_RIDES",
           "BOOK_TEETIMES",
           "BOOK_TOURS",
           "CAREERS",
           "CHARGE_EV",
           "COUPONS",
           "DONATE",
           "EVENTS",
           "EVENTS_SHOWS",
           "EVENTS_SPORTS",
           "GIFT_CARD",
           "HOTEL_AMENITIES",
           "JOIN",
           "PARKING_AVAILABLE",
           "RESTAURANT_PICKUP",
           "RETAIL_SERVICE_QUOTE",
           "RETAIL_STORE_DELIVERY",
           "RETAIL_STORE_PICKUP",
           "RETAIL_STORE_SHOP",
           "SERVICES",
           "SUPPORT",
           "PAY_TO_PARK"
          ]
         },
         "relationship": {
          "type": "string",
          "enum": [
           "OWNER",
           "AUTHORIZED",
           "OTHER"
          ]
         },
         "phoneNumber": {
          "type": "object",
          "properties": {
           "number": {
            "type": "string"
           },
           "type": {
            "type": "string",
            "enum": [
             "FAX",
             "LANDLINE",
             "MOBILE",
             "TOLLFREE"
            ]
           },
           "intent": {
            "type": "string"
           }
          },
          "additionalProperties": false
         },
         "homePage": {
          "type": "string"
         },
         "categories": {
          "type": "array",
          "items": {
           "type": "string"
          }
         }
        },
        "nullable": true,
        "additionalProperties": false
       },
       "businessCategory": {
        "type": "string",
        "nullable": true,
        "enum": [
         "AUTOMOTIVE",
         "BEAUTY",
         "BIKES",
         "BOOKS",
         "CASINO",
         "EDUCATION",
         "EDUCATION_JAPAN",
         "ENTERTAINMENT",
         "EV_CHARGER",
         "FINANCIAL_USD",
         "FINANCIAL_CNY",
         "FINANCIAL_GBP",
         "FINANCIAL_JPY",
         "FINANCIAL_EUR",
         "FITNESS",
         "FOOD_AND_DRINK",
         "GAS",
         "GROCERY",
         "HEALTH_AND_MEDICAL",
         "HOTEL_AND_TRAVEL",
         "MUSIC",
         "PARKING",
         "PET_SERVICES",
         "PROFESSIONAL_SERVICES",
         "SHOPPING",
         "TICKETING",
         "TRANSIT"
        ]
       },
       "defaultLanguage": {
        "type": "string",
        "enum": [
         "AR",
         "CA",
         "CS",
         "DA",
         "DE",
         "EL",
         "EN",
         "ES",
         "FI",
         "FR",
         "HE",
         "HI",
         "HR",
         "HU",
         "ID",
         "IT",
         "JA",
         "KO",
         "MS",
         "NL",
         "NO",
         "PL",
         "PT",
         "RO",
         "RU",
         "SK",
         "SV",
         "TH",
         "TR",
         "UK",
         "VI",
         "ZH"
        ]
       },
       "removed": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appClip": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClips"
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
       "headerImage": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClipAdvancedExperienceImages"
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
       "localizations": {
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
              "appClipAdvancedExperienceLocalizations"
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
        "appClipAdvancedExperienceLocalizations"
       ]
      },
      "id": {
       "type": "string"
      },
      "attributes": {
       "type": "object",
       "properties": {
        "language": {
         "type": "string",
         "enum": [
          "AR",
          "CA",
          "CS",
          "DA",
          "DE",
          "EL",
          "EN",
          "ES",
          "FI",
          "FR",
          "HE",
          "HI",
          "HR",
          "HU",
          "ID",
          "IT",
          "JA",
          "KO",
          "MS",
          "NL",
          "NO",
          "PL",
          "PT",
          "RO",
          "RU",
          "SK",
          "SV",
          "TH",
          "TR",
          "UK",
          "VI",
          "ZH"
         ]
        },
        "title": {
         "type": "string",
         "nullable": true
        },
        "subtitle": {
         "type": "string",
         "nullable": true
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
 "AppClipAppStoreReviewDetailCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipAppStoreReviewDetails"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "invocationUrls": {
        "type": "array",
        "items": {
         "type": "string",
         "format": "uri"
        },
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appClipDefaultExperience": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClipDefaultExperiences"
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
       "appClipDefaultExperience"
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
 "AppClipAppStoreReviewDetailUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipAppStoreReviewDetails"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "invocationUrls": {
        "type": "array",
        "items": {
         "type": "string",
         "format": "uri"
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
 "AppClipDefaultExperienceCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipDefaultExperiences"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "action": {
        "type": "string",
        "enum": [
         "OPEN",
         "VIEW",
         "PLAY"
        ]
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appClip": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClips"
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
       "releaseWithAppStoreVersion": {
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
       "appClipDefaultExperienceTemplate": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClipDefaultExperiences"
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
       "appClip"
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
 "AppClipDefaultExperienceLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipDefaultExperienceLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "locale": {
        "type": "string"
       },
       "subtitle": {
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
       "appClipDefaultExperience": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appClipDefaultExperiences"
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
       "appClipDefaultExperience"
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
 "AppClipDefaultExperienceLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipDefaultExperienceLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "subtitle": {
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
 "AppClipDefaultExperienceReleaseWithAppStoreVersionLinkageRequest": {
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
 "AppClipDefaultExperienceUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appClipDefaultExperiences"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "action": {
        "type": "string",
        "enum": [
         "OPEN",
         "VIEW",
         "PLAY"
        ]
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "releaseWithAppStoreVersion": {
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
 "BetaAppClipInvocationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppClipInvocations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "url": {
        "type": "string",
        "format": "uri"
       }
      },
      "required": [
       "url"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "buildBundle": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "buildBundles"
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
       "betaAppClipInvocationLocalizations": {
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
              "betaAppClipInvocationLocalizations"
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
       "buildBundle",
       "betaAppClipInvocationLocalizations"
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
        "betaAppClipInvocationLocalizations"
       ]
      },
      "id": {
       "type": "string"
      },
      "attributes": {
       "type": "object",
       "properties": {
        "title": {
         "type": "string"
        },
        "locale": {
         "type": "string"
        }
       },
       "required": [
        "locale",
        "title"
       ],
       "additionalProperties": false
      },
      "relationships": {
       "type": "object",
       "properties": {
        "betaAppClipInvocation": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "betaAppClipInvocations"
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
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "BetaAppClipInvocationLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppClipInvocationLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "title": {
        "type": "string"
       },
       "locale": {
        "type": "string"
       }
      },
      "required": [
       "locale",
       "title"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "betaAppClipInvocation": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "betaAppClipInvocations"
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
       "betaAppClipInvocation"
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
 "BetaAppClipInvocationLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppClipInvocationLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "title": {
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
 "BetaAppClipInvocationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppClipInvocations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "url": {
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
 }
};
