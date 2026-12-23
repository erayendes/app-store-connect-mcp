// AUTO-GENERATED — do not edit by hand.
// Profile chunk: xcode-cloud (42 operations, 3 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "apps.ci_product.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/ciProduct",
    "description": "Read the Xcode Cloud product for an app.",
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
          "bundleId",
          "primaryRepositories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_artifacts.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciArtifacts/{id}",
    "description": "Read one Xcode Cloud artifact by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciArtifacts]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciArtifacts Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "fileType",
          "fileName",
          "fileSize",
          "downloadUrl"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_build_actions.artifacts.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildActions/{id}/artifacts",
    "description": "List the artifacts belonging to an Xcode Cloud build action.",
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
    "name": "ci_build_actions.build_run.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildActions/{id}/buildRun",
    "description": "Read the build run for an Xcode Cloud build action.",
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
          "builds",
          "workflow",
          "product",
          "sourceBranchOrTag",
          "destinationBranch",
          "pullRequest"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_build_actions.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildActions/{id}",
    "description": "Read one Xcode Cloud build action by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciBuildActions]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciBuildActions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "actionType",
          "startedDate",
          "finishedDate",
          "issueCounts",
          "executionProgress",
          "completionStatus",
          "isRequiredToPass",
          "buildRun",
          "artifacts",
          "issues",
          "testResults"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "buildRun"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_build_actions.issues.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildActions/{id}/issues",
    "description": "List the issues belonging to an Xcode Cloud build action.",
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
    "name": "ci_build_actions.test_results.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildActions/{id}/testResults",
    "description": "List the test results belonging to an Xcode Cloud build action.",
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
    "name": "ci_build_runs.actions.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildRuns/{id}/actions",
    "description": "List the actions belonging to an Xcode Cloud build run.",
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
          "buildRun"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_build_runs.builds.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildRuns/{id}/builds",
    "description": "List the builds belonging to an Xcode Cloud build run.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[version]",
        "type": "array",
        "description": "filter by attribute 'version'"
      },
      {
        "name": "filter[expired]",
        "type": "array",
        "description": "filter by attribute 'expired'"
      },
      {
        "name": "filter[processingState]",
        "type": "array",
        "description": "filter by attribute 'processingState'",
        "enum": [
          "PROCESSING",
          "FAILED",
          "INVALID",
          "VALID"
        ]
      },
      {
        "name": "filter[betaAppReviewSubmission.betaReviewState]",
        "type": "array",
        "description": "filter by attribute 'betaAppReviewSubmission.betaReviewState'",
        "enum": [
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "REJECTED",
          "APPROVED"
        ]
      },
      {
        "name": "filter[usesNonExemptEncryption]",
        "type": "array",
        "description": "filter by attribute 'usesNonExemptEncryption'"
      },
      {
        "name": "filter[preReleaseVersion.version]",
        "type": "array",
        "description": "filter by attribute 'preReleaseVersion.version'"
      },
      {
        "name": "filter[preReleaseVersion.platform]",
        "type": "array",
        "description": "filter by attribute 'preReleaseVersion.platform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "filter[buildAudienceType]",
        "type": "array",
        "description": "filter by attribute 'buildAudienceType'",
        "enum": [
          "INTERNAL_ONLY",
          "APP_STORE_ELIGIBLE"
        ]
      },
      {
        "name": "filter[preReleaseVersion]",
        "type": "array",
        "description": "filter by id(s) of related 'preReleaseVersion' Takes a 'preReleaseVersion' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list."
      },
      {
        "name": "filter[betaGroups]",
        "type": "array",
        "description": "filter by id(s) of related 'betaGroups' Takes a 'betaGroups' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[appStoreVersion]",
        "type": "array",
        "description": "filter by id(s) of related 'appStoreVersion' Takes a 'appStoreVersion' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "exists[usesNonExemptEncryption]",
        "type": "boolean",
        "description": "filter by attribute 'usesNonExemptEncryption'"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "version",
          "-version",
          "uploadedDate",
          "-uploadedDate",
          "preReleaseVersion",
          "-preReleaseVersion"
        ]
      },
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
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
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
          "buildUpload"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_build_runs.create",
    "domain": "xcode_cloud",
    "method": "POST",
    "path": "/v1/ciBuildRuns",
    "description": "Start an Xcode Cloud build for a workflow, optionally targeting a specific branch, tag or pull request.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "CiBuildRunCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "ci_build_runs.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciBuildRuns/{id}",
    "description": "Read one Xcode Cloud build run by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciBuildRuns]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciBuildRuns Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "number",
          "createdDate",
          "startedDate",
          "finishedDate",
          "sourceCommit",
          "destinationCommit",
          "isPullRequestBuild",
          "issueCounts",
          "executionProgress",
          "completionStatus",
          "startReason",
          "cancelReason",
          "builds",
          "workflow",
          "product",
          "sourceBranchOrTag",
          "destinationBranch",
          "actions",
          "pullRequest"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "builds",
          "workflow",
          "product",
          "sourceBranchOrTag",
          "destinationBranch",
          "pullRequest"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_issues.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciIssues/{id}",
    "description": "Read one Xcode Cloud issue by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciIssues]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciIssues Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "issueType",
          "message",
          "fileSource",
          "category"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_mac_os_versions.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciMacOsVersions/{id}",
    "description": "Read one Xcode Cloud mac os version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciMacOsVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciMacOsVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "name",
          "xcodeVersions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "xcodeVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_mac_os_versions.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciMacOsVersions",
    "description": "List Xcode Cloud mac os versions.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[ciMacOsVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciMacOsVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "name",
          "xcodeVersions"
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
          "xcodeVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_mac_os_versions.xcode_versions.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciMacOsVersions/{id}/xcodeVersions",
    "description": "List the Xcode versions belonging to an Xcode Cloud mac os version.",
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
          "macOsVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_products.additional_repositories.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciProducts/{id}/additionalRepositories",
    "description": "List the additional repositories belonging to an Xcode Cloud product.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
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
          "scmProvider",
          "defaultBranch"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_products.app.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciProducts/{id}/app",
    "description": "Read the app for an Xcode Cloud product.",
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
    "name": "ci_products.build_runs.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciProducts/{id}/buildRuns",
    "description": "List the build runs belonging to an Xcode Cloud product.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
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
          "number",
          "-number"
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
          "workflow",
          "product",
          "sourceBranchOrTag",
          "destinationBranch",
          "pullRequest"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_products.delete",
    "domain": "xcode_cloud",
    "method": "DELETE",
    "path": "/v1/ciProducts/{id}",
    "description": "Delete an Xcode Cloud product.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "ci_products.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciProducts/{id}",
    "description": "Read one Xcode Cloud product by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciProducts]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciProducts Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "createdDate",
          "productType",
          "app",
          "bundleId",
          "workflows",
          "primaryRepositories",
          "additionalRepositories",
          "buildRuns"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "bundleId",
          "primaryRepositories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_products.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciProducts",
    "description": "List Xcode Cloud products.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[productType]",
        "type": "array",
        "description": "filter by attribute 'productType'",
        "enum": [
          "APP",
          "FRAMEWORK"
        ]
      },
      {
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list."
      },
      {
        "name": "fields[ciProducts]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciProducts Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "createdDate",
          "productType",
          "app",
          "bundleId",
          "workflows",
          "primaryRepositories",
          "additionalRepositories",
          "buildRuns"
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
          "bundleId",
          "primaryRepositories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_products.primary_repositories.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciProducts/{id}/primaryRepositories",
    "description": "List the primary repositories belonging to an Xcode Cloud product.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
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
          "scmProvider",
          "defaultBranch"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_products.workflows.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciProducts/{id}/workflows",
    "description": "List the workflows belonging to an Xcode Cloud product.",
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
          "product",
          "repository",
          "xcodeVersion",
          "macOsVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_test_results.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciTestResults/{id}",
    "description": "Read one Xcode Cloud test result by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciTestResults]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciTestResults Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "className",
          "name",
          "status",
          "fileSource",
          "message",
          "destinationTestResults"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_workflows.build_runs.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciWorkflows/{id}/buildRuns",
    "description": "List the Xcode Cloud builds a workflow has run, newest first, with how each one ended.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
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
          "number",
          "-number"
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
          "workflow",
          "product",
          "sourceBranchOrTag",
          "destinationBranch",
          "pullRequest"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_workflows.create",
    "domain": "xcode_cloud",
    "method": "POST",
    "path": "/v1/ciWorkflows",
    "description": "Set up an Xcode Cloud workflow — what starts a build, which actions it runs (build, test, archive) and where it goes afterwards.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "CiWorkflowCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "ci_workflows.delete",
    "domain": "xcode_cloud",
    "method": "DELETE",
    "path": "/v1/ciWorkflows/{id}",
    "description": "Delete an Xcode Cloud workflow.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "ci_workflows.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciWorkflows/{id}",
    "description": "Read one Xcode Cloud workflow by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciWorkflows]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciWorkflows Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "description",
          "branchStartCondition",
          "tagStartCondition",
          "pullRequestStartCondition",
          "scheduledStartCondition",
          "manualBranchStartCondition",
          "manualTagStartCondition",
          "manualPullRequestStartCondition",
          "actions",
          "isEnabled",
          "isLockedForEditing",
          "clean",
          "containerFilePath",
          "lastModifiedDate",
          "product",
          "repository",
          "xcodeVersion",
          "macOsVersion",
          "buildRuns"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "product",
          "repository",
          "xcodeVersion",
          "macOsVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_workflows.repository.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciWorkflows/{id}/repository",
    "description": "Read the repository for an Xcode Cloud workflow.",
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
          "scmProvider",
          "defaultBranch"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_workflows.update",
    "domain": "xcode_cloud",
    "method": "PATCH",
    "path": "/v1/ciWorkflows/{id}",
    "description": "Update an Xcode Cloud workflow.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "CiWorkflowUpdateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "ci_xcode_versions.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciXcodeVersions/{id}",
    "description": "Read one Xcode Cloud Xcode version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[ciXcodeVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciXcodeVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "name",
          "testDestinations",
          "macOsVersions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "macOsVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_xcode_versions.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciXcodeVersions",
    "description": "List Xcode Cloud Xcode versions.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[ciXcodeVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type ciXcodeVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "name",
          "testDestinations",
          "macOsVersions"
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
          "macOsVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "ci_xcode_versions.mac_os_versions.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/ciXcodeVersions/{id}/macOsVersions",
    "description": "List the mac os versions belonging to an Xcode Cloud Xcode version.",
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
          "xcodeVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_git_references.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmGitReferences/{id}",
    "description": "Read one SCM git reference by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[scmGitReferences]",
        "type": "array",
        "description": "the fields to include for returned resources of type scmGitReferences Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "canonicalName",
          "isDeleted",
          "kind",
          "repository"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "repository"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_providers.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmProviders/{id}",
    "description": "Read one SCM provider by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[scmProviders]",
        "type": "array",
        "description": "the fields to include for returned resources of type scmProviders Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "scmProviderType",
          "url",
          "repositories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_providers.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmProviders",
    "description": "List SCM providers.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[scmProviders]",
        "type": "array",
        "description": "the fields to include for returned resources of type scmProviders Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "scmProviderType",
          "url",
          "repositories"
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
    "name": "scm_providers.repositories.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmProviders/{id}/repositories",
    "description": "List the repositories belonging to an SCM provider.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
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
          "scmProvider",
          "defaultBranch"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_pull_requests.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmPullRequests/{id}",
    "description": "Read one SCM pull request by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[scmPullRequests]",
        "type": "array",
        "description": "the fields to include for returned resources of type scmPullRequests Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "title",
          "number",
          "webUrl",
          "sourceRepositoryOwner",
          "sourceRepositoryName",
          "sourceBranchName",
          "destinationRepositoryOwner",
          "destinationRepositoryName",
          "destinationBranchName",
          "isClosed",
          "isCrossRepository",
          "repository"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "repository"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_repositories.get",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmRepositories/{id}",
    "description": "Read one SCM repository by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[scmRepositories]",
        "type": "array",
        "description": "the fields to include for returned resources of type scmRepositories Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "lastAccessedDate",
          "httpCloneUrl",
          "sshCloneUrl",
          "ownerName",
          "repositoryName",
          "scmProvider",
          "defaultBranch",
          "gitReferences",
          "pullRequests"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "scmProvider",
          "defaultBranch"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_repositories.git_references.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmRepositories/{id}/gitReferences",
    "description": "List the git references belonging to an SCM repository.",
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
          "repository"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_repositories.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmRepositories",
    "description": "List SCM repositories.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "fields[scmRepositories]",
        "type": "array",
        "description": "the fields to include for returned resources of type scmRepositories Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "lastAccessedDate",
          "httpCloneUrl",
          "sshCloneUrl",
          "ownerName",
          "repositoryName",
          "scmProvider",
          "defaultBranch",
          "gitReferences",
          "pullRequests"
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
          "scmProvider",
          "defaultBranch"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "scm_repositories.pull_requests.list",
    "domain": "xcode_cloud",
    "method": "GET",
    "path": "/v1/scmRepositories/{id}/pullRequests",
    "description": "List the pull requests belonging to an SCM repository.",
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
          "repository"
        ]
      }
    ],
    "hasBody": false
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "CiBuildRunCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "ciBuildRuns"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "clean": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "buildRun": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "ciBuildRuns"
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
       "workflow": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "ciWorkflows"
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
       "sourceBranchOrTag": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "scmGitReferences"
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
       "pullRequest": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "scmPullRequests"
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
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "CiWorkflowCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "ciWorkflows"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "description": {
        "type": "string"
       },
       "branchStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "filesAndFoldersRule": {
          "type": "object",
          "properties": {
           "mode": {
            "type": "string",
            "enum": [
             "START_IF_ANY_FILE_MATCHES",
             "DO_NOT_START_IF_ALL_FILES_MATCH"
            ]
           },
           "matchers": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "directory": {
               "type": "string"
              },
              "fileExtension": {
               "type": "string"
              },
              "fileName": {
               "type": "string"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "autoCancel": {
          "type": "boolean"
         }
        },
        "additionalProperties": false
       },
       "tagStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "filesAndFoldersRule": {
          "type": "object",
          "properties": {
           "mode": {
            "type": "string",
            "enum": [
             "START_IF_ANY_FILE_MATCHES",
             "DO_NOT_START_IF_ALL_FILES_MATCH"
            ]
           },
           "matchers": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "directory": {
               "type": "string"
              },
              "fileExtension": {
               "type": "string"
              },
              "fileName": {
               "type": "string"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "autoCancel": {
          "type": "boolean"
         }
        },
        "additionalProperties": false
       },
       "pullRequestStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "destination": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "filesAndFoldersRule": {
          "type": "object",
          "properties": {
           "mode": {
            "type": "string",
            "enum": [
             "START_IF_ANY_FILE_MATCHES",
             "DO_NOT_START_IF_ALL_FILES_MATCH"
            ]
           },
           "matchers": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "directory": {
               "type": "string"
              },
              "fileExtension": {
               "type": "string"
              },
              "fileName": {
               "type": "string"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "autoCancel": {
          "type": "boolean"
         }
        },
        "additionalProperties": false
       },
       "scheduledStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "schedule": {
          "type": "object",
          "properties": {
           "frequency": {
            "type": "string",
            "enum": [
             "WEEKLY",
             "DAILY",
             "HOURLY"
            ]
           },
           "days": {
            "type": "array",
            "items": {
             "type": "string",
             "enum": [
              "SUNDAY",
              "MONDAY",
              "TUESDAY",
              "WEDNESDAY",
              "THURSDAY",
              "FRIDAY",
              "SATURDAY"
             ]
            }
           },
           "hour": {
            "type": "integer"
           },
           "minute": {
            "type": "integer"
           },
           "timezone": {
            "type": "string"
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "manualBranchStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "manualTagStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "manualPullRequestStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "destination": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "actions": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "name": {
           "type": "string"
          },
          "actionType": {
           "type": "string",
           "enum": [
            "BUILD",
            "ANALYZE",
            "TEST",
            "ARCHIVE"
           ]
          },
          "destination": {
           "type": "string",
           "enum": [
            "ANY_IOS_DEVICE",
            "ANY_IOS_SIMULATOR",
            "ANY_TVOS_DEVICE",
            "ANY_TVOS_SIMULATOR",
            "ANY_WATCHOS_DEVICE",
            "ANY_WATCHOS_SIMULATOR",
            "ANY_MAC",
            "ANY_MAC_CATALYST",
            "ANY_VISIONOS_DEVICE",
            "ANY_VISIONOS_SIMULATOR"
           ]
          },
          "buildDistributionAudience": {
           "type": "string",
           "enum": [
            "INTERNAL_ONLY",
            "APP_STORE_ELIGIBLE"
           ]
          },
          "testConfiguration": {
           "type": "object",
           "properties": {
            "kind": {
             "type": "string",
             "enum": [
              "USE_SCHEME_SETTINGS",
              "SPECIFIC_TEST_PLANS"
             ]
            },
            "testPlanName": {
             "type": "string"
            },
            "testDestinations": {
             "type": "array",
             "items": {
              "type": "object",
              "properties": {
               "deviceTypeName": {
                "type": "string"
               },
               "deviceTypeIdentifier": {
                "type": "string"
               },
               "runtimeName": {
                "type": "string"
               },
               "runtimeIdentifier": {
                "type": "string"
               },
               "kind": {
                "type": "string",
                "enum": [
                 "SIMULATOR",
                 "MAC"
                ]
               }
              },
              "additionalProperties": false
             }
            }
           },
           "additionalProperties": false
          },
          "scheme": {
           "type": "string"
          },
          "platform": {
           "type": "string",
           "enum": [
            "MACOS",
            "IOS",
            "TVOS",
            "WATCHOS",
            "VISIONOS"
           ]
          },
          "isRequiredToPass": {
           "type": "boolean"
          }
         },
         "additionalProperties": false
        }
       },
       "isEnabled": {
        "type": "boolean"
       },
       "isLockedForEditing": {
        "type": "boolean",
        "nullable": true
       },
       "clean": {
        "type": "boolean"
       },
       "containerFilePath": {
        "type": "string"
       }
      },
      "required": [
       "containerFilePath",
       "isEnabled",
       "name",
       "description",
       "clean",
       "actions"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "product": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "ciProducts"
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
       "repository": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "scmRepositories"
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
       "xcodeVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "ciXcodeVersions"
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
       "macOsVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "ciMacOsVersions"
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
       "macOsVersion",
       "product",
       "repository",
       "xcodeVersion"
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
 "CiWorkflowUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "ciWorkflows"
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
       },
       "branchStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "filesAndFoldersRule": {
          "type": "object",
          "properties": {
           "mode": {
            "type": "string",
            "enum": [
             "START_IF_ANY_FILE_MATCHES",
             "DO_NOT_START_IF_ALL_FILES_MATCH"
            ]
           },
           "matchers": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "directory": {
               "type": "string"
              },
              "fileExtension": {
               "type": "string"
              },
              "fileName": {
               "type": "string"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "autoCancel": {
          "type": "boolean"
         }
        },
        "additionalProperties": false
       },
       "tagStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "filesAndFoldersRule": {
          "type": "object",
          "properties": {
           "mode": {
            "type": "string",
            "enum": [
             "START_IF_ANY_FILE_MATCHES",
             "DO_NOT_START_IF_ALL_FILES_MATCH"
            ]
           },
           "matchers": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "directory": {
               "type": "string"
              },
              "fileExtension": {
               "type": "string"
              },
              "fileName": {
               "type": "string"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "autoCancel": {
          "type": "boolean"
         }
        },
        "additionalProperties": false
       },
       "pullRequestStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "destination": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "filesAndFoldersRule": {
          "type": "object",
          "properties": {
           "mode": {
            "type": "string",
            "enum": [
             "START_IF_ANY_FILE_MATCHES",
             "DO_NOT_START_IF_ALL_FILES_MATCH"
            ]
           },
           "matchers": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "directory": {
               "type": "string"
              },
              "fileExtension": {
               "type": "string"
              },
              "fileName": {
               "type": "string"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "autoCancel": {
          "type": "boolean"
         }
        },
        "additionalProperties": false
       },
       "scheduledStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "schedule": {
          "type": "object",
          "properties": {
           "frequency": {
            "type": "string",
            "enum": [
             "WEEKLY",
             "DAILY",
             "HOURLY"
            ]
           },
           "days": {
            "type": "array",
            "items": {
             "type": "string",
             "enum": [
              "SUNDAY",
              "MONDAY",
              "TUESDAY",
              "WEDNESDAY",
              "THURSDAY",
              "FRIDAY",
              "SATURDAY"
             ]
            }
           },
           "hour": {
            "type": "integer"
           },
           "minute": {
            "type": "integer"
           },
           "timezone": {
            "type": "string"
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "manualBranchStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "manualTagStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "manualPullRequestStartCondition": {
        "type": "object",
        "properties": {
         "source": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         },
         "destination": {
          "type": "object",
          "properties": {
           "isAllMatch": {
            "type": "boolean"
           },
           "patterns": {
            "type": "array",
            "items": {
             "type": "object",
             "properties": {
              "pattern": {
               "type": "string"
              },
              "isPrefix": {
               "type": "boolean"
              }
             },
             "additionalProperties": false
            }
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
       },
       "actions": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "name": {
           "type": "string"
          },
          "actionType": {
           "type": "string",
           "enum": [
            "BUILD",
            "ANALYZE",
            "TEST",
            "ARCHIVE"
           ]
          },
          "destination": {
           "type": "string",
           "enum": [
            "ANY_IOS_DEVICE",
            "ANY_IOS_SIMULATOR",
            "ANY_TVOS_DEVICE",
            "ANY_TVOS_SIMULATOR",
            "ANY_WATCHOS_DEVICE",
            "ANY_WATCHOS_SIMULATOR",
            "ANY_MAC",
            "ANY_MAC_CATALYST",
            "ANY_VISIONOS_DEVICE",
            "ANY_VISIONOS_SIMULATOR"
           ]
          },
          "buildDistributionAudience": {
           "type": "string",
           "enum": [
            "INTERNAL_ONLY",
            "APP_STORE_ELIGIBLE"
           ]
          },
          "testConfiguration": {
           "type": "object",
           "properties": {
            "kind": {
             "type": "string",
             "enum": [
              "USE_SCHEME_SETTINGS",
              "SPECIFIC_TEST_PLANS"
             ]
            },
            "testPlanName": {
             "type": "string"
            },
            "testDestinations": {
             "type": "array",
             "items": {
              "type": "object",
              "properties": {
               "deviceTypeName": {
                "type": "string"
               },
               "deviceTypeIdentifier": {
                "type": "string"
               },
               "runtimeName": {
                "type": "string"
               },
               "runtimeIdentifier": {
                "type": "string"
               },
               "kind": {
                "type": "string",
                "enum": [
                 "SIMULATOR",
                 "MAC"
                ]
               }
              },
              "additionalProperties": false
             }
            }
           },
           "additionalProperties": false
          },
          "scheme": {
           "type": "string"
          },
          "platform": {
           "type": "string",
           "enum": [
            "MACOS",
            "IOS",
            "TVOS",
            "WATCHOS",
            "VISIONOS"
           ]
          },
          "isRequiredToPass": {
           "type": "boolean"
          }
         },
         "additionalProperties": false
        },
        "nullable": true
       },
       "isEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "isLockedForEditing": {
        "type": "boolean",
        "nullable": true
       },
       "clean": {
        "type": "boolean",
        "nullable": true
       },
       "containerFilePath": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "xcodeVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "ciXcodeVersions"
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
       "macOsVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "ciMacOsVersions"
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
 }
};
