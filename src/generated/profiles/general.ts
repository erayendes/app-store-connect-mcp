// AUTO-GENERATED — do not edit by hand.
// Profile chunk: general (48 operations, 15 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "accessibility_declarations.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/accessibilityDeclarations",
    "description": "Create an accessibility declaration.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AccessibilityDeclarationCreateRequest",
    "risk": "public"
  },
  {
    "name": "accessibility_declarations.delete",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/accessibilityDeclarations/{id}",
    "description": "Delete an accessibility declaration.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "accessibility_declarations.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/accessibilityDeclarations/{id}",
    "description": "Read one accessibility declaration by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[accessibilityDeclarations]",
        "type": "array",
        "description": "the fields to include for returned resources of type accessibilityDeclarations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "deviceFamily",
          "state",
          "supportsAudioDescriptions",
          "supportsCaptions",
          "supportsDarkInterface",
          "supportsDifferentiateWithoutColorAlone",
          "supportsLargerText",
          "supportsReducedMotion",
          "supportsSufficientContrast",
          "supportsVoiceControl",
          "supportsVoiceover"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "accessibility_declarations.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/accessibilityDeclarations/{id}",
    "description": "Update an accessibility declaration.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AccessibilityDeclarationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "age_rating_declarations.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/ageRatingDeclarations/{id}",
    "description": "Answer Apple’s content questions to set the app’s age rating — violence, gambling, mature themes, unrestricted web access. The rating is derived from the answers rather than chosen.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AgeRatingDeclarationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "android_to_ios_app_mapping_details.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/androidToIosAppMappingDetails",
    "description": "Create an android to iOS app mapping detail.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AndroidToIosAppMappingDetailCreateRequest",
    "risk": "low"
  },
  {
    "name": "android_to_ios_app_mapping_details.delete",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/androidToIosAppMappingDetails/{id}",
    "description": "Delete an android to iOS app mapping detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "android_to_ios_app_mapping_details.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/androidToIosAppMappingDetails/{id}",
    "description": "Read one android to iOS app mapping detail by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[androidToIosAppMappingDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type androidToIosAppMappingDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "packageName",
          "appSigningKeyPublicCertificateSha256Fingerprints"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "android_to_ios_app_mapping_details.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/androidToIosAppMappingDetails/{id}",
    "description": "Update an android to iOS app mapping detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AndroidToIosAppMappingDetailUpdateRequest",
    "risk": "low"
  },
  {
    "name": "app_availabilities_v2.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v2/appAvailabilities",
    "description": "Set an app’s availability — the countries it is sold in. Submitting an empty list removes the app from all territories; submitting some limits it to those.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppAvailabilityV2CreateRequest",
    "risk": "release"
  },
  {
    "name": "app_availabilities_v2.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v2/appAvailabilities/{id}",
    "description": "Read one app availabilities (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appAvailabilities]",
        "type": "array",
        "description": "the fields to include for returned resources of type appAvailabilities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "availableInNewTerritories",
          "territoryAvailabilities"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "territoryAvailabilities"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_availabilities_v2.territory_availabilities.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v2/appAvailabilities/{id}/territoryAvailabilities",
    "description": "List the territory availabilities belonging to an app availabilities (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[territoryAvailabilities]",
        "type": "array",
        "description": "the fields to include for returned resources of type territoryAvailabilities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "available",
          "releaseDate",
          "preOrderEnabled",
          "preOrderPublishDate",
          "contentStatuses",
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
    "name": "app_categories.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appCategories/{id}",
    "description": "Read one app category by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appCategories]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCategories Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "platforms",
          "subcategories",
          "parent"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_categories.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appCategories",
    "description": "List app categories.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[platforms]",
        "type": "array",
        "description": "filter by attribute 'platforms'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "exists[parent]",
        "type": "boolean",
        "description": "filter by existence or non-existence of related 'parent'"
      },
      {
        "name": "fields[appCategories]",
        "type": "array",
        "description": "the fields to include for returned resources of type appCategories Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "platforms",
          "subcategories",
          "parent"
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
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_categories.parent.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appCategories/{id}/parent",
    "description": "Read the parent for an app category.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "app_categories.subcategories.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appCategories/{id}/subcategories",
    "description": "List the subcategories belonging to an app category.",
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
    "name": "app_info_localizations.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/appInfoLocalizations",
    "description": "Add a new language for the app-level listing fields: name, subtitle, privacy policy.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppInfoLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "app_info_localizations.delete",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/appInfoLocalizations/{id}",
    "description": "Delete an app info localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "app_info_localizations.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfoLocalizations/{id}",
    "description": "Read one app info localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appInfoLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appInfoLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "subtitle",
          "privacyPolicyUrl",
          "privacyChoicesUrl",
          "privacyPolicyText",
          "appInfo"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "appInfo"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_info_localizations.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/appInfoLocalizations/{id}",
    "description": "Update the listing title (Apple's field is called the name), subtitle or privacy policy text for one language. Name and subtitle are capped at 30 characters.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppInfoLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_infos.age_rating_declaration.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/ageRatingDeclaration",
    "description": "Read the age rating declaration for an app info.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "app_infos.app_info_localizations.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/appInfoLocalizations",
    "description": "List the app info localizations belonging to an app info.",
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
        "name": "fields[appInfoLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type appInfoLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "subtitle",
          "privacyPolicyUrl",
          "privacyChoicesUrl",
          "privacyPolicyText",
          "appInfo"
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
          "appInfo"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}",
    "description": "Read one app info by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appInfos]",
        "type": "array",
        "description": "the fields to include for returned resources of type appInfos Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "appStoreState",
          "state",
          "appStoreAgeRating",
          "australiaAgeRating",
          "brazilAgeRating",
          "brazilAgeRatingV2",
          "franceAgeRating",
          "koreaAgeRating",
          "app",
          "ageRatingDeclaration",
          "appInfoLocalizations",
          "primaryCategory",
          "primarySubcategoryOne",
          "primarySubcategoryTwo",
          "secondaryCategory",
          "secondarySubcategoryOne",
          "secondarySubcategoryTwo",
          "territoryAgeRatings"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "ageRatingDeclaration",
          "appInfoLocalizations",
          "primaryCategory",
          "primarySubcategoryOne",
          "primarySubcategoryTwo",
          "secondaryCategory",
          "secondarySubcategoryOne",
          "secondarySubcategoryTwo"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.primary_category.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/primaryCategory",
    "description": "Read the primary category for an app info.",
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
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.primary_subcategory_one.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/primarySubcategoryOne",
    "description": "Read the primary subcategory one for an app info.",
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
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.primary_subcategory_two.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/primarySubcategoryTwo",
    "description": "Read the primary subcategory two for an app info.",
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
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.secondary_category.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/secondaryCategory",
    "description": "Read the secondary category for an app info.",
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
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.secondary_subcategory_one.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/secondarySubcategoryOne",
    "description": "Read the secondary subcategory one for an app info.",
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
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.secondary_subcategory_two.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/secondarySubcategoryTwo",
    "description": "Read the secondary subcategory two for an app info.",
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
          "subcategories",
          "parent"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "app_infos.territory_age_ratings.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appInfos/{id}/territoryAgeRatings",
    "description": "List the territory age ratings belonging to an app info.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[territoryAgeRatings]",
        "type": "array",
        "description": "the fields to include for returned resources of type territoryAgeRatings Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "appStoreAgeRating",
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
    "name": "app_infos.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/appInfos/{id}",
    "description": "Change an app’s primary and secondary App Store category and its subcategories. These belong to the app rather than to a version, so changing them here changes them for every version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppInfoUpdateRequest",
    "risk": "public"
  },
  {
    "name": "app_tags.territories.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/appTags/{id}/territories",
    "description": "List the territories belonging to an app tag.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[territories]",
        "type": "array",
        "description": "the fields to include for returned resources of type territories Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "currency"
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
    "name": "app_tags.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/appTags/{id}",
    "description": "Update an app tag.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppTagUpdateRequest",
    "risk": "low"
  },
  {
    "name": "apps.accessibility_declarations.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/accessibilityDeclarations",
    "description": "List the accessibility declarations belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[deviceFamily]",
        "type": "array",
        "description": "filter by attribute 'deviceFamily'",
        "enum": [
          "IPHONE",
          "IPAD",
          "APPLE_TV",
          "APPLE_WATCH",
          "MAC",
          "VISION"
        ]
      },
      {
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "DRAFT",
          "PUBLISHED",
          "REPLACED"
        ]
      },
      {
        "name": "fields[accessibilityDeclarations]",
        "type": "array",
        "description": "the fields to include for returned resources of type accessibilityDeclarations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "deviceFamily",
          "state",
          "supportsAudioDescriptions",
          "supportsCaptions",
          "supportsDarkInterface",
          "supportsDifferentiateWithoutColorAlone",
          "supportsLargerText",
          "supportsReducedMotion",
          "supportsSufficientContrast",
          "supportsVoiceControl",
          "supportsVoiceover"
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
    "name": "apps.android_to_ios_app_mapping_details.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/androidToIosAppMappingDetails",
    "description": "List the android to iOS app mapping details belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[androidToIosAppMappingDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type androidToIosAppMappingDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "packageName",
          "appSigningKeyPublicCertificateSha256Fingerprints"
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
    "name": "apps.app_availability_v2.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appAvailabilityV2",
    "description": "Read the app availability (v2) for an app.",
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
          "territoryAvailabilities"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_infos.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appInfos",
    "description": "List the app infos belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[appInfos]",
        "type": "array",
        "description": "the fields to include for returned resources of type appInfos Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "appStoreState",
          "state",
          "appStoreAgeRating",
          "australiaAgeRating",
          "brazilAgeRating",
          "brazilAgeRatingV2",
          "franceAgeRating",
          "koreaAgeRating",
          "app",
          "ageRatingDeclaration",
          "appInfoLocalizations",
          "primaryCategory",
          "primarySubcategoryOne",
          "primarySubcategoryTwo",
          "secondaryCategory",
          "secondarySubcategoryOne",
          "secondarySubcategoryTwo",
          "territoryAgeRatings"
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
          "ageRatingDeclaration",
          "appInfoLocalizations",
          "primaryCategory",
          "primarySubcategoryOne",
          "primarySubcategoryTwo",
          "secondaryCategory",
          "secondarySubcategoryOne",
          "secondarySubcategoryTwo"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.app_tags.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/appTags",
    "description": "List the app tags belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[visibleInAppStore]",
        "type": "array",
        "description": "filter by attribute 'visibleInAppStore'"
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
        "name": "fields[appTags]",
        "type": "array",
        "description": "the fields to include for returned resources of type appTags Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "visibleInAppStore",
          "territories"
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
          "territories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.end_user_license_agreement.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/endUserLicenseAgreement",
    "description": "Read the end user license agreement for an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "apps.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/apps/{id}",
    "description": "Update an app.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AppUpdateRequest",
    "risk": "public"
  },
  {
    "name": "end_app_availability_pre_orders.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/endAppAvailabilityPreOrders",
    "description": "Create an end app availability pre order.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "EndAppAvailabilityPreOrderCreateRequest",
    "risk": "release"
  },
  {
    "name": "end_user_license_agreements.create",
    "domain": "apps",
    "method": "POST",
    "path": "/v1/endUserLicenseAgreements",
    "description": "Create an end user license agreement.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "EndUserLicenseAgreementCreateRequest",
    "risk": "public"
  },
  {
    "name": "end_user_license_agreements.delete",
    "domain": "apps",
    "method": "DELETE",
    "path": "/v1/endUserLicenseAgreements/{id}",
    "description": "Delete an end user license agreement.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "end_user_license_agreements.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/endUserLicenseAgreements/{id}",
    "description": "Read one end user license agreement by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[endUserLicenseAgreements]",
        "type": "array",
        "description": "the fields to include for returned resources of type endUserLicenseAgreements Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "agreementText",
          "app",
          "territories"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "territories"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "end_user_license_agreements.territories.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/endUserLicenseAgreements/{id}/territories",
    "description": "List the territories belonging to an end user license agreement.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[territories]",
        "type": "array",
        "description": "the fields to include for returned resources of type territories Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "currency"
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
    "name": "end_user_license_agreements.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/endUserLicenseAgreements/{id}",
    "description": "Update an end user license agreement.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "EndUserLicenseAgreementUpdateRequest",
    "risk": "public"
  },
  {
    "name": "territories.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/territories",
    "description": "List territories.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[territories]",
        "type": "array",
        "description": "the fields to include for returned resources of type territories Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "currency"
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
    "name": "territory_availabilities.update",
    "domain": "apps",
    "method": "PATCH",
    "path": "/v1/territoryAvailabilities/{id}",
    "description": "Update a territory availability.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "TerritoryAvailabilityUpdateRequest",
    "risk": "release"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "AccessibilityDeclarationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "accessibilityDeclarations"
      ]
     },
     "attributes": {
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
       "supportsAudioDescriptions": {
        "type": "boolean",
        "nullable": true
       },
       "supportsCaptions": {
        "type": "boolean",
        "nullable": true
       },
       "supportsDarkInterface": {
        "type": "boolean",
        "nullable": true
       },
       "supportsDifferentiateWithoutColorAlone": {
        "type": "boolean",
        "nullable": true
       },
       "supportsLargerText": {
        "type": "boolean",
        "nullable": true
       },
       "supportsReducedMotion": {
        "type": "boolean",
        "nullable": true
       },
       "supportsSufficientContrast": {
        "type": "boolean",
        "nullable": true
       },
       "supportsVoiceControl": {
        "type": "boolean",
        "nullable": true
       },
       "supportsVoiceover": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "deviceFamily"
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
 "AccessibilityDeclarationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "accessibilityDeclarations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "publish": {
        "type": "boolean",
        "nullable": true
       },
       "supportsAudioDescriptions": {
        "type": "boolean",
        "nullable": true
       },
       "supportsCaptions": {
        "type": "boolean",
        "nullable": true
       },
       "supportsDarkInterface": {
        "type": "boolean",
        "nullable": true
       },
       "supportsDifferentiateWithoutColorAlone": {
        "type": "boolean",
        "nullable": true
       },
       "supportsLargerText": {
        "type": "boolean",
        "nullable": true
       },
       "supportsReducedMotion": {
        "type": "boolean",
        "nullable": true
       },
       "supportsSufficientContrast": {
        "type": "boolean",
        "nullable": true
       },
       "supportsVoiceControl": {
        "type": "boolean",
        "nullable": true
       },
       "supportsVoiceover": {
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
 "AgeRatingDeclarationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "ageRatingDeclarations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "advertising": {
        "type": "boolean",
        "nullable": true
       },
       "alcoholTobaccoOrDrugUseOrReferences": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "contests": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "datingAndRelationships": {
        "type": "boolean",
        "nullable": true
       },
       "gambling": {
        "type": "boolean",
        "nullable": true
       },
       "gamblingSimulated": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "gunsOrOtherWeapons": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "healthOrWellnessTopics": {
        "type": "boolean",
        "nullable": true
       },
       "kidsAgeBand": {
        "type": "string",
        "enum": [
         "FIVE_AND_UNDER",
         "SIX_TO_EIGHT",
         "NINE_TO_ELEVEN"
        ]
       },
       "lootBox": {
        "type": "boolean",
        "nullable": true
       },
       "medicalOrTreatmentInformation": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "messagingAndChat": {
        "type": "boolean",
        "nullable": true
       },
       "parentalControls": {
        "type": "boolean",
        "nullable": true
       },
       "profanityOrCrudeHumor": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "ageAssurance": {
        "type": "boolean",
        "nullable": true
       },
       "sexualContentGraphicAndNudity": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "sexualContentOrNudity": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "sharedLocation": {
        "type": "boolean",
        "nullable": true
       },
       "socialMedia": {
        "type": "boolean",
        "nullable": true
       },
       "socialMediaAgeRestricted": {
        "type": "boolean",
        "nullable": true
       },
       "horrorOrFearThemes": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "matureOrSuggestiveThemes": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "unrestrictedWebAccess": {
        "type": "boolean",
        "nullable": true
       },
       "userGeneratedContent": {
        "type": "boolean",
        "nullable": true
       },
       "violenceCartoonOrFantasy": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "violenceRealisticProlongedGraphicOrSadistic": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "violenceRealistic": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "INFREQUENT_OR_MILD",
         "FREQUENT_OR_INTENSE",
         "INFREQUENT",
         "FREQUENT"
        ]
       },
       "ageRatingOverride": {
        "type": "string",
        "deprecated": true,
        "nullable": true,
        "enum": [
         "NONE",
         "NINE_PLUS",
         "THIRTEEN_PLUS",
         "SIXTEEN_PLUS",
         "SEVENTEEN_PLUS",
         "UNRATED"
        ]
       },
       "ageRatingOverrideV2": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "NINE_PLUS",
         "THIRTEEN_PLUS",
         "SIXTEEN_PLUS",
         "EIGHTEEN_PLUS",
         "UNRATED"
        ]
       },
       "koreaAgeRatingOverride": {
        "type": "string",
        "nullable": true,
        "enum": [
         "NONE",
         "ALL",
         "TWELVE_PLUS",
         "FIFTEEN_PLUS",
         "NINETEEN_PLUS"
        ]
       },
       "gracRatingClassificationNumber": {
        "type": "string",
        "nullable": true
       },
       "developerAgeRatingInfoUrl": {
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
 "AndroidToIosAppMappingDetailCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "androidToIosAppMappingDetails"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "packageName": {
        "type": "string"
       },
       "appSigningKeyPublicCertificateSha256Fingerprints": {
        "type": "array",
        "items": {
         "type": "string"
        }
       }
      },
      "required": [
       "appSigningKeyPublicCertificateSha256Fingerprints",
       "packageName"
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
 "AndroidToIosAppMappingDetailUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "androidToIosAppMappingDetails"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "packageName": {
        "type": "string",
        "nullable": true
       },
       "appSigningKeyPublicCertificateSha256Fingerprints": {
        "type": "array",
        "items": {
         "type": "string"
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
 "AppAvailabilityV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appAvailabilities"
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
       "territoryAvailabilities": {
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
              "territoryAvailabilities"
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
       "territoryAvailabilities"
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
        "territoryAvailabilities"
       ]
      },
      "id": {
       "type": "string"
      },
      "attributes": {
       "type": "object",
       "properties": {
        "available": {
         "type": "boolean",
         "nullable": true
        },
        "releaseDate": {
         "type": "string",
         "format": "date",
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
 "AppInfoLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appInfoLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "locale": {
        "type": "string"
       },
       "name": {
        "type": "string"
       },
       "subtitle": {
        "type": "string",
        "nullable": true
       },
       "privacyPolicyUrl": {
        "type": "string",
        "nullable": true
       },
       "privacyChoicesUrl": {
        "type": "string",
        "nullable": true
       },
       "privacyPolicyText": {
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
       "appInfo": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appInfos"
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
       "appInfo"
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
 "AppInfoLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appInfoLocalizations"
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
       "subtitle": {
        "type": "string",
        "nullable": true
       },
       "privacyPolicyUrl": {
        "type": "string",
        "nullable": true
       },
       "privacyChoicesUrl": {
        "type": "string",
        "nullable": true
       },
       "privacyPolicyText": {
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
 "AppInfoUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appInfos"
      ]
     },
     "id": {
      "type": "string"
     },
     "relationships": {
      "type": "object",
      "properties": {
       "primaryCategory": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCategories"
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
       "primarySubcategoryOne": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCategories"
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
       "primarySubcategoryTwo": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCategories"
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
       "secondaryCategory": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCategories"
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
       "secondarySubcategoryOne": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCategories"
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
       "secondarySubcategoryTwo": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "appCategories"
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
 "AppTagUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "appTags"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "visibleInAppStore": {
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
 "AppUpdateRequest": {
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
     },
     "attributes": {
      "type": "object",
      "properties": {
       "accessibilityUrl": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "bundleId": {
        "type": "string",
        "nullable": true
       },
       "primaryLocale": {
        "type": "string",
        "nullable": true
       },
       "subscriptionStatusUrl": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "subscriptionStatusUrlVersion": {
        "type": "string",
        "enum": [
         "V1",
         "V2"
        ]
       },
       "subscriptionStatusUrlForSandbox": {
        "type": "string",
        "format": "uri",
        "nullable": true
       },
       "subscriptionStatusUrlVersionForSandbox": {
        "type": "string",
        "enum": [
         "V1",
         "V2"
        ]
       },
       "contentRightsDeclaration": {
        "type": "string",
        "nullable": true,
        "enum": [
         "DOES_NOT_USE_THIRD_PARTY_CONTENT",
         "USES_THIRD_PARTY_CONTENT"
        ]
       },
       "streamlinedPurchasingEnabled": {
        "type": "boolean",
        "nullable": true
       },
       "groupPurchaseInvitationMode": {
        "type": "string",
        "nullable": true,
        "enum": [
         "APPLE_HOSTED",
         "DEVELOPER_HOSTED"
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
 "EndAppAvailabilityPreOrderCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "endAppAvailabilityPreOrders"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "territoryAvailabilities": {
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
              "territoryAvailabilities"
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
       "territoryAvailabilities"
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
 "EndUserLicenseAgreementCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "endUserLicenseAgreements"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "agreementText": {
        "type": "string"
       }
      },
      "required": [
       "agreementText"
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
       "territories": {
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
       "app",
       "territories"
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
 "EndUserLicenseAgreementUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "endUserLicenseAgreements"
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
     },
     "relationships": {
      "type": "object",
      "properties": {
       "territories": {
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
 "TerritoryAvailabilityUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "territoryAvailabilities"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "available": {
        "type": "boolean",
        "nullable": true
       },
       "releaseDate": {
        "type": "string",
        "format": "date",
        "nullable": true
       },
       "preOrderEnabled": {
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
