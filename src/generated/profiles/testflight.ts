// AUTO-GENERATED — do not edit by hand.
// Profile chunk: testflight (78 operations, 19 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "apps.beta_app_localizations.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/betaAppLocalizations",
    "description": "List the beta app localizations belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaAppLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "feedbackEmail",
          "marketingUrl",
          "privacyPolicyUrl",
          "tvOsPrivacyPolicy",
          "description",
          "locale",
          "app"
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
    "name": "apps.beta_app_review_detail.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/betaAppReviewDetail",
    "description": "Read the beta app review detail for an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "apps.beta_feedback_crash_submissions.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/betaFeedbackCrashSubmissions",
    "description": "List the beta feedback crash submissions belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[deviceModel]",
        "type": "array",
        "description": "filter by attribute 'deviceModel'"
      },
      {
        "name": "filter[osVersion]",
        "type": "array",
        "description": "filter by attribute 'osVersion'"
      },
      {
        "name": "filter[appPlatform]",
        "type": "array",
        "description": "filter by attribute 'appPlatform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[devicePlatform]",
        "type": "array",
        "description": "filter by attribute 'devicePlatform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[build]",
        "type": "array",
        "description": "filter by id(s) of related 'build' Takes a 'build' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[build.preReleaseVersion]",
        "type": "array",
        "description": "filter by id(s) of related 'build.preReleaseVersion' Takes a 'build.preReleaseVersion' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[tester]",
        "type": "array",
        "description": "filter by id(s) of related 'tester' Takes a 'tester' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "createdDate",
          "-createdDate"
        ]
      },
      {
        "name": "fields[betaFeedbackCrashSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaFeedbackCrashSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "createdDate",
          "comment",
          "email",
          "deviceModel",
          "osVersion",
          "locale",
          "timeZone",
          "architecture",
          "connectionType",
          "pairedAppleWatch",
          "appUptimeInMilliseconds",
          "diskBytesAvailable",
          "diskBytesTotal",
          "batteryPercentage",
          "screenWidthInPoints",
          "screenHeightInPoints",
          "appPlatform",
          "devicePlatform",
          "deviceFamily",
          "buildBundleId",
          "crashLog",
          "build",
          "tester"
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
          "build",
          "tester"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.beta_feedback_screenshot_submissions.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/betaFeedbackScreenshotSubmissions",
    "description": "List the beta feedback screenshot submissions belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[deviceModel]",
        "type": "array",
        "description": "filter by attribute 'deviceModel'"
      },
      {
        "name": "filter[osVersion]",
        "type": "array",
        "description": "filter by attribute 'osVersion'"
      },
      {
        "name": "filter[appPlatform]",
        "type": "array",
        "description": "filter by attribute 'appPlatform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[devicePlatform]",
        "type": "array",
        "description": "filter by attribute 'devicePlatform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[build]",
        "type": "array",
        "description": "filter by id(s) of related 'build' Takes a 'build' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[build.preReleaseVersion]",
        "type": "array",
        "description": "filter by id(s) of related 'build.preReleaseVersion' Takes a 'build.preReleaseVersion' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[tester]",
        "type": "array",
        "description": "filter by id(s) of related 'tester' Takes a 'tester' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "createdDate",
          "-createdDate"
        ]
      },
      {
        "name": "fields[betaFeedbackScreenshotSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaFeedbackScreenshotSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "createdDate",
          "comment",
          "email",
          "deviceModel",
          "osVersion",
          "locale",
          "timeZone",
          "architecture",
          "connectionType",
          "pairedAppleWatch",
          "appUptimeInMilliseconds",
          "diskBytesAvailable",
          "diskBytesTotal",
          "batteryPercentage",
          "screenWidthInPoints",
          "screenHeightInPoints",
          "appPlatform",
          "devicePlatform",
          "deviceFamily",
          "buildBundleId",
          "screenshots",
          "build",
          "tester"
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
          "build",
          "tester"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.beta_groups.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/betaGroups",
    "description": "List the beta groups belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaGroups]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaGroups Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "createdDate",
          "isInternalGroup",
          "hasAccessToAllBuilds",
          "publicLinkEnabled",
          "publicLinkId",
          "publicLinkLimitEnabled",
          "publicLinkLimit",
          "publicLink",
          "feedbackEnabled",
          "iosBuildsAvailableForAppleSiliconMac",
          "iosBuildsAvailableForAppleVision",
          "app",
          "builds",
          "betaTesters",
          "betaRecruitmentCriteria",
          "betaRecruitmentCriterionCompatibleBuildCheck"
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
    "name": "apps.beta_license_agreement.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/betaLicenseAgreement",
    "description": "Read the beta license agreement for an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "apps.beta_tester_usages.metrics",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/metrics/betaTesterUsages",
    "description": "Read beta tester usages metrics for an app. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "period",
        "type": "string",
        "description": "the duration of the reporting period",
        "enum": [
          "P7D",
          "P30D",
          "P90D",
          "P365D"
        ]
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "betaTesters"
        ]
      },
      {
        "name": "filter[betaTesters]",
        "type": "string",
        "description": "filter by 'betaTesters' relationship dimension"
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum number of groups to return per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.beta_testers.remove",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/apps/{id}/relationships/betaTesters",
    "description": "Unlink beta testers from an app.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppBetaTestersLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "apps.pre_release_versions.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/preReleaseVersions",
    "description": "List the pre release versions belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[preReleaseVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type preReleaseVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "platform",
          "builds",
          "app"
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
    "name": "beta_app_localizations.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaAppLocalizations",
    "description": "Create a beta app localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "beta_app_localizations.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaAppLocalizations/{id}",
    "description": "Delete a beta app localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_app_localizations.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppLocalizations/{id}",
    "description": "Read one beta app localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaAppLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "feedbackEmail",
          "marketingUrl",
          "privacyPolicyUrl",
          "tvOsPrivacyPolicy",
          "description",
          "locale",
          "app"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_app_localizations.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppLocalizations",
    "description": "List beta app localizations.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[locale]",
        "type": "array",
        "description": "filter by attribute 'locale'"
      },
      {
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list."
      },
      {
        "name": "fields[betaAppLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "feedbackEmail",
          "marketingUrl",
          "privacyPolicyUrl",
          "tvOsPrivacyPolicy",
          "description",
          "locale",
          "app"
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
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_app_localizations.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaAppLocalizations/{id}",
    "description": "Update a beta app localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "beta_app_review_details.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppReviewDetails/{id}",
    "description": "Read one beta app review detail by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaAppReviewDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppReviewDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "contactFirstName",
          "contactLastName",
          "contactPhone",
          "contactEmail",
          "demoAccountName",
          "demoAccountPassword",
          "demoAccountRequired",
          "notes",
          "app"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_app_review_details.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppReviewDetails",
    "description": "List beta app review details.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list.",
        "required": true
      },
      {
        "name": "fields[betaAppReviewDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppReviewDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "contactFirstName",
          "contactLastName",
          "contactPhone",
          "contactEmail",
          "demoAccountName",
          "demoAccountPassword",
          "demoAccountRequired",
          "notes",
          "app"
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
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_app_review_details.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaAppReviewDetails/{id}",
    "description": "Update a beta app review detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppReviewDetailUpdateRequest",
    "risk": "low"
  },
  {
    "name": "beta_app_review_submissions.build.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppReviewSubmissions/{id}/build",
    "description": "Read the build for a beta app review submission.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "beta_app_review_submissions.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaAppReviewSubmissions",
    "description": "Create a beta app review submission.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaAppReviewSubmissionCreateRequest",
    "risk": "release"
  },
  {
    "name": "beta_app_review_submissions.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppReviewSubmissions/{id}",
    "description": "Read one beta app review submission by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaAppReviewSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppReviewSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "betaReviewState",
          "submittedDate",
          "build"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "build"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_app_review_submissions.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaAppReviewSubmissions",
    "description": "List beta app review submissions.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[betaReviewState]",
        "type": "array",
        "description": "filter by attribute 'betaReviewState'",
        "enum": [
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "REJECTED",
          "APPROVED"
        ]
      },
      {
        "name": "filter[build]",
        "type": "array",
        "description": "filter by id(s) of related 'build' Takes a 'build' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error.",
        "required": true
      },
      {
        "name": "fields[betaAppReviewSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaAppReviewSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "betaReviewState",
          "submittedDate",
          "build"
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
          "build"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_build_localizations.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaBuildLocalizations",
    "description": "Create a beta build localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaBuildLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "beta_build_localizations.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaBuildLocalizations/{id}",
    "description": "Delete a beta build localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_build_localizations.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaBuildLocalizations/{id}",
    "description": "Read one beta build localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaBuildLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaBuildLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "whatsNew",
          "locale",
          "build"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "build"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_build_localizations.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaBuildLocalizations",
    "description": "List beta build localizations.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[locale]",
        "type": "array",
        "description": "filter by attribute 'locale'"
      },
      {
        "name": "filter[build]",
        "type": "array",
        "description": "filter by id(s) of related 'build' Takes a 'build' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "fields[betaBuildLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaBuildLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "whatsNew",
          "locale",
          "build"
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
          "build"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_build_localizations.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaBuildLocalizations/{id}",
    "description": "Set the tester-facing \"what to test\" notes for a TestFlight build in one language.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaBuildLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "beta_crash_logs.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaCrashLogs/{id}",
    "description": "Read one beta crash log by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaCrashLogs]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaCrashLogs Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "logText"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_feedback_crash_submissions.crash_log.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaFeedbackCrashSubmissions/{id}/crashLog",
    "description": "Read the crash log for a beta feedback crash submission.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "beta_feedback_crash_submissions.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaFeedbackCrashSubmissions/{id}",
    "description": "Delete a beta feedback crash submission.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_feedback_crash_submissions.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaFeedbackCrashSubmissions/{id}",
    "description": "Read one beta feedback crash submission by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaFeedbackCrashSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaFeedbackCrashSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "createdDate",
          "comment",
          "email",
          "deviceModel",
          "osVersion",
          "locale",
          "timeZone",
          "architecture",
          "connectionType",
          "pairedAppleWatch",
          "appUptimeInMilliseconds",
          "diskBytesAvailable",
          "diskBytesTotal",
          "batteryPercentage",
          "screenWidthInPoints",
          "screenHeightInPoints",
          "appPlatform",
          "devicePlatform",
          "deviceFamily",
          "buildBundleId",
          "crashLog",
          "build",
          "tester"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "build",
          "tester"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_feedback_screenshot_submissions.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaFeedbackScreenshotSubmissions/{id}",
    "description": "Delete a beta feedback screenshot submission.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_feedback_screenshot_submissions.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaFeedbackScreenshotSubmissions/{id}",
    "description": "Read one beta feedback screenshot submission by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaFeedbackScreenshotSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaFeedbackScreenshotSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "createdDate",
          "comment",
          "email",
          "deviceModel",
          "osVersion",
          "locale",
          "timeZone",
          "architecture",
          "connectionType",
          "pairedAppleWatch",
          "appUptimeInMilliseconds",
          "diskBytesAvailable",
          "diskBytesTotal",
          "batteryPercentage",
          "screenWidthInPoints",
          "screenHeightInPoints",
          "appPlatform",
          "devicePlatform",
          "deviceFamily",
          "buildBundleId",
          "screenshots",
          "build",
          "tester"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "build",
          "tester"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_groups.beta_recruitment_criteria.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups/{id}/betaRecruitmentCriteria",
    "description": "Read the beta recruitment criteria for a beta group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaRecruitmentCriteria]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaRecruitmentCriteria Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "lastModifiedDate",
          "deviceFamilyOsVersionFilters"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_groups.beta_recruitment_criterion_compatible_build_check.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups/{id}/betaRecruitmentCriterionCompatibleBuildCheck",
    "description": "Read the beta recruitment criterion compatible build check for a beta group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "beta_groups.beta_tester_usages.metrics",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups/{id}/metrics/betaTesterUsages",
    "description": "Read beta tester usages metrics for a beta group. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "period",
        "type": "string",
        "description": "the duration of the reporting period",
        "enum": [
          "P7D",
          "P30D",
          "P90D",
          "P365D"
        ]
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "betaTesters"
        ]
      },
      {
        "name": "filter[betaTesters]",
        "type": "string",
        "description": "filter by 'betaTesters' relationship dimension"
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum number of groups to return per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_groups.beta_testers.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups/{id}/betaTesters",
    "description": "List the beta testers belonging to a beta group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaTesters]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaTesters Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "firstName",
          "lastName",
          "email",
          "inviteType",
          "state",
          "appDevices",
          "apps",
          "betaGroups",
          "builds"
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
    "name": "beta_groups.builds.add",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaGroups/{id}/relationships/builds",
    "description": "Distribute a build to a TestFlight beta group so its testers can install it.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaGroupBuildsLinkagesRequest",
    "risk": "low"
  },
  {
    "name": "beta_groups.builds.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups/{id}/builds",
    "description": "List the builds belonging to a beta group.",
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
    "name": "beta_groups.builds.remove",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaGroups/{id}/relationships/builds",
    "description": "Unlink builds from a beta group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaGroupBuildsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "beta_groups.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaGroups",
    "description": "Make a TestFlight group to organise testers — an internal one for the team, or an external one Apple reviews before it can receive builds.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaGroupCreateRequest",
    "risk": "low"
  },
  {
    "name": "beta_groups.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaGroups/{id}",
    "description": "Delete a beta group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_groups.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups/{id}",
    "description": "Read one beta group by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaGroups]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaGroups Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "createdDate",
          "isInternalGroup",
          "hasAccessToAllBuilds",
          "publicLinkEnabled",
          "publicLinkId",
          "publicLinkLimitEnabled",
          "publicLinkLimit",
          "publicLink",
          "feedbackEnabled",
          "iosBuildsAvailableForAppleSiliconMac",
          "iosBuildsAvailableForAppleVision",
          "app",
          "builds",
          "betaTesters",
          "betaRecruitmentCriteria",
          "betaRecruitmentCriterionCompatibleBuildCheck"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "builds",
          "betaTesters",
          "betaRecruitmentCriteria"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_groups.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups",
    "description": "List beta groups.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[isInternalGroup]",
        "type": "array",
        "description": "filter by attribute 'isInternalGroup'"
      },
      {
        "name": "filter[publicLinkEnabled]",
        "type": "array",
        "description": "filter by attribute 'publicLinkEnabled'"
      },
      {
        "name": "filter[publicLinkLimitEnabled]",
        "type": "array",
        "description": "filter by attribute 'publicLinkLimitEnabled'"
      },
      {
        "name": "filter[publicLink]",
        "type": "array",
        "description": "filter by attribute 'publicLink'"
      },
      {
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list."
      },
      {
        "name": "filter[builds]",
        "type": "array",
        "description": "filter by id(s) of related 'builds' Takes a 'builds' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "name",
          "-name",
          "createdDate",
          "-createdDate",
          "publicLinkEnabled",
          "-publicLinkEnabled",
          "publicLinkLimit",
          "-publicLinkLimit"
        ]
      },
      {
        "name": "fields[betaGroups]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaGroups Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "createdDate",
          "isInternalGroup",
          "hasAccessToAllBuilds",
          "publicLinkEnabled",
          "publicLinkId",
          "publicLinkLimitEnabled",
          "publicLinkLimit",
          "publicLink",
          "feedbackEnabled",
          "iosBuildsAvailableForAppleSiliconMac",
          "iosBuildsAvailableForAppleVision",
          "app",
          "builds",
          "betaTesters",
          "betaRecruitmentCriteria",
          "betaRecruitmentCriterionCompatibleBuildCheck"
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
          "builds",
          "betaTesters",
          "betaRecruitmentCriteria"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_groups.public_link_usages.metrics",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaGroups/{id}/metrics/publicLinkUsages",
    "description": "Read public link usages metrics for a beta group. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum number of groups to return per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_groups.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaGroups/{id}",
    "description": "Update a beta group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaGroupUpdateRequest",
    "risk": "low"
  },
  {
    "name": "beta_license_agreements.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaLicenseAgreements/{id}",
    "description": "Read one beta license agreement by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaLicenseAgreements]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaLicenseAgreements Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "agreementText",
          "app"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_license_agreements.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaLicenseAgreements",
    "description": "List beta license agreements.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list."
      },
      {
        "name": "fields[betaLicenseAgreements]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaLicenseAgreements Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "agreementText",
          "app"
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
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_license_agreements.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaLicenseAgreements/{id}",
    "description": "Update a beta license agreement.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaLicenseAgreementUpdateRequest",
    "risk": "low"
  },
  {
    "name": "beta_recruitment_criteria.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaRecruitmentCriteria",
    "description": "Create a beta recruitment criteria.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaRecruitmentCriterionCreateRequest",
    "risk": "low"
  },
  {
    "name": "beta_recruitment_criteria.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaRecruitmentCriteria/{id}",
    "description": "Delete a beta recruitment criteria.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_recruitment_criteria.update",
    "domain": "testflight",
    "method": "PATCH",
    "path": "/v1/betaRecruitmentCriteria/{id}",
    "description": "Update a beta recruitment criteria.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaRecruitmentCriterionUpdateRequest",
    "risk": "low"
  },
  {
    "name": "beta_recruitment_criterion_options.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaRecruitmentCriterionOptions",
    "description": "List beta recruitment criterion options.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[betaRecruitmentCriterionOptions]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaRecruitmentCriterionOptions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "deviceFamilyOsVersions"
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
    "name": "beta_tester_invitations.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaTesterInvitations",
    "description": "Re-send a TestFlight invitation email to a tester who has not accepted yet.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaTesterInvitationCreateRequest",
    "risk": "low"
  },
  {
    "name": "beta_testers.apps.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaTesters/{id}/apps",
    "description": "List the apps belonging to a beta tester.",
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
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_testers.beta_groups.add",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaTesters/{id}/relationships/betaGroups",
    "description": "Link beta groups to a beta tester.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaTesterBetaGroupsLinkagesRequest",
    "risk": "low"
  },
  {
    "name": "beta_testers.beta_groups.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaTesters/{id}/betaGroups",
    "description": "List the beta groups belonging to a beta tester.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaGroups]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaGroups Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "createdDate",
          "isInternalGroup",
          "hasAccessToAllBuilds",
          "publicLinkEnabled",
          "publicLinkId",
          "publicLinkLimitEnabled",
          "publicLinkLimit",
          "publicLink",
          "feedbackEnabled",
          "iosBuildsAvailableForAppleSiliconMac",
          "iosBuildsAvailableForAppleVision",
          "app",
          "builds",
          "betaTesters",
          "betaRecruitmentCriteria",
          "betaRecruitmentCriterionCompatibleBuildCheck"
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
    "name": "beta_testers.beta_groups.remove",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaTesters/{id}/relationships/betaGroups",
    "description": "Unlink beta groups from a beta tester.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaTesterBetaGroupsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "beta_testers.beta_tester_usages.metrics",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaTesters/{id}/metrics/betaTesterUsages",
    "description": "Read beta tester usages metrics for a beta tester. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "period",
        "type": "string",
        "description": "the duration of the reporting period",
        "enum": [
          "P7D",
          "P30D",
          "P90D",
          "P365D"
        ]
      },
      {
        "name": "filter[apps]",
        "type": "string",
        "description": "filter by 'apps' relationship dimension",
        "required": true
      },
      {
        "name": "limit",
        "type": "number",
        "description": "maximum number of groups to return per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_testers.builds.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaTesters/{id}/builds",
    "description": "List the builds belonging to a beta tester.",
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
    "name": "beta_testers.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/betaTesters",
    "description": "Invite a new TestFlight tester by email and add them to one or more beta groups.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BetaTesterCreateRequest",
    "risk": "low"
  },
  {
    "name": "beta_testers.delete",
    "domain": "testflight",
    "method": "DELETE",
    "path": "/v1/betaTesters/{id}",
    "description": "Remove a TestFlight tester from your account entirely, so they lose access to every build and group. Removing them from one group is a different call.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "beta_testers.get",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaTesters/{id}",
    "description": "Read one beta tester by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaTesters]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaTesters Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "firstName",
          "lastName",
          "email",
          "inviteType",
          "state",
          "appDevices",
          "apps",
          "betaGroups",
          "builds"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "apps",
          "betaGroups",
          "builds"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "beta_testers.list",
    "domain": "testflight",
    "method": "GET",
    "path": "/v1/betaTesters",
    "description": "List beta testers.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[firstName]",
        "type": "array",
        "description": "filter by attribute 'firstName'"
      },
      {
        "name": "filter[lastName]",
        "type": "array",
        "description": "filter by attribute 'lastName'"
      },
      {
        "name": "filter[email]",
        "type": "array",
        "description": "filter by attribute 'email'"
      },
      {
        "name": "filter[inviteType]",
        "type": "array",
        "description": "filter by attribute 'inviteType'",
        "enum": [
          "EMAIL",
          "PUBLIC_LINK"
        ]
      },
      {
        "name": "filter[apps]",
        "type": "array",
        "description": "filter by id(s) of related 'apps' Takes a 'apps' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[betaGroups]",
        "type": "array",
        "description": "filter by id(s) of related 'betaGroups' Takes a 'betaGroups' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[builds]",
        "type": "array",
        "description": "filter by id(s) of related 'builds' Takes a 'builds' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "firstName",
          "-firstName",
          "lastName",
          "-lastName",
          "email",
          "-email",
          "inviteType",
          "-inviteType",
          "state",
          "-state"
        ]
      },
      {
        "name": "fields[betaTesters]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaTesters Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "firstName",
          "lastName",
          "email",
          "inviteType",
          "state",
          "appDevices",
          "apps",
          "betaGroups",
          "builds"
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
          "apps",
          "betaGroups",
          "builds"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "build_beta_details.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/buildBetaDetails/{id}",
    "description": "Read one build beta detail by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[buildBetaDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type buildBetaDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "autoNotifyEnabled",
          "internalBuildState",
          "externalBuildState",
          "build"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "build"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "build_beta_details.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/buildBetaDetails",
    "description": "List the TestFlight state of builds: whether external testing is available and how the build was distributed. This is the beta side of a build — build attributes themselves come from builds__list.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[build]",
        "type": "array",
        "description": "filter by id(s) of related 'build' Takes a 'build' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "fields[buildBetaDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type buildBetaDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "autoNotifyEnabled",
          "internalBuildState",
          "externalBuildState",
          "build"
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
          "build"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "build_beta_details.update",
    "domain": "builds",
    "method": "PATCH",
    "path": "/v1/buildBetaDetails/{id}",
    "description": "Update a build beta detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BuildBetaDetailUpdateRequest",
    "risk": "low"
  },
  {
    "name": "build_beta_notifications.create",
    "domain": "testflight",
    "method": "POST",
    "path": "/v1/buildBetaNotifications",
    "description": "Create a build beta notification.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BuildBetaNotificationCreateRequest",
    "risk": "low"
  },
  {
    "name": "builds.beta_app_review_submission.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/betaAppReviewSubmission",
    "description": "Read the beta app review submission for a build.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "builds.beta_build_localizations.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/betaBuildLocalizations",
    "description": "List the beta build localizations belonging to a build.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[betaBuildLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type betaBuildLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "whatsNew",
          "locale",
          "build"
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
    "name": "builds.beta_build_usages.metrics",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/metrics/betaBuildUsages",
    "description": "Read beta build usages metrics for a build. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "limit",
        "type": "number",
        "description": "maximum number of groups to return per page"
      }
    ],
    "hasBody": false
  },
  {
    "name": "builds.build_beta_detail.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/buildBetaDetail",
    "description": "Read the build beta detail for a build.",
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
          "build"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "builds.individual_testers.add",
    "domain": "builds",
    "method": "POST",
    "path": "/v1/builds/{id}/relationships/individualTesters",
    "description": "Link individual testers to a build.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BuildIndividualTestersLinkagesRequest",
    "risk": "low"
  },
  {
    "name": "builds.individual_testers.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/individualTesters",
    "description": "List the individual testers belonging to a build.",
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
    "name": "builds.individual_testers.remove",
    "domain": "builds",
    "method": "DELETE",
    "path": "/v1/builds/{id}/relationships/individualTesters",
    "description": "Unlink individual testers from a build.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BuildIndividualTestersLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "builds.pre_release_version.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/preReleaseVersion",
    "description": "Read the pre release version for a build.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "pre_release_versions.builds.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/preReleaseVersions/{id}/builds",
    "description": "List the builds belonging to a pre release version.",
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
    "name": "pre_release_versions.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/preReleaseVersions/{id}",
    "description": "Read one pre release version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[preReleaseVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type preReleaseVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "platform",
          "builds",
          "app"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "builds",
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "pre_release_versions.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/preReleaseVersions",
    "description": "List the version numbers builds were uploaded under (e.g. 2.4), across all apps. These are TestFlight train numbers, not App Store versions — for what customers see, use app_store_versions.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[builds.buildAudienceType]",
        "type": "array",
        "description": "filter by attribute 'builds.buildAudienceType'",
        "enum": [
          "INTERNAL_ONLY",
          "APP_STORE_ELIGIBLE"
        ]
      },
      {
        "name": "filter[builds.expired]",
        "type": "array",
        "description": "filter by attribute 'builds.expired'"
      },
      {
        "name": "filter[builds.processingState]",
        "type": "array",
        "description": "filter by attribute 'builds.processingState'",
        "enum": [
          "PROCESSING",
          "FAILED",
          "INVALID",
          "VALID"
        ]
      },
      {
        "name": "filter[builds.version]",
        "type": "array",
        "description": "filter by attribute 'builds.version'"
      },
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
        "name": "filter[version]",
        "type": "array",
        "description": "filter by attribute 'version'"
      },
      {
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list."
      },
      {
        "name": "filter[builds]",
        "type": "array",
        "description": "filter by id(s) of related 'builds' Takes a 'builds' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "version",
          "-version"
        ]
      },
      {
        "name": "fields[preReleaseVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type preReleaseVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "platform",
          "builds",
          "app"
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
          "builds",
          "app"
        ]
      }
    ],
    "hasBody": false
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "AppBetaTestersLinkagesRequest": {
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
        "betaTesters"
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
 "BetaAppLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "feedbackEmail": {
        "type": "string",
        "nullable": true
       },
       "marketingUrl": {
        "type": "string",
        "nullable": true
       },
       "privacyPolicyUrl": {
        "type": "string",
        "nullable": true
       },
       "tvOsPrivacyPolicy": {
        "type": "string",
        "nullable": true
       },
       "description": {
        "type": "string",
        "nullable": true
       },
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
 "BetaAppLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "feedbackEmail": {
        "type": "string",
        "nullable": true
       },
       "marketingUrl": {
        "type": "string",
        "nullable": true
       },
       "privacyPolicyUrl": {
        "type": "string",
        "nullable": true
       },
       "tvOsPrivacyPolicy": {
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
 "BetaAppReviewDetailUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppReviewDetails"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "contactFirstName": {
        "type": "string",
        "nullable": true
       },
       "contactLastName": {
        "type": "string",
        "nullable": true
       },
       "contactPhone": {
        "type": "string",
        "nullable": true
       },
       "contactEmail": {
        "type": "string",
        "nullable": true
       },
       "demoAccountName": {
        "type": "string",
        "nullable": true
       },
       "demoAccountPassword": {
        "type": "string",
        "nullable": true
       },
       "demoAccountRequired": {
        "type": "boolean",
        "nullable": true
       },
       "notes": {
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
 "BetaAppReviewSubmissionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaAppReviewSubmissions"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "build": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "builds"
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
       "build"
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
 "BetaBuildLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaBuildLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "whatsNew": {
        "type": "string",
        "nullable": true
       },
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
       "build": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "builds"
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
       "build"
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
 "BetaBuildLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaBuildLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "whatsNew": {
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
 "BetaGroupBuildsLinkagesRequest": {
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
        "builds"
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
 "BetaGroupCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaGroups"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "isInternalGroup": {
        "type": "boolean",
        "nullable": true
       },
       "hasAccessToAllBuilds": {
        "type": "boolean",
        "nullable": true
       },
       "publicLinkEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "publicLinkLimitEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "publicLinkLimit": {
        "type": "integer",
        "nullable": true
       },
       "feedbackEnabled": {
        "type": "boolean",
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
       "builds": {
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
              "builds"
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
       "betaTesters": {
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
              "betaTesters"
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
 "BetaGroupUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaGroups"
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
       "publicLinkEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "publicLinkLimitEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "publicLinkLimit": {
        "type": "integer",
        "nullable": true
       },
       "feedbackEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "iosBuildsAvailableForAppleSiliconMac": {
        "type": "boolean",
        "nullable": true
       },
       "iosBuildsAvailableForAppleVision": {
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
 "BetaLicenseAgreementUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaLicenseAgreements"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "agreementText": {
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
 "BetaRecruitmentCriterionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaRecruitmentCriteria"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "deviceFamilyOsVersionFilters": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "deviceFamily": {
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
          "minimumOsInclusive": {
           "type": "string"
          },
          "maximumOsInclusive": {
           "type": "string"
          }
         },
         "additionalProperties": false
        }
       }
      },
      "required": [
       "deviceFamilyOsVersionFilters"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "betaGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "betaGroups"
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
       "betaGroup"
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
 "BetaRecruitmentCriterionUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaRecruitmentCriteria"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "deviceFamilyOsVersionFilters": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "deviceFamily": {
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
          "minimumOsInclusive": {
           "type": "string"
          },
          "maximumOsInclusive": {
           "type": "string"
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
 "BetaTesterBetaGroupsLinkagesRequest": {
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
        "betaGroups"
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
 "BetaTesterCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaTesters"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "firstName": {
        "type": "string",
        "nullable": true
       },
       "lastName": {
        "type": "string",
        "nullable": true
       },
       "email": {
        "type": "string",
        "format": "email"
       }
      },
      "required": [
       "email"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "betaGroups": {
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
              "betaGroups"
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
       "builds": {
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
              "builds"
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
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "BetaTesterInvitationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "betaTesterInvitations"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "betaTester": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "betaTesters"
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
        "deprecated": true,
        "additionalProperties": false
       },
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
 "BuildBetaDetailUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "buildBetaDetails"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "autoNotifyEnabled": {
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
 "BuildBetaNotificationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "buildBetaNotifications"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "build": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "builds"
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
       "build"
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
 "BuildIndividualTestersLinkagesRequest": {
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
        "betaTesters"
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
};
