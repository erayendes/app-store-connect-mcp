// AUTO-GENERATED — do not edit by hand.
// Profile chunk: analytics (17 operations, 1 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "analytics_report_instances.get",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/analyticsReportInstances/{id}",
    "description": "Read one analytics report instance by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[analyticsReportInstances]",
        "type": "array",
        "description": "the fields to include for returned resources of type analyticsReportInstances Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "granularity",
          "processingDate",
          "segments"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "analytics_report_instances.segments.list",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/analyticsReportInstances/{id}/segments",
    "description": "List the segments belonging to an analytics report instance.",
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
    "name": "analytics_report_requests.create",
    "domain": "analytics",
    "method": "POST",
    "path": "/v1/analyticsReportRequests",
    "description": "Ask Apple to start producing analytics for an app — the product usage numbers behind downloads, sessions, retention and crashes. ONE_TIME_SNAPSHOT covers the past 365 days; ONGOING keeps going as new data arrives. Nothing is downloadable straight away: a fresh request has no instances for a day or more.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "AnalyticsReportRequestCreateRequest",
    "risk": "low"
  },
  {
    "name": "analytics_report_requests.delete",
    "domain": "analytics",
    "method": "DELETE",
    "path": "/v1/analyticsReportRequests/{id}",
    "description": "Delete an analytics report request.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "analytics_report_requests.get",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/analyticsReportRequests/{id}",
    "description": "Read one analytics report request by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[analyticsReportRequests]",
        "type": "array",
        "description": "the fields to include for returned resources of type analyticsReportRequests Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "accessType",
          "stoppedDueToInactivity",
          "reports"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "reports"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "analytics_report_requests.reports.list",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/analyticsReportRequests/{id}/reports",
    "description": "List the reports belonging to an analytics report request.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[category]",
        "type": "array",
        "description": "filter by attribute 'category'",
        "enum": [
          "APP_USAGE",
          "APP_STORE_ENGAGEMENT",
          "COMMERCE",
          "FRAMEWORK_USAGE",
          "PERFORMANCE"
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
    "name": "analytics_report_segments.get",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/analyticsReportSegments/{id}",
    "description": "Read one segment: a short-lived signed URL plus its checksum and byte size. The rows are gzipped TSV at that URL — this response carries the link, not the data.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[analyticsReportSegments]",
        "type": "array",
        "description": "the fields to include for returned resources of type analyticsReportSegments Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "checksum",
          "sizeInBytes",
          "url"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "analytics_reports.get",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/analyticsReports/{id}",
    "description": "Read one analytics report by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[analyticsReports]",
        "type": "array",
        "description": "the fields to include for returned resources of type analyticsReports Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "category",
          "instances"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "analytics_reports.instances.list",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/analyticsReports/{id}/instances",
    "description": "List the instances belonging to an analytics report.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[granularity]",
        "type": "array",
        "description": "filter by attribute 'granularity'",
        "enum": [
          "DAILY",
          "WEEKLY",
          "MONTHLY"
        ]
      },
      {
        "name": "filter[processingDate]",
        "type": "array",
        "description": "filter by attribute 'processingDate'"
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
    "name": "apps.analytics_report_requests.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/analyticsReportRequests",
    "description": "List the analytics report requests belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[accessType]",
        "type": "array",
        "description": "filter by attribute 'accessType'",
        "enum": [
          "ONE_TIME_SNAPSHOT",
          "ONGOING"
        ]
      },
      {
        "name": "fields[analyticsReportRequests]",
        "type": "array",
        "description": "the fields to include for returned resources of type analyticsReportRequests Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "accessType",
          "stoppedDueToInactivity",
          "reports"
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
          "reports"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.perf_power_metrics.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/perfPowerMetrics",
    "description": "List the perf power metrics belonging to an app.",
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
          "IOS"
        ]
      },
      {
        "name": "filter[metricType]",
        "type": "array",
        "description": "filter by attribute 'metricType'",
        "enum": [
          "DISK",
          "HANG",
          "BATTERY",
          "LAUNCH",
          "MEMORY",
          "ANIMATION",
          "TERMINATION",
          "STORAGE"
        ]
      },
      {
        "name": "filter[deviceType]",
        "type": "array",
        "description": "filter by attribute 'deviceType'"
      }
    ],
    "hasBody": false,
    "accept": "application/vnd.apple.xcode-metrics+json"
  },
  {
    "name": "apps.performance_overviews.list",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/performanceOverviews",
    "description": "List the performance overviews belonging to an app.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[deviceType]",
        "type": "array",
        "description": "filter by attribute 'deviceType'"
      }
    ],
    "hasBody": false,
    "accept": "application/vnd.apple.xcode-overview+json"
  },
  {
    "name": "builds.diagnostic_signatures.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/diagnosticSignatures",
    "description": "List the diagnostic signatures belonging to a build.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[diagnosticType]",
        "type": "array",
        "description": "filter by attribute 'diagnosticType'",
        "enum": [
          "DISK_WRITES",
          "HANGS",
          "LAUNCHES"
        ]
      },
      {
        "name": "fields[diagnosticSignatures]",
        "type": "array",
        "description": "the fields to include for returned resources of type diagnosticSignatures Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "diagnosticType",
          "signature",
          "weight",
          "insight",
          "logs"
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
    "name": "builds.perf_power_metrics.list",
    "domain": "builds",
    "method": "GET",
    "path": "/v1/builds/{id}/perfPowerMetrics",
    "description": "List the perf power metrics belonging to a build.",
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
          "IOS"
        ]
      },
      {
        "name": "filter[metricType]",
        "type": "array",
        "description": "filter by attribute 'metricType'",
        "enum": [
          "DISK",
          "HANG",
          "BATTERY",
          "LAUNCH",
          "MEMORY",
          "ANIMATION",
          "TERMINATION",
          "STORAGE"
        ]
      },
      {
        "name": "filter[deviceType]",
        "type": "array",
        "description": "filter by attribute 'deviceType'"
      }
    ],
    "hasBody": false,
    "accept": "application/vnd.apple.xcode-metrics+json"
  },
  {
    "name": "diagnostic_signatures.logs.list",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/diagnosticSignatures/{id}/logs",
    "description": "List the logs belonging to a diagnostic signature.",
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
    "hasBody": false,
    "accept": "application/vnd.apple.diagnostic-logs+json"
  },
  {
    "name": "finance_reports.list",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/financeReports",
    "description": "Download the monthly financial report — what Apple actually paid, by region and currency, for a fiscal period. This is the money report, as opposed to units sold. Needs ASC_VENDOR_NUMBER and a Finance role on the API key.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[vendorNumber]",
        "type": "array",
        "description": "filter by attribute 'vendorNumber'",
        "required": true
      },
      {
        "name": "filter[reportType]",
        "type": "array",
        "description": "filter by attribute 'reportType'",
        "enum": [
          "FINANCIAL",
          "FINANCE_DETAIL"
        ],
        "required": true
      },
      {
        "name": "filter[regionCode]",
        "type": "array",
        "description": "filter by attribute 'regionCode'",
        "required": true
      },
      {
        "name": "filter[reportDate]",
        "type": "array",
        "description": "filter by attribute 'reportDate'",
        "required": true
      }
    ],
    "hasBody": false,
    "accept": "application/a-gzip"
  },
  {
    "name": "sales_reports.list",
    "domain": "analytics",
    "method": "GET",
    "path": "/v1/salesReports",
    "description": "Download a sales or subscription report as gzipped TSV. Requires ASC_VENDOR_NUMBER and a Finance or Sales role on the API key. Apple stopped producing the INSTALLS type on 2026-11-04; only earlier dates still download.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[vendorNumber]",
        "type": "array",
        "description": "filter by attribute 'vendorNumber'",
        "required": true
      },
      {
        "name": "filter[reportType]",
        "type": "array",
        "description": "filter by attribute 'reportType'",
        "enum": [
          "SALES",
          "PRE_ORDER",
          "NEWSSTAND",
          "SUBSCRIPTION",
          "SUBSCRIPTION_EVENT",
          "SUBSCRIBER",
          "SUBSCRIPTION_OFFER_CODE_REDEMPTION",
          "INSTALLS",
          "FIRST_ANNUAL",
          "WIN_BACK_ELIGIBILITY"
        ],
        "required": true
      },
      {
        "name": "filter[reportSubType]",
        "type": "array",
        "description": "filter by attribute 'reportSubType'",
        "enum": [
          "SUMMARY",
          "DETAILED",
          "SUMMARY_INSTALL_TYPE",
          "SUMMARY_TERRITORY",
          "SUMMARY_CHANNEL"
        ],
        "required": true
      },
      {
        "name": "filter[frequency]",
        "type": "array",
        "description": "filter by attribute 'frequency'",
        "enum": [
          "DAILY",
          "WEEKLY",
          "MONTHLY",
          "YEARLY"
        ],
        "required": true
      },
      {
        "name": "filter[reportDate]",
        "type": "array",
        "description": "filter by attribute 'reportDate'"
      },
      {
        "name": "filter[version]",
        "type": "array",
        "description": "filter by attribute 'version'"
      }
    ],
    "hasBody": false,
    "accept": "application/a-gzip"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "AnalyticsReportRequestCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "analyticsReportRequests"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "accessType": {
        "type": "string",
        "enum": [
         "ONE_TIME_SNAPSHOT",
         "ONGOING"
        ]
       }
      },
      "required": [
       "accessType"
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
 }
};
