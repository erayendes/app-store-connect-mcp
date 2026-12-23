// AUTO-GENERATED — do not edit by hand.
// Profile chunk: webhooks (8 operations, 4 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "apps.webhooks.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/webhooks",
    "description": "List the webhooks belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[webhooks]",
        "type": "array",
        "description": "the fields to include for returned resources of type webhooks Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "enabled",
          "eventTypes",
          "name",
          "url",
          "app",
          "deliveries"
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
    "name": "webhook_deliveries.create",
    "domain": "webhooks",
    "method": "POST",
    "path": "/v1/webhookDeliveries",
    "description": "Create a webhook delivery.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "WebhookDeliveryCreateRequest",
    "risk": "low"
  },
  {
    "name": "webhook_pings.create",
    "domain": "webhooks",
    "method": "POST",
    "path": "/v1/webhookPings",
    "description": "Ping a webhook to check your endpoint answers — Apple sends a test delivery to it and records the result. Nothing about the app changes.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "WebhookPingCreateRequest",
    "risk": "low"
  },
  {
    "name": "webhooks.create",
    "domain": "webhooks",
    "method": "POST",
    "path": "/v1/webhooks",
    "description": "Create a webhook so Apple pushes App Store Connect events to your endpoint.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "WebhookCreateRequest",
    "risk": "low"
  },
  {
    "name": "webhooks.delete",
    "domain": "webhooks",
    "method": "DELETE",
    "path": "/v1/webhooks/{id}",
    "description": "Delete a webhook.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "webhooks.deliveries.list",
    "domain": "webhooks",
    "method": "GET",
    "path": "/v1/webhooks/{id}/deliveries",
    "description": "List the deliveries belonging to a webhook.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[deliveryState]",
        "type": "array",
        "description": "filter by attribute 'deliveryState'",
        "enum": [
          "SUCCEEDED",
          "FAILED",
          "PENDING"
        ]
      },
      {
        "name": "filter[createdDateGreaterThanOrEqualTo]",
        "type": "array",
        "description": "filter by createdDateGreaterThanOrEqualTo"
      },
      {
        "name": "filter[createdDateLessThan]",
        "type": "array",
        "description": "filter by createdDateLessThan"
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
          "event"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "webhooks.get",
    "domain": "webhooks",
    "method": "GET",
    "path": "/v1/webhooks/{id}",
    "description": "Read one webhook by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[webhooks]",
        "type": "array",
        "description": "the fields to include for returned resources of type webhooks Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "enabled",
          "eventTypes",
          "name",
          "url",
          "app",
          "deliveries"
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
    "name": "webhooks.update",
    "domain": "webhooks",
    "method": "PATCH",
    "path": "/v1/webhooks/{id}",
    "description": "Update a webhook.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "WebhookUpdateRequest",
    "risk": "low"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "WebhookCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "webhooks"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "enabled": {
        "type": "boolean"
       },
       "eventTypes": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "ALTERNATIVE_DISTRIBUTION_PACKAGE_AVAILABLE_UPDATED",
          "ALTERNATIVE_DISTRIBUTION_PACKAGE_VERSION_CREATED",
          "ALTERNATIVE_DISTRIBUTION_TERRITORY_AVAILABILITY_UPDATED",
          "APP_STORE_VERSION_APP_VERSION_STATE_UPDATED",
          "BACKGROUND_ASSET_VERSION_APP_STORE_RELEASE_STATE_UPDATED",
          "BACKGROUND_ASSET_VERSION_EXTERNAL_BETA_RELEASE_STATE_UPDATED",
          "BACKGROUND_ASSET_VERSION_INTERNAL_BETA_RELEASE_CREATED",
          "BACKGROUND_ASSET_VERSION_STATE_UPDATED",
          "BETA_FEEDBACK_CRASH_SUBMISSION_CREATED",
          "BETA_FEEDBACK_SCREENSHOT_SUBMISSION_CREATED",
          "BUILD_BETA_DETAIL_EXTERNAL_BUILD_STATE_UPDATED",
          "BUILD_UPLOAD_STATE_UPDATED"
         ]
        }
       },
       "name": {
        "type": "string"
       },
       "secret": {
        "type": "string"
       },
       "url": {
        "type": "string",
        "format": "uri"
       }
      },
      "required": [
       "name",
       "secret",
       "eventTypes",
       "url",
       "enabled"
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
 "WebhookDeliveryCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "webhookDeliveries"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "template": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "webhookDeliveries"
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
       "template"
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
 "WebhookPingCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "webhookPings"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "webhook": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "webhooks"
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
       "webhook"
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
 "WebhookUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "webhooks"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "enabled": {
        "type": "boolean",
        "nullable": true
       },
       "eventTypes": {
        "type": "array",
        "items": {
         "type": "string",
         "enum": [
          "ALTERNATIVE_DISTRIBUTION_PACKAGE_AVAILABLE_UPDATED",
          "ALTERNATIVE_DISTRIBUTION_PACKAGE_VERSION_CREATED",
          "ALTERNATIVE_DISTRIBUTION_TERRITORY_AVAILABILITY_UPDATED",
          "APP_STORE_VERSION_APP_VERSION_STATE_UPDATED",
          "BACKGROUND_ASSET_VERSION_APP_STORE_RELEASE_STATE_UPDATED",
          "BACKGROUND_ASSET_VERSION_EXTERNAL_BETA_RELEASE_STATE_UPDATED",
          "BACKGROUND_ASSET_VERSION_INTERNAL_BETA_RELEASE_CREATED",
          "BACKGROUND_ASSET_VERSION_STATE_UPDATED",
          "BETA_FEEDBACK_CRASH_SUBMISSION_CREATED",
          "BETA_FEEDBACK_SCREENSHOT_SUBMISSION_CREATED",
          "BUILD_BETA_DETAIL_EXTERNAL_BUILD_STATE_UPDATED",
          "BUILD_UPLOAD_STATE_UPDATED"
         ]
        },
        "nullable": true
       },
       "name": {
        "type": "string",
        "nullable": true
       },
       "secret": {
        "type": "string",
        "nullable": true
       },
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
