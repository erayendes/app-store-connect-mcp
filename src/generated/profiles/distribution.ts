// AUTO-GENERATED — do not edit by hand.
// Profile chunk: distribution (73 operations, 26 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "alternative_distribution_domains.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/alternativeDistributionDomains",
    "description": "Create an alternative distribution domain.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AlternativeDistributionDomainCreateRequest",
    "risk": "low"
  },
  {
    "name": "alternative_distribution_domains.delete",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/alternativeDistributionDomains/{id}",
    "description": "Delete an alternative distribution domain.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "alternative_distribution_domains.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionDomains/{id}",
    "description": "Read one alternative distribution domain by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[alternativeDistributionDomains]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionDomains Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "domain",
          "referenceName",
          "createdDate"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "alternative_distribution_domains.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionDomains",
    "description": "List the domains verified for EU alternative distribution, where an app reaches users through a marketplace rather than the App Store.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[alternativeDistributionDomains]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionDomains Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "domain",
          "referenceName",
          "createdDate"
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
    "name": "alternative_distribution_keys.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/alternativeDistributionKeys",
    "description": "Create an alternative distribution key.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AlternativeDistributionKeyCreateRequest",
    "risk": "low"
  },
  {
    "name": "alternative_distribution_keys.delete",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/alternativeDistributionKeys/{id}",
    "description": "Delete an alternative distribution key.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "alternative_distribution_keys.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionKeys/{id}",
    "description": "Read one alternative distribution key by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[alternativeDistributionKeys]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionKeys Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "publicKey"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "alternative_distribution_keys.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionKeys",
    "description": "List the public keys registered for EU alternative distribution, used to sign apps delivered outside the App Store. Use exists[app] to check whether an app has one at all.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "exists[app]",
        "type": "boolean",
        "description": "filter by existence or non-existence of related 'app'"
      },
      {
        "name": "fields[alternativeDistributionKeys]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionKeys Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "publicKey"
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
    "name": "alternative_distribution_package_deltas.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionPackageDeltas/{id}",
    "description": "Read one alternative distribution package delta by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[alternativeDistributionPackageDeltas]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionPackageDeltas Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "url",
          "urlExpirationDate",
          "alternativeDistributionKeyBlob",
          "fileChecksum"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "alternative_distribution_package_variants.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionPackageVariants/{id}",
    "description": "Read one alternative distribution package variant by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[alternativeDistributionPackageVariants]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionPackageVariants Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "url",
          "urlExpirationDate",
          "alternativeDistributionKeyBlob",
          "fileChecksum"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "alternative_distribution_package_versions.deltas.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionPackageVersions/{id}/deltas",
    "description": "List the deltas belonging to an alternative distribution package version.",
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
    "name": "alternative_distribution_package_versions.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionPackageVersions/{id}",
    "description": "Read one alternative distribution package version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[alternativeDistributionPackageVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionPackageVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "url",
          "urlExpirationDate",
          "version",
          "fileChecksum",
          "state",
          "variants",
          "deltas",
          "alternativeDistributionPackage"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "variants",
          "deltas",
          "alternativeDistributionPackage"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "alternative_distribution_package_versions.variants.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionPackageVersions/{id}/variants",
    "description": "List the variants belonging to an alternative distribution package version.",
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
    "name": "alternative_distribution_packages.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/alternativeDistributionPackages",
    "description": "Create an alternative distribution package.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AlternativeDistributionPackageCreateRequest",
    "risk": "low"
  },
  {
    "name": "alternative_distribution_packages.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionPackages/{id}",
    "description": "Read one alternative distribution package by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[alternativeDistributionPackages]",
        "type": "array",
        "description": "the fields to include for returned resources of type alternativeDistributionPackages Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "sourceFileChecksum",
          "versions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "alternative_distribution_packages.versions.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/alternativeDistributionPackages/{id}/versions",
    "description": "List the versions belonging to an alternative distribution package.",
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
          "COMPLETED",
          "REPLACED"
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
          "variants",
          "deltas",
          "alternativeDistributionPackage"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_encryption_declaration_documents.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/appEncryptionDeclarationDocuments/{id}",
    "description": "Update an app encryption declaration document.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppEncryptionDeclarationDocumentUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_encryption_declarations.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/appEncryptionDeclarations",
    "description": "Create an app encryption declaration.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppEncryptionDeclarationCreateRequest",
    "risk": "low"
  },
  {
    "name": "app_encryption_declarations.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appEncryptionDeclarations/{id}",
    "description": "Read one app encryption declaration by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appEncryptionDeclarations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appEncryptionDeclarations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "appDescription",
          "createdDate",
          "usesEncryption",
          "exempt",
          "containsProprietaryCryptography",
          "containsThirdPartyCryptography",
          "availableOnFrenchStore",
          "platform",
          "uploadedDate",
          "documentUrl",
          "documentName",
          "documentType",
          "appEncryptionDeclarationState",
          "codeValue",
          "app",
          "builds",
          "appEncryptionDeclarationDocument"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "builds",
          "appEncryptionDeclarationDocument"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_encryption_declarations.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appEncryptionDeclarations",
    "description": "List export-compliance declarations, which a build needs before it can ship in most territories. Filter by app or build to find whether one already covers the build you are releasing.",
    "readOnly": true,
    "pathParams": [],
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
        "name": "fields[appEncryptionDeclarations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appEncryptionDeclarations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "appDescription",
          "createdDate",
          "usesEncryption",
          "exempt",
          "containsProprietaryCryptography",
          "containsThirdPartyCryptography",
          "availableOnFrenchStore",
          "platform",
          "uploadedDate",
          "documentUrl",
          "documentName",
          "documentType",
          "appEncryptionDeclarationState",
          "codeValue",
          "app",
          "builds",
          "appEncryptionDeclarationDocument"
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
          "appEncryptionDeclarationDocument"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_review_attachments.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appStoreReviewAttachments/{id}",
    "description": "Update an App Store review attachment.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreReviewAttachmentUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_store_review_details.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreReviewDetails",
    "description": "Create an App Store review detail.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreReviewDetailCreateRequest",
    "risk": "low"
  },
  {
    "name": "app_store_review_details.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreReviewDetails/{id}",
    "description": "Read one App Store review detail by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appStoreReviewDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreReviewDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "contactFirstName",
          "contactLastName",
          "contactPhone",
          "contactEmail",
          "demoAccountName",
          "demoAccountPassword",
          "demoAccountRequired",
          "notes",
          "appStoreVersion",
          "appStoreReviewAttachments"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appStoreVersion",
          "appStoreReviewAttachments"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_review_details.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appStoreReviewDetails/{id}",
    "description": "Update an App Store review detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreReviewDetailUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_store_version_localizations.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersionLocalizations",
    "description": "Add a new language (locale) to an App Store version — description, keywords, what's new, promotional text for that language.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_store_version_localizations.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appStoreVersionLocalizations/{id}",
    "description": "Delete an App Store version localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_store_version_localizations.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersionLocalizations/{id}",
    "description": "Read one App Store version localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appStoreVersionLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersionLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "description",
          "locale",
          "keywords",
          "marketingUrl",
          "promotionalText",
          "supportUrl",
          "whatsNew",
          "appStoreVersion",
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
          "appStoreVersion",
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
    "name": "app_store_version_localizations.search_keywords.add",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersionLocalizations/{id}/relationships/searchKeywords",
    "description": "Add App Store search keywords to a version localization (ASO keyword optimization).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionLocalizationSearchKeywordsLinkagesRequest",
    "risk": "public"
  },
  {
    "name": "app_store_version_localizations.search_keywords.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersionLocalizations/{id}/searchKeywords",
    "description": "List the search keywords belonging to an App Store version localization.",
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
    "name": "app_store_version_localizations.search_keywords.remove",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appStoreVersionLocalizations/{id}/relationships/searchKeywords",
    "description": "Unlink search keywords from an App Store version localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionLocalizationSearchKeywordsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "app_store_version_localizations.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appStoreVersionLocalizations/{id}",
    "description": "Update the store listing text for one language of a version: description, keywords, what's new (release notes), promotional text, support and marketing URLs.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_store_version_phased_releases.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersionPhasedReleases",
    "description": "Start a phased (gradual) rollout for an approved version, releasing to a growing percentage of users over 7 days.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionPhasedReleaseCreateRequest",
    "risk": "release"
  },
  {
    "name": "app_store_version_phased_releases.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appStoreVersionPhasedReleases/{id}",
    "description": "Delete an App Store version phased release.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_store_version_phased_releases.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appStoreVersionPhasedReleases/{id}",
    "description": "Pause, resume or complete a phased release. Set phasedReleaseState to PAUSE, ACTIVE or COMPLETE.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionPhasedReleaseUpdateRequest",
    "risk": "release"
  },
  {
    "name": "app_store_version_release_requests.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersionReleaseRequests",
    "description": "Release the version immediately: publish an approved App Store version right now. Only for one Apple has already approved and that is waiting on you — the manual release button, not the submission.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionReleaseRequestCreateRequest",
    "risk": "release"
  },
  {
    "name": "app_store_versions.alternative_distribution_package.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/alternativeDistributionPackage",
    "description": "Read the alternative distribution package for an App Store version.",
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
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_versions.app_store_review_detail.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/appStoreReviewDetail",
    "description": "Read the App Store review detail for an App Store version.",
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
          "appStoreVersion",
          "appStoreReviewAttachments"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_store_versions.app_store_version_localizations.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/appStoreVersionLocalizations",
    "description": "List the App Store version localizations belonging to an App Store version.",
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
        "name": "fields[appStoreVersionLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appStoreVersionLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "description",
          "locale",
          "keywords",
          "marketingUrl",
          "promotionalText",
          "supportUrl",
          "whatsNew",
          "appStoreVersion",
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
          "appStoreVersion",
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
    "name": "app_store_versions.app_store_version_phased_release.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/appStoreVersionPhasedRelease",
    "description": "Read the App Store version phased release for an App Store version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "app_store_versions.build.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/build",
    "description": "Read the build for an App Store version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "app_store_versions.build.set",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appStoreVersions/{id}/relationships/build",
    "description": "Set the build linked to an App Store version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionBuildLinkageRequest",
    "risk": "release"
  },
  {
    "name": "app_store_versions.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/appStoreVersions",
    "description": "Start the next release: create a new App Store version to prepare. Do this before attaching a build and submitting for review.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionCreateRequest",
    "risk": "release"
  },
  {
    "name": "app_store_versions.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/appStoreVersions/{id}",
    "description": "Delete an App Store version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_store_versions.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}",
    "description": "Read one App Store version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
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
    "name": "app_store_versions.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/appStoreVersions/{id}",
    "description": "Update an App Store version, including its release type and earliest release date.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppStoreVersionUpdateRequest",
    "risk": "release"
  },
  {
    "name": "apps.alternative_distribution_key.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/alternativeDistributionKey",
    "description": "Read the alternative distribution key for an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "apps.app_encryption_declarations.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appEncryptionDeclarations",
    "description": "List the app encryption declarations belonging to an app. Apple answers this path with 404; list the encryption declarations filtered by app instead.",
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
        "name": "filter[builds]",
        "type": "array",
        "description": "filter by id(s) of related 'builds' Takes a 'builds' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "fields[appEncryptionDeclarations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appEncryptionDeclarations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "appDescription",
          "createdDate",
          "usesEncryption",
          "exempt",
          "containsProprietaryCryptography",
          "containsThirdPartyCryptography",
          "availableOnFrenchStore",
          "platform",
          "uploadedDate",
          "documentUrl",
          "documentName",
          "documentType",
          "appEncryptionDeclarationState",
          "codeValue",
          "app",
          "builds",
          "appEncryptionDeclarationDocument"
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
          "appEncryptionDeclarationDocument"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.build_uploads.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/buildUploads",
    "description": "List the build uploads belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[cfBundleShortVersionString]",
        "type": "array",
        "description": "filter by attribute 'cfBundleShortVersionString'"
      },
      {
        "name": "filter[cfBundleVersion]",
        "type": "array",
        "description": "filter by attribute 'cfBundleVersion'"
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
        "name": "filter[state]",
        "type": "array",
        "description": "filter by state"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "cfBundleVersion",
          "-cfBundleVersion",
          "uploadedDate",
          "-uploadedDate"
        ]
      },
      {
        "name": "fields[buildUploads]",
        "type": "array",
        "description": "the fields to include for returned resources of type buildUploads Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "cfBundleShortVersionString",
          "cfBundleVersion",
          "createdDate",
          "state",
          "platform",
          "uploadedDate",
          "build",
          "assetFile",
          "assetDescriptionFile",
          "assetSpiFile",
          "buildUploadFiles"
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
          "assetFile",
          "assetDescriptionFile",
          "assetSpiFile"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.marketplace_search_detail.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/marketplaceSearchDetail",
    "description": "Read the marketplace search detail for an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "apps.review_submissions.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/reviewSubmissions",
    "description": "List the review submissions belonging to an app.",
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
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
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
        "name": "fields[reviewSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type reviewSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "platform",
          "submittedDate",
          "state",
          "app",
          "items",
          "appStoreVersionForReview",
          "submittedByActor",
          "lastUpdatedByActor"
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
          "items",
          "appStoreVersionForReview",
          "submittedByActor",
          "lastUpdatedByActor"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.search_keywords.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/searchKeywords",
    "description": "List the search keywords belonging to an app.",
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
    "name": "build_bundles.build_bundle_file_sizes.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/buildBundles/{id}/buildBundleFileSizes",
    "description": "List the build bundle file sizes belonging to a build bundle.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[buildBundleFileSizes]",
        "type": "array",
        "description": "the fields to include for returned resources of type buildBundleFileSizes Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "deviceModel",
          "osVersion",
          "downloadBytes",
          "installBytes"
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
    "name": "build_upload_files.update",
    "domain": "builds",
    "method": "PATCH",
    "path": "/v1/buildUploadFiles/{id}",
    "description": "Update a build upload file.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BuildUploadFileUpdateRequest",
    "risk": "low"
  },
  {
    "name": "build_uploads.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/buildUploads/{id}",
    "description": "Read one build upload by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[buildUploads]",
        "type": "array",
        "description": "the fields to include for returned resources of type buildUploads Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "cfBundleShortVersionString",
          "cfBundleVersion",
          "createdDate",
          "state",
          "platform",
          "uploadedDate",
          "build",
          "assetFile",
          "assetDescriptionFile",
          "assetSpiFile",
          "buildUploadFiles"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "build",
          "assetFile",
          "assetDescriptionFile",
          "assetSpiFile"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "builds.app_encryption_declaration.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/appEncryptionDeclaration",
    "description": "Read the app encryption declaration for a build.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "builds.app_encryption_declaration.set",
    "domain": "builds",
    "method": "PATCH",
    "path": "/v1/builds/{id}/relationships/appEncryptionDeclaration",
    "description": "Set the app encryption declaration linked to a build.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BuildAppEncryptionDeclarationLinkageRequest",
    "risk": "low"
  },
  {
    "name": "builds.app_store_version.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/appStoreVersion",
    "description": "Read the App Store version for a build.",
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
    "name": "builds.app.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/app",
    "description": "Read the app for a build.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "builds.get",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}",
    "description": "Read one build by ID.",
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
    "name": "builds.icons.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/icons",
    "description": "List the icons belonging to a build.",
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
    "name": "builds.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds",
    "description": "List uploaded builds across all apps, newest first with sort=-uploadedDate. Filter by app, version or processing state. For one app's builds use apps__builds__list instead.",
    "readOnly": true,
    "pathParams": [],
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
    "name": "builds.update",
    "domain": "builds",
    "method": "PATCH",
    "path": "/v1/builds/{id}",
    "description": "Update a build — most commonly to set usesNonExemptEncryption compliance so it can be distributed.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BuildUpdateRequest",
    "risk": "low"
  },
  {
    "name": "marketplace_search_details.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/marketplaceSearchDetails",
    "description": "Create a marketplace search detail.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "MarketplaceSearchDetailCreateRequest",
    "risk": "low"
  },
  {
    "name": "marketplace_search_details.delete",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/marketplaceSearchDetails/{id}",
    "description": "Delete a marketplace search detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "marketplace_search_details.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/marketplaceSearchDetails/{id}",
    "description": "Update a marketplace search detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "MarketplaceSearchDetailUpdateRequest",
    "risk": "low"
  },
  {
    "name": "review_submission_items.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/reviewSubmissionItems",
    "description": "Put one thing into an open review submission — a version, an event, or another releasable item. One per call, so repeat it for each thing Apple should look at.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "ReviewSubmissionItemCreateRequest",
    "risk": "release"
  },
  {
    "name": "review_submission_items.delete",
    "domain": "versions",
    "method": "DELETE",
    "path": "/v1/reviewSubmissionItems/{id}",
    "description": "Take one item back out of a submission that has not been handed to Apple yet.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "review_submission_items.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/reviewSubmissionItems/{id}",
    "description": "Update a review submission item.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "ReviewSubmissionItemUpdateRequest",
    "risk": "release"
  },
  {
    "name": "review_submissions.create",
    "domain": "versions",
    "method": "POST",
    "path": "/v1/reviewSubmissions",
    "description": "Submit an App Store version for Apple review — step 1 of 3, and this call alone does not send anything. It opens an empty submission for an app; put the version in it with review_submission_items__create, then set submitted on it.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "ReviewSubmissionCreateRequest",
    "risk": "release"
  },
  {
    "name": "review_submissions.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/reviewSubmissions/{id}",
    "description": "Read one review submission by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[reviewSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type reviewSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "platform",
          "submittedDate",
          "state",
          "app",
          "items",
          "appStoreVersionForReview",
          "submittedByActor",
          "lastUpdatedByActor"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "items",
          "appStoreVersionForReview",
          "submittedByActor",
          "lastUpdatedByActor"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "review_submissions.items.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/reviewSubmissions/{id}/items",
    "description": "List what is inside a review submission and the state of each item, so you can check what Apple will actually look at before handing it over.",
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
          "appStoreVersion",
          "appCustomProductPageVersion",
          "appStoreVersionExperiment",
          "appStoreVersionExperimentV2",
          "appEvent",
          "appAssetLibraryImage",
          "appAssetLibraryVideo",
          "backgroundAssetVersion",
          "gameCenterAchievementVersion",
          "gameCenterActivityVersion",
          "gameCenterChallengeVersion",
          "gameCenterLeaderboardSetVersion",
          "gameCenterLeaderboardVersion",
          "inAppPurchaseVersion",
          "subscriptionVersion",
          "subscriptionGroupVersion",
          "retentionMessageVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "review_submissions.list",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/reviewSubmissions",
    "description": "List App Store review submissions and their state, so you can tell whether something is waiting on Apple or on you. Filter by app or state; the items inside a submission come from review_submissions__items__list.",
    "readOnly": true,
    "pathParams": [],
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
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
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
        "name": "filter[app]",
        "type": "array",
        "description": "filter by id(s) of related 'app' The numeric Apple ID from apps__list (ASC-Core), not the bundle ID. A bundle ID matches nothing and comes back as 200 with an empty list.",
        "required": true
      },
      {
        "name": "fields[reviewSubmissions]",
        "type": "array",
        "description": "the fields to include for returned resources of type reviewSubmissions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "platform",
          "submittedDate",
          "state",
          "app",
          "items",
          "appStoreVersionForReview",
          "submittedByActor",
          "lastUpdatedByActor"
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
          "items",
          "appStoreVersionForReview",
          "submittedByActor",
          "lastUpdatedByActor"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "review_submissions.update",
    "domain": "versions",
    "method": "PATCH",
    "path": "/v1/reviewSubmissions/{id}",
    "description": "Hand an open submission to Apple by setting submitted to true, or take it back with canceled. This is the step that starts the queue; opening the submission and filling it does not.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "ReviewSubmissionUpdateRequest",
    "risk": "release"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "AlternativeDistributionDomainCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "alternativeDistributionDomains"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "domain": {
        "type": "string"
       },
       "referenceName": {
        "type": "string"
       }
      },
      "required": [
       "domain",
       "referenceName"
      ],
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
 "AlternativeDistributionKeyCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "alternativeDistributionKeys"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "publicKey": {
        "type": "string"
       }
      },
      "required": [
       "publicKey"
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
 "AlternativeDistributionPackageCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "alternativeDistributionPackages"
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
       }
      },
      "required": [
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
 "AppEncryptionDeclarationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appEncryptionDeclarations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "appDescription": {
        "type": "string"
       },
       "containsProprietaryCryptography": {
        "type": "boolean"
       },
       "containsThirdPartyCryptography": {
        "type": "boolean"
       },
       "availableOnFrenchStore": {
        "type": "boolean"
       }
      },
      "required": [
       "availableOnFrenchStore",
       "appDescription",
       "containsThirdPartyCryptography",
       "containsProprietaryCryptography"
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
        "deprecated": true,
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
 "AppEncryptionDeclarationDocumentUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appEncryptionDeclarationDocuments"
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
 "AppStoreReviewAttachmentUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreReviewAttachments"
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
 "AppStoreReviewDetailCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreReviewDetails"
      ]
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
       }
      },
      "required": [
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
 "AppStoreReviewDetailUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreReviewDetails"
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
 "AppStoreVersionBuildLinkageRequest": {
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
 },
 "AppStoreVersionCreateRequest": {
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
     "attributes": {
      "type": "object",
      "properties": {
       "platform": {
        "type": "string",
        "enum": [
         "IOS",
         "MAC_OS",
         "TV_OS",
         "VISION_OS"
        ]
       },
       "versionString": {
        "type": "string"
       },
       "copyright": {
        "type": "string",
        "nullable": true
       },
       "reviewType": {
        "type": "string",
        "nullable": true,
        "enum": [
         "APP_STORE",
         "NOTARIZATION"
        ]
       },
       "releaseType": {
        "type": "string",
        "nullable": true,
        "enum": [
         "MANUAL",
         "AFTER_APPROVAL",
         "SCHEDULED"
        ]
       },
       "earliestReleaseDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "usesIdfa": {
        "type": "boolean",
        "deprecated": true,
        "nullable": true
       }
      },
      "required": [
       "versionString",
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
       },
       "appStoreVersionLocalizations": {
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
              "appStoreVersionLocalizations"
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
 "AppStoreVersionLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "description": {
        "type": "string",
        "nullable": true
       },
       "locale": {
        "type": "string"
       },
       "keywords": {
        "type": "string",
        "nullable": true
       },
       "marketingUrl": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "promotionalText": {
        "type": "string",
        "nullable": true
       },
       "supportUrl": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "whatsNew": {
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
       "appStoreVersion"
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
 "AppStoreVersionLocalizationSearchKeywordsLinkagesRequest": {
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
 "AppStoreVersionLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionLocalizations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "description": {
        "type": "string",
        "nullable": true
       },
       "keywords": {
        "type": "string",
        "nullable": true
       },
       "marketingUrl": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "promotionalText": {
        "type": "string",
        "nullable": true
       },
       "supportUrl": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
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
 "AppStoreVersionPhasedReleaseCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionPhasedReleases"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "phasedReleaseState": {
        "type": "string",
        "enum": [
         "INACTIVE",
         "ACTIVE",
         "PAUSED",
         "COMPLETE"
        ]
       }
      },
      "additionalProperties": false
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
       }
      },
      "required": [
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
 "AppStoreVersionPhasedReleaseUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionPhasedReleases"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "phasedReleaseState": {
        "type": "string",
        "enum": [
         "INACTIVE",
         "ACTIVE",
         "PAUSED",
         "COMPLETE"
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
 "AppStoreVersionReleaseRequestCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appStoreVersionReleaseRequests"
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
       }
      },
      "required": [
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
 "AppStoreVersionUpdateRequest": {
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
     },
     "attributes": {
      "type": "object",
      "properties": {
       "versionString": {
        "type": "string",
        "nullable": true
       },
       "copyright": {
        "type": "string",
        "nullable": true
       },
       "reviewType": {
        "type": "string",
        "nullable": true,
        "enum": [
         "APP_STORE",
         "NOTARIZATION"
        ]
       },
       "releaseType": {
        "type": "string",
        "nullable": true,
        "enum": [
         "MANUAL",
         "AFTER_APPROVAL",
         "SCHEDULED"
        ]
       },
       "earliestReleaseDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "usesIdfa": {
        "type": "boolean",
        "deprecated": true,
        "nullable": true
       },
       "downloadable": {
        "type": "boolean",
        "nullable": true
       }
      },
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
        "additionalProperties": false
       },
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
 "BuildAppEncryptionDeclarationLinkageRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appEncryptionDeclarations"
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
 "BuildUpdateRequest": {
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
     },
     "attributes": {
      "type": "object",
      "properties": {
       "expired": {
        "type": "boolean",
        "nullable": true
       },
       "usesNonExemptEncryption": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "appEncryptionDeclaration": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appEncryptionDeclarations"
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
 "BuildUploadFileUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "buildUploadFiles"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "sourceFileChecksums": {
        "type": "object",
        "properties": {
         "file": {
          "type": "object",
          "properties": {
           "hash": {
            "type": "string"
           },
           "algorithm": {
            "type": "string",
            "enum": [
             "MD5",
             "SHA_256"
            ]
           }
          },
          "additionalProperties": false
         },
         "composite": {
          "type": "object",
          "properties": {
           "hash": {
            "type": "string"
           },
           "algorithm": {
            "type": "string",
            "enum": [
             "MD5"
            ]
           }
          },
          "additionalProperties": false
         }
        },
        "additionalProperties": false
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
 "MarketplaceSearchDetailCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "marketplaceSearchDetails"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "catalogUrl": {
        "type": "string",
        "format": "uri"
       }
      },
      "required": [
       "catalogUrl"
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
 "MarketplaceSearchDetailUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "marketplaceSearchDetails"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "catalogUrl": {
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
 "ReviewSubmissionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "reviewSubmissions"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "platform": {
        "type": "string",
        "enum": [
         "IOS",
         "MAC_OS",
         "TV_OS",
         "VISION_OS"
        ]
       }
      },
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
 "ReviewSubmissionItemCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "reviewSubmissionItems"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "reviewSubmission": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "reviewSubmissions"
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
        "additionalProperties": false
       },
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
       },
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
        "additionalProperties": false
       },
       "appAssetLibraryImage": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appAssetLibraryImages"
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
       "appAssetLibraryVideo": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appAssetLibraryVideos"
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
       "backgroundAssetVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "backgroundAssetVersions"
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
       "gameCenterAchievementVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterAchievementVersions"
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
       "gameCenterActivityVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterActivityVersions"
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
       "gameCenterChallengeVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterChallengeVersions"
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
       "gameCenterLeaderboardSetVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboardSetVersions"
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
       "gameCenterLeaderboardVersion": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboardVersions"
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
       "inAppPurchaseVersion": {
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
        "additionalProperties": false
       },
       "subscriptionVersion": {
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
        "additionalProperties": false
       },
       "subscriptionGroupVersion": {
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
        "additionalProperties": false
       },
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
        "additionalProperties": false
       }
      },
      "required": [
       "reviewSubmission"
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
 "ReviewSubmissionItemUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "reviewSubmissionItems"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "resolved": {
        "type": "boolean",
        "nullable": true
       },
       "removed": {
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
 "ReviewSubmissionUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "reviewSubmissions"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "platform": {
        "type": "string",
        "enum": [
         "IOS",
         "MAC_OS",
         "TV_OS",
         "VISION_OS"
        ]
       },
       "submitted": {
        "type": "boolean",
        "nullable": true
       },
       "canceled": {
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
 }
};
