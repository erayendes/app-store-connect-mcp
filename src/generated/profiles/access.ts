// AUTO-GENERATED — do not edit by hand.
// Profile chunk: access (16 operations, 5 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "sandbox_testers_clear_purchase_history_request_v2.create",
    "domain": "sandbox",
    "method": "POST",
    "path": "/v2/sandboxTestersClearPurchaseHistoryRequest",
    "description": "Create a sandbox testers clear purchase history request (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SandboxTestersClearPurchaseHistoryRequestV2CreateRequest",
    "risk": "access"
  },
  {
    "name": "sandbox_testers_v2.list",
    "domain": "sandbox",
    "method": "GET",
    "path": "/v2/sandboxTesters",
    "description": "List sandbox testers (v2).",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[sandboxTesters]",
        "type": "array",
        "description": "the fields to include for returned resources of type sandboxTesters Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "firstName",
          "lastName",
          "acAccountName",
          "territory",
          "applePayCompatible",
          "interruptPurchases",
          "subscriptionRenewalRate"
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
    "name": "sandbox_testers_v2.update",
    "domain": "sandbox",
    "method": "PATCH",
    "path": "/v2/sandboxTesters/{id}",
    "description": "Update a sandbox testers (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "SandboxTesterV2UpdateRequest",
    "risk": "access"
  },
  {
    "name": "user_invitations.create",
    "domain": "users",
    "method": "POST",
    "path": "/v1/userInvitations",
    "description": "Invite someone to your App Store Connect team by email, with the role they get on arrival. They are not a member until they accept.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "UserInvitationCreateRequest",
    "risk": "access"
  },
  {
    "name": "user_invitations.delete",
    "domain": "users",
    "method": "DELETE",
    "path": "/v1/userInvitations/{id}",
    "description": "Delete a user invitation.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "user_invitations.get",
    "domain": "users",
    "method": "GET",
    "path": "/v1/userInvitations/{id}",
    "description": "Read one user invitation by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[userInvitations]",
        "type": "array",
        "description": "the fields to include for returned resources of type userInvitations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "email",
          "firstName",
          "lastName",
          "expirationDate",
          "roles",
          "allAppsVisible",
          "provisioningAllowed",
          "visibleApps"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "visibleApps"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "user_invitations.list",
    "domain": "users",
    "method": "GET",
    "path": "/v1/userInvitations",
    "description": "List user invitations.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[email]",
        "type": "array",
        "description": "filter by attribute 'email'"
      },
      {
        "name": "filter[roles]",
        "type": "array",
        "description": "filter by attribute 'roles'",
        "enum": [
          "ADMIN",
          "FINANCE",
          "ACCOUNT_HOLDER",
          "SALES",
          "MARKETING",
          "APP_MANAGER",
          "DEVELOPER",
          "ACCESS_TO_REPORTS",
          "CUSTOMER_SUPPORT",
          "CREATE_APPS",
          "CLOUD_MANAGED_DEVELOPER_ID",
          "CLOUD_MANAGED_APP_DISTRIBUTION",
          "GENERATE_INDIVIDUAL_KEYS"
        ]
      },
      {
        "name": "filter[visibleApps]",
        "type": "array",
        "description": "filter by id(s) of related 'visibleApps' Takes a 'visibleApps' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "email",
          "-email",
          "lastName",
          "-lastName"
        ]
      },
      {
        "name": "fields[userInvitations]",
        "type": "array",
        "description": "the fields to include for returned resources of type userInvitations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "email",
          "firstName",
          "lastName",
          "expirationDate",
          "roles",
          "allAppsVisible",
          "provisioningAllowed",
          "visibleApps"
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
          "visibleApps"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "user_invitations.visible_apps.list",
    "domain": "users",
    "method": "GET",
    "path": "/v1/userInvitations/{id}/visibleApps",
    "description": "List the visible apps belonging to a user invitation.",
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
    "name": "users.delete",
    "domain": "users",
    "method": "DELETE",
    "path": "/v1/users/{id}",
    "description": "Delete a user.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "users.get",
    "domain": "users",
    "method": "GET",
    "path": "/v1/users/{id}",
    "description": "Read one user by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[users]",
        "type": "array",
        "description": "the fields to include for returned resources of type users Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "username",
          "firstName",
          "lastName",
          "roles",
          "allAppsVisible",
          "provisioningAllowed",
          "visibleApps"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "visibleApps"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "users.list",
    "domain": "users",
    "method": "GET",
    "path": "/v1/users",
    "description": "List team members with access to your App Store Connect account.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[username]",
        "type": "array",
        "description": "filter by attribute 'username'"
      },
      {
        "name": "filter[roles]",
        "type": "array",
        "description": "filter by attribute 'roles'",
        "enum": [
          "ADMIN",
          "FINANCE",
          "ACCOUNT_HOLDER",
          "SALES",
          "MARKETING",
          "APP_MANAGER",
          "DEVELOPER",
          "ACCESS_TO_REPORTS",
          "CUSTOMER_SUPPORT",
          "CREATE_APPS",
          "CLOUD_MANAGED_DEVELOPER_ID",
          "CLOUD_MANAGED_APP_DISTRIBUTION",
          "GENERATE_INDIVIDUAL_KEYS"
        ]
      },
      {
        "name": "filter[visibleApps]",
        "type": "array",
        "description": "filter by id(s) of related 'visibleApps' Takes a 'visibleApps' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "username",
          "-username",
          "lastName",
          "-lastName"
        ]
      },
      {
        "name": "fields[users]",
        "type": "array",
        "description": "the fields to include for returned resources of type users Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "username",
          "firstName",
          "lastName",
          "roles",
          "allAppsVisible",
          "provisioningAllowed",
          "visibleApps"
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
          "visibleApps"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "users.update",
    "domain": "users",
    "method": "PATCH",
    "path": "/v1/users/{id}",
    "description": "Change a team member’s role and which apps they can reach — Admin, App Manager, Developer, Marketing or Finance permissions. Edits an existing member; it does not invite anyone.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "UserUpdateRequest",
    "risk": "access"
  },
  {
    "name": "users.visible_apps.add",
    "domain": "users",
    "method": "POST",
    "path": "/v1/users/{id}/relationships/visibleApps",
    "description": "Link visible apps to a user.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "UserVisibleAppsLinkagesRequest",
    "risk": "access"
  },
  {
    "name": "users.visible_apps.list",
    "domain": "users",
    "method": "GET",
    "path": "/v1/users/{id}/visibleApps",
    "description": "List the visible apps belonging to a user.",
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
    "name": "users.visible_apps.remove",
    "domain": "users",
    "method": "DELETE",
    "path": "/v1/users/{id}/relationships/visibleApps",
    "description": "Unlink visible apps from a user.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "UserVisibleAppsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "users.visible_apps.replace",
    "domain": "users",
    "method": "PATCH",
    "path": "/v1/users/{id}/relationships/visibleApps",
    "description": "Replace the full set of visible apps linked to a user.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "UserVisibleAppsLinkagesRequest",
    "risk": "access"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "SandboxTesterV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "sandboxTesters"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "territory": {
        "type": "string",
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
         "CIV",
         "CMR",
         "COD",
         "COG",
         "COK",
         "COL",
         "COM",
         "CPV",
         "CRI",
         "CUB",
         "CUW",
         "CXR",
         "CYM",
         "CYP",
         "CZE",
         "DEU",
         "DJI",
         "DMA",
         "DNK",
         "DOM",
         "DZA",
         "ECU",
         "EGY",
         "ERI",
         "ESP",
         "EST",
         "ETH",
         "FIN",
         "FJI",
         "FLK",
         "FRA",
         "FRO",
         "FSM",
         "GAB",
         "GBR",
         "GEO",
         "GGY",
         "GHA",
         "GIB",
         "GIN",
         "GLP",
         "GMB",
         "GNB",
         "GNQ",
         "GRC",
         "GRD",
         "GRL",
         "GTM",
         "GUF",
         "GUM",
         "GUY",
         "HKG",
         "HND",
         "HRV",
         "HTI",
         "HUN",
         "IDN",
         "IMN",
         "IND",
         "IRL",
         "IRQ",
         "ISL",
         "ISR",
         "ITA",
         "JAM",
         "JEY",
         "JOR",
         "JPN",
         "KAZ",
         "KEN",
         "KGZ",
         "KHM",
         "KIR",
         "KNA",
         "KOR",
         "KWT",
         "LAO",
         "LBN",
         "LBR",
         "LBY",
         "LCA",
         "LIE",
         "LKA",
         "LSO",
         "LTU",
         "LUX",
         "LVA",
         "MAC",
         "MAR",
         "MCO",
         "MDA",
         "MDG",
         "MDV",
         "MEX",
         "MHL",
         "MKD",
         "MLI",
         "MLT",
         "MMR",
         "MNE",
         "MNG",
         "MNP",
         "MOZ",
         "MRT",
         "MSR",
         "MTQ",
         "MUS",
         "MWI",
         "MYS",
         "MYT",
         "NAM",
         "NCL",
         "NER",
         "NFK",
         "NGA",
         "NIC",
         "NIU",
         "NLD",
         "NOR",
         "NPL",
         "NRU",
         "NZL",
         "OMN",
         "PAK",
         "PAN",
         "PER",
         "PHL",
         "PLW",
         "PNG",
         "POL",
         "PRI",
         "PRT",
         "PRY",
         "PSE",
         "PYF",
         "QAT",
         "REU",
         "ROU",
         "RUS",
         "RWA",
         "SAU",
         "SEN",
         "SGP",
         "SHN",
         "SLB",
         "SLE",
         "SLV",
         "SMR",
         "SOM",
         "SPM",
         "SRB",
         "SSD",
         "STP",
         "SUR",
         "SVK",
         "SVN",
         "SWE",
         "SWZ",
         "SXM",
         "SYC",
         "TCA",
         "TCD",
         "TGO",
         "THA",
         "TJK",
         "TKM",
         "TLS",
         "TON",
         "TTO",
         "TUN",
         "TUR",
         "TUV",
         "TWN",
         "TZA",
         "UGA",
         "UKR",
         "UMI",
         "URY",
         "USA",
         "UZB",
         "VAT",
         "VCT",
         "VEN",
         "VGB",
         "VIR",
         "VNM",
         "VUT",
         "WLF",
         "WSM",
         "XKS",
         "YEM",
         "ZAF",
         "ZMB",
         "ZWE"
        ]
       },
       "interruptPurchases": {
        "type": "boolean",
        "nullable": true
       },
       "subscriptionRenewalRate": {
        "type": "string",
        "nullable": true,
        "enum": [
         "MONTHLY_RENEWAL_EVERY_ONE_HOUR",
         "MONTHLY_RENEWAL_EVERY_THIRTY_MINUTES",
         "MONTHLY_RENEWAL_EVERY_FIFTEEN_MINUTES",
         "MONTHLY_RENEWAL_EVERY_FIVE_MINUTES",
         "MONTHLY_RENEWAL_EVERY_THREE_MINUTES"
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
 "SandboxTestersClearPurchaseHistoryRequestV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "sandboxTestersClearPurchaseHistoryRequest"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "sandboxTesters": {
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
              "sandboxTesters"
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
       "sandboxTesters"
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
 "UserInvitationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "userInvitations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "email": {
        "type": "string",
        "format": "email"
       },
       "firstName": {
        "type": "string"
       },
       "lastName": {
        "type": "string"
       },
       "roles": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "ADMIN",
          "FINANCE",
          "ACCOUNT_HOLDER",
          "SALES",
          "MARKETING",
          "APP_MANAGER",
          "DEVELOPER",
          "ACCESS_TO_REPORTS",
          "CUSTOMER_SUPPORT",
          "CREATE_APPS",
          "CLOUD_MANAGED_DEVELOPER_ID",
          "CLOUD_MANAGED_APP_DISTRIBUTION",
          "GENERATE_INDIVIDUAL_KEYS"
         ]
        }
       },
       "allAppsVisible": {
        "type": "boolean",
        "nullable": true
       },
       "provisioningAllowed": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "firstName",
       "lastName",
       "roles",
       "email"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "visibleApps": {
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
 "UserUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "users"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "roles": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "ADMIN",
          "FINANCE",
          "ACCOUNT_HOLDER",
          "SALES",
          "MARKETING",
          "APP_MANAGER",
          "DEVELOPER",
          "ACCESS_TO_REPORTS",
          "CUSTOMER_SUPPORT",
          "CREATE_APPS",
          "CLOUD_MANAGED_DEVELOPER_ID",
          "CLOUD_MANAGED_APP_DISTRIBUTION",
          "GENERATE_INDIVIDUAL_KEYS"
         ]
        },
        "nullable": true
       },
       "allAppsVisible": {
        "type": "boolean",
        "nullable": true
       },
       "provisioningAllowed": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "visibleApps": {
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
 "UserVisibleAppsLinkagesRequest": {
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
 }
};
