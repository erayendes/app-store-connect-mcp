// AUTO-GENERATED — do not edit by hand.
// Profile chunk: background-assets (11 operations, 4 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "apps.background_assets.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/backgroundAssets",
    "description": "List the background assets belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
      {
        "name": "filter[assetPackIdentifier]",
        "type": "array",
        "description": "filter by attribute 'assetPackIdentifier'"
      },
      {
        "name": "filter[versions.locale]",
        "type": "array",
        "description": "filter by attribute 'versions.locale'"
      },
      {
        "name": "filter[versions.platforms]",
        "type": "array",
        "description": "filter by attribute 'versions.platforms'",
        "enum": [
          "IOS",
          "MAC_OS",
          "TV_OS",
          "VISION_OS"
        ]
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "assetPackIdentifier",
          "-assetPackIdentifier",
          "createdDate",
          "-createdDate"
        ]
      },
      {
        "name": "fields[backgroundAssets]",
        "type": "array",
        "description": "the fields to include for returned resources of type backgroundAssets Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "archived",
          "assetPackIdentifier",
          "createdDate",
          "usedBytes",
          "app",
          "versions",
          "appStoreVersion",
          "internalBetaVersion",
          "externalBetaVersion"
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
          "appStoreVersion",
          "internalBetaVersion",
          "externalBetaVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "background_asset_upload_files.update",
    "domain": "background_assets",
    "method": "PATCH",
    "path": "/v1/backgroundAssetUploadFiles/{id}",
    "description": "Update a background asset upload file.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BackgroundAssetUploadFileUpdateRequest",
    "risk": "low"
  },
  {
    "name": "background_asset_version_app_store_releases.get",
    "domain": "background_assets",
    "method": "GET",
    "path": "/v1/backgroundAssetVersionAppStoreReleases/{id}",
    "description": "Read one background asset version App Store release by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[backgroundAssetVersionAppStoreReleases]",
        "type": "array",
        "description": "the fields to include for returned resources of type backgroundAssetVersionAppStoreReleases Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "state",
          "backgroundAssetVersion"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "backgroundAssetVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "background_asset_version_external_beta_releases.get",
    "domain": "background_assets",
    "method": "GET",
    "path": "/v1/backgroundAssetVersionExternalBetaReleases/{id}",
    "description": "Read one background asset version external beta release by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[backgroundAssetVersionExternalBetaReleases]",
        "type": "array",
        "description": "the fields to include for returned resources of type backgroundAssetVersionExternalBetaReleases Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "state",
          "backgroundAssetVersion"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "backgroundAssetVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "background_asset_version_internal_beta_releases.get",
    "domain": "background_assets",
    "method": "GET",
    "path": "/v1/backgroundAssetVersionInternalBetaReleases/{id}",
    "description": "Read one background asset version internal beta release by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[backgroundAssetVersionInternalBetaReleases]",
        "type": "array",
        "description": "the fields to include for returned resources of type backgroundAssetVersionInternalBetaReleases Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "state",
          "backgroundAssetVersion"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "backgroundAssetVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "background_asset_versions.create",
    "domain": "background_assets",
    "method": "POST",
    "path": "/v1/backgroundAssetVersions",
    "description": "Create a background asset version.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BackgroundAssetVersionCreateRequest",
    "risk": "low"
  },
  {
    "name": "background_asset_versions.get",
    "domain": "background_assets",
    "method": "GET",
    "path": "/v1/backgroundAssetVersions/{id}",
    "description": "Read one background asset version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[backgroundAssetVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type backgroundAssetVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "createdDate",
          "platforms",
          "state",
          "stateDetails",
          "version",
          "locale",
          "backgroundAsset",
          "internalBetaRelease",
          "externalBetaRelease",
          "appStoreRelease",
          "assetFile",
          "manifestFile",
          "backgroundAssetUploadFiles"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "backgroundAsset",
          "internalBetaRelease",
          "externalBetaRelease",
          "appStoreRelease",
          "assetFile",
          "manifestFile"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "background_assets.create",
    "domain": "background_assets",
    "method": "POST",
    "path": "/v1/backgroundAssets",
    "description": "Add a downloadable resource pack — a Background Assets package holding large game or app content that iOS fetches separately, after install and outside the app bundle.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BackgroundAssetCreateRequest",
    "risk": "low"
  },
  {
    "name": "background_assets.get",
    "domain": "background_assets",
    "method": "GET",
    "path": "/v1/backgroundAssets/{id}",
    "description": "Read one background asset by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[backgroundAssets]",
        "type": "array",
        "description": "the fields to include for returned resources of type backgroundAssets Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "archived",
          "assetPackIdentifier",
          "createdDate",
          "usedBytes",
          "app",
          "versions",
          "appStoreVersion",
          "internalBetaVersion",
          "externalBetaVersion"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "appStoreVersion",
          "internalBetaVersion",
          "externalBetaVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "background_assets.update",
    "domain": "background_assets",
    "method": "PATCH",
    "path": "/v1/backgroundAssets/{id}",
    "description": "Update a background asset.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BackgroundAssetUpdateRequest",
    "risk": "low"
  },
  {
    "name": "background_assets.versions.list",
    "domain": "background_assets",
    "method": "GET",
    "path": "/v1/backgroundAssets/{id}/versions",
    "description": "List the versions belonging to a background asset.",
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
        "name": "filter[state]",
        "type": "array",
        "description": "filter by attribute 'state'",
        "enum": [
          "AWAITING_UPLOAD",
          "PROCESSING",
          "FAILED",
          "COMPLETE"
        ]
      },
      {
        "name": "filter[version]",
        "type": "array",
        "description": "filter by attribute 'version'"
      },
      {
        "name": "filter[internalBetaRelease.state]",
        "type": "array",
        "description": "filter by attribute 'internalBetaRelease.state'",
        "enum": [
          "READY_FOR_TESTING",
          "SUPERSEDED"
        ]
      },
      {
        "name": "filter[externalBetaRelease.state]",
        "type": "array",
        "description": "filter by attribute 'externalBetaRelease.state'",
        "enum": [
          "READY_FOR_BETA_SUBMISSION",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "REJECTED",
          "PROCESSING_FOR_TESTING",
          "READY_FOR_TESTING",
          "SUPERSEDED"
        ]
      },
      {
        "name": "filter[appStoreRelease.state]",
        "type": "array",
        "description": "filter by attribute 'appStoreRelease.state'",
        "enum": [
          "PREPARE_FOR_SUBMISSION",
          "READY_FOR_REVIEW",
          "WAITING_FOR_REVIEW",
          "IN_REVIEW",
          "ACCEPTED",
          "REJECTED",
          "PROCESSING_FOR_DISTRIBUTION",
          "READY_FOR_DISTRIBUTION",
          "SUPERSEDED"
        ]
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
        "name": "limit",
        "type": "number",
        "description": "maximum resources per page"
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "backgroundAsset",
          "internalBetaRelease",
          "externalBetaRelease",
          "appStoreRelease",
          "assetFile",
          "manifestFile"
        ]
      }
    ],
    "hasBody": false
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "BackgroundAssetCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "backgroundAssets"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "assetPackIdentifier": {
        "type": "string"
       }
      },
      "required": [
       "assetPackIdentifier"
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
 "BackgroundAssetUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "backgroundAssets"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "archived": {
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
 "BackgroundAssetUploadFileUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "backgroundAssetUploadFiles"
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
        "deprecated": true,
        "nullable": true
       },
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
 "BackgroundAssetVersionCreateRequest": {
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
     "relationships": {
      "type": "object",
      "properties": {
       "backgroundAsset": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "backgroundAssets"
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
       "backgroundAsset"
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
 }
};
