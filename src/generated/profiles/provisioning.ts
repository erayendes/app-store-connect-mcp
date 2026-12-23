// AUTO-GENERATED — do not edit by hand.
// Profile chunk: provisioning (40 operations, 13 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "bundle_id_capabilities.create",
    "domain": "provisioning",
    "method": "POST",
    "path": "/v1/bundleIdCapabilities",
    "description": "Create a bundle ID capability.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BundleIdCapabilityCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "bundle_id_capabilities.delete",
    "domain": "provisioning",
    "method": "DELETE",
    "path": "/v1/bundleIdCapabilities/{id}",
    "description": "Delete a bundle ID capability.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "bundle_id_capabilities.update",
    "domain": "provisioning",
    "method": "PATCH",
    "path": "/v1/bundleIdCapabilities/{id}",
    "description": "Update a bundle ID capability.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BundleIdCapabilityUpdateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "bundle_ids.app.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/bundleIds/{id}/app",
    "description": "Read the app for a bundle ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "bundle_ids.bundle_id_capabilities.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/bundleIds/{id}/bundleIdCapabilities",
    "description": "List the bundle ID capabilities belonging to a bundle ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[bundleIdCapabilities]",
        "type": "array",
        "description": "the fields to include for returned resources of type bundleIdCapabilities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "capabilityType",
          "settings"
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
    "name": "bundle_ids.create",
    "domain": "provisioning",
    "method": "POST",
    "path": "/v1/bundleIds",
    "description": "Register a new bundle identifier before creating provisioning profiles for it.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BundleIdCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "bundle_ids.delete",
    "domain": "provisioning",
    "method": "DELETE",
    "path": "/v1/bundleIds/{id}",
    "description": "Delete a bundle ID.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "bundle_ids.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/bundleIds/{id}",
    "description": "Read one bundle ID by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[bundleIds]",
        "type": "array",
        "description": "the fields to include for returned resources of type bundleIds Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "identifier",
          "seedId",
          "profiles",
          "bundleIdCapabilities",
          "app"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "profiles",
          "bundleIdCapabilities",
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "bundle_ids.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/bundleIds",
    "description": "List bundle IDs.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[platform]",
        "type": "array",
        "description": "filter by attribute 'platform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "UNIVERSAL"
        ]
      },
      {
        "name": "filter[identifier]",
        "type": "array",
        "description": "filter by attribute 'identifier'"
      },
      {
        "name": "filter[seedId]",
        "type": "array",
        "description": "filter by attribute 'seedId'"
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
          "platform",
          "-platform",
          "identifier",
          "-identifier",
          "seedId",
          "-seedId",
          "id",
          "-id"
        ]
      },
      {
        "name": "fields[bundleIds]",
        "type": "array",
        "description": "the fields to include for returned resources of type bundleIds Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "identifier",
          "seedId",
          "profiles",
          "bundleIdCapabilities",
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
          "profiles",
          "bundleIdCapabilities",
          "app"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "bundle_ids.profiles.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/bundleIds/{id}/profiles",
    "description": "List the profiles belonging to a bundle ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[profiles]",
        "type": "array",
        "description": "the fields to include for returned resources of type profiles Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "profileType",
          "profileState",
          "profileContent",
          "uuid",
          "createdDate",
          "expirationDate",
          "bundleId",
          "devices",
          "certificates"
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
    "name": "bundle_ids.update",
    "domain": "provisioning",
    "method": "PATCH",
    "path": "/v1/bundleIds/{id}",
    "description": "Update a bundle ID.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "BundleIdUpdateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "certificates.create",
    "domain": "provisioning",
    "method": "POST",
    "path": "/v1/certificates",
    "description": "Create a certificate.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "CertificateCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "certificates.delete",
    "domain": "provisioning",
    "method": "DELETE",
    "path": "/v1/certificates/{id}",
    "description": "Revoke a signing certificate. Any provisioning profile built on it stops working, so replace the profile before removing the certificate a build depends on.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "certificates.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/certificates/{id}",
    "description": "Read one certificate by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[certificates]",
        "type": "array",
        "description": "the fields to include for returned resources of type certificates Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "certificateType",
          "displayName",
          "serialNumber",
          "platform",
          "expirationDate",
          "certificateContent",
          "activated",
          "passTypeId"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "passTypeId"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "certificates.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/certificates",
    "description": "List certificates.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[displayName]",
        "type": "array",
        "description": "filter by attribute 'displayName'"
      },
      {
        "name": "filter[certificateType]",
        "type": "array",
        "description": "filter by attribute 'certificateType'",
        "enum": [
          "APPLE_PAY",
          "APPLE_PAY_MERCHANT_IDENTITY",
          "APPLE_PAY_PSP_IDENTITY",
          "APPLE_PAY_RSA",
          "DEVELOPER_ID_KEXT",
          "DEVELOPER_ID_KEXT_G2",
          "DEVELOPER_ID_APPLICATION",
          "DEVELOPER_ID_APPLICATION_G2",
          "DEVELOPMENT",
          "DISTRIBUTION",
          "IDENTITY_ACCESS",
          "IOS_DEVELOPMENT",
          "IOS_DISTRIBUTION",
          "MAC_APP_DISTRIBUTION",
          "MAC_INSTALLER_DISTRIBUTION",
          "MAC_APP_DEVELOPMENT",
          "PASS_TYPE_ID",
          "PASS_TYPE_ID_WITH_NFC"
        ]
      },
      {
        "name": "filter[serialNumber]",
        "type": "array",
        "description": "filter by attribute 'serialNumber'"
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
          "displayName",
          "-displayName",
          "certificateType",
          "-certificateType",
          "serialNumber",
          "-serialNumber",
          "id",
          "-id"
        ]
      },
      {
        "name": "fields[certificates]",
        "type": "array",
        "description": "the fields to include for returned resources of type certificates Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "certificateType",
          "displayName",
          "serialNumber",
          "platform",
          "expirationDate",
          "certificateContent",
          "activated",
          "passTypeId"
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
          "passTypeId"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "certificates.pass_type_id.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/certificates/{id}/passTypeId",
    "description": "Read the pass type ID for a certificate.",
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
          "certificates"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "certificates.update",
    "domain": "provisioning",
    "method": "PATCH",
    "path": "/v1/certificates/{id}",
    "description": "Update a certificate.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "CertificateUpdateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "devices.create",
    "domain": "provisioning",
    "method": "POST",
    "path": "/v1/devices",
    "description": "Register a device for development and ad-hoc provisioning by its UDID, so builds signed for it will install.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "DeviceCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "devices.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/devices/{id}",
    "description": "Read one device by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[devices]",
        "type": "array",
        "description": "the fields to include for returned resources of type devices Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "udid",
          "deviceClass",
          "status",
          "model",
          "addedDate"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "devices.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/devices",
    "description": "List devices.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[platform]",
        "type": "array",
        "description": "filter by attribute 'platform'",
        "enum": [
          "IOS",
          "MAC_OS",
          "UNIVERSAL"
        ]
      },
      {
        "name": "filter[udid]",
        "type": "array",
        "description": "filter by attribute 'udid'"
      },
      {
        "name": "filter[status]",
        "type": "array",
        "description": "filter by attribute 'status'",
        "enum": [
          "ENABLED",
          "DISABLED"
        ]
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
          "platform",
          "-platform",
          "udid",
          "-udid",
          "status",
          "-status",
          "id",
          "-id"
        ]
      },
      {
        "name": "fields[devices]",
        "type": "array",
        "description": "the fields to include for returned resources of type devices Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "udid",
          "deviceClass",
          "status",
          "model",
          "addedDate"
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
    "name": "devices.update",
    "domain": "provisioning",
    "method": "PATCH",
    "path": "/v1/devices/{id}",
    "description": "Update a device.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "DeviceUpdateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "merchant_ids.certificates.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/merchantIds/{id}/certificates",
    "description": "List the certificates belonging to a merchant ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[displayName]",
        "type": "array",
        "description": "filter by attribute 'displayName'"
      },
      {
        "name": "filter[certificateType]",
        "type": "array",
        "description": "filter by attribute 'certificateType'",
        "enum": [
          "APPLE_PAY",
          "APPLE_PAY_MERCHANT_IDENTITY",
          "APPLE_PAY_PSP_IDENTITY",
          "APPLE_PAY_RSA",
          "DEVELOPER_ID_KEXT",
          "DEVELOPER_ID_KEXT_G2",
          "DEVELOPER_ID_APPLICATION",
          "DEVELOPER_ID_APPLICATION_G2",
          "DEVELOPMENT",
          "DISTRIBUTION",
          "IDENTITY_ACCESS",
          "IOS_DEVELOPMENT",
          "IOS_DISTRIBUTION",
          "MAC_APP_DISTRIBUTION",
          "MAC_INSTALLER_DISTRIBUTION",
          "MAC_APP_DEVELOPMENT",
          "PASS_TYPE_ID",
          "PASS_TYPE_ID_WITH_NFC"
        ]
      },
      {
        "name": "filter[serialNumber]",
        "type": "array",
        "description": "filter by attribute 'serialNumber'"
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
          "displayName",
          "-displayName",
          "certificateType",
          "-certificateType",
          "serialNumber",
          "-serialNumber",
          "id",
          "-id"
        ]
      },
      {
        "name": "fields[certificates]",
        "type": "array",
        "description": "the fields to include for returned resources of type certificates Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "certificateType",
          "displayName",
          "serialNumber",
          "platform",
          "expirationDate",
          "certificateContent",
          "activated",
          "passTypeId"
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
          "passTypeId"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "merchant_ids.create",
    "domain": "provisioning",
    "method": "POST",
    "path": "/v1/merchantIds",
    "description": "Create a merchant ID.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "MerchantIdCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "merchant_ids.delete",
    "domain": "provisioning",
    "method": "DELETE",
    "path": "/v1/merchantIds/{id}",
    "description": "Delete a merchant ID.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "merchant_ids.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/merchantIds/{id}",
    "description": "Read one merchant ID by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[merchantIds]",
        "type": "array",
        "description": "the fields to include for returned resources of type merchantIds Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "identifier",
          "certificates"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "certificates"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "merchant_ids.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/merchantIds",
    "description": "List merchant IDs.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[identifier]",
        "type": "array",
        "description": "filter by attribute 'identifier'"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; resources will be sorted as specified",
        "enum": [
          "name",
          "-name",
          "identifier",
          "-identifier"
        ]
      },
      {
        "name": "fields[merchantIds]",
        "type": "array",
        "description": "the fields to include for returned resources of type merchantIds Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "identifier",
          "certificates"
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
          "certificates"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "merchant_ids.update",
    "domain": "provisioning",
    "method": "PATCH",
    "path": "/v1/merchantIds/{id}",
    "description": "Update a merchant ID.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "MerchantIdUpdateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "pass_type_ids.certificates.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/passTypeIds/{id}/certificates",
    "description": "List the certificates belonging to a pass type ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[displayName]",
        "type": "array",
        "description": "filter by attribute 'displayName'"
      },
      {
        "name": "filter[certificateType]",
        "type": "array",
        "description": "filter by attribute 'certificateType'",
        "enum": [
          "APPLE_PAY",
          "APPLE_PAY_MERCHANT_IDENTITY",
          "APPLE_PAY_PSP_IDENTITY",
          "APPLE_PAY_RSA",
          "DEVELOPER_ID_KEXT",
          "DEVELOPER_ID_KEXT_G2",
          "DEVELOPER_ID_APPLICATION",
          "DEVELOPER_ID_APPLICATION_G2",
          "DEVELOPMENT",
          "DISTRIBUTION",
          "IDENTITY_ACCESS",
          "IOS_DEVELOPMENT",
          "IOS_DISTRIBUTION",
          "MAC_APP_DISTRIBUTION",
          "MAC_INSTALLER_DISTRIBUTION",
          "MAC_APP_DEVELOPMENT",
          "PASS_TYPE_ID",
          "PASS_TYPE_ID_WITH_NFC"
        ]
      },
      {
        "name": "filter[serialNumber]",
        "type": "array",
        "description": "filter by attribute 'serialNumber'"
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
          "displayName",
          "-displayName",
          "certificateType",
          "-certificateType",
          "serialNumber",
          "-serialNumber",
          "id",
          "-id"
        ]
      },
      {
        "name": "fields[certificates]",
        "type": "array",
        "description": "the fields to include for returned resources of type certificates Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "certificateType",
          "displayName",
          "serialNumber",
          "platform",
          "expirationDate",
          "certificateContent",
          "activated",
          "passTypeId"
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
          "passTypeId"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "pass_type_ids.create",
    "domain": "provisioning",
    "method": "POST",
    "path": "/v1/passTypeIds",
    "description": "Create a pass type ID.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "PassTypeIdCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "pass_type_ids.delete",
    "domain": "provisioning",
    "method": "DELETE",
    "path": "/v1/passTypeIds/{id}",
    "description": "Delete a pass type ID.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "pass_type_ids.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/passTypeIds/{id}",
    "description": "Read one pass type ID by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[passTypeIds]",
        "type": "array",
        "description": "the fields to include for returned resources of type passTypeIds Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "identifier",
          "certificates"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "certificates"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "pass_type_ids.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/passTypeIds",
    "description": "List pass type IDs.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[identifier]",
        "type": "array",
        "description": "filter by attribute 'identifier'"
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
          "identifier",
          "-identifier",
          "id",
          "-id"
        ]
      },
      {
        "name": "fields[passTypeIds]",
        "type": "array",
        "description": "the fields to include for returned resources of type passTypeIds Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "identifier",
          "certificates"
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
          "certificates"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "pass_type_ids.update",
    "domain": "provisioning",
    "method": "PATCH",
    "path": "/v1/passTypeIds/{id}",
    "description": "Update a pass type ID.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "PassTypeIdUpdateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "profiles.bundle_id.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/profiles/{id}/bundleId",
    "description": "Read the bundle ID for a profile.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false
  },
  {
    "name": "profiles.certificates.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/profiles/{id}/certificates",
    "description": "List the certificates belonging to a profile.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[certificates]",
        "type": "array",
        "description": "the fields to include for returned resources of type certificates Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "certificateType",
          "displayName",
          "serialNumber",
          "platform",
          "expirationDate",
          "certificateContent",
          "activated",
          "passTypeId"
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
    "name": "profiles.create",
    "domain": "provisioning",
    "method": "POST",
    "path": "/v1/profiles",
    "description": "Prepare an app’s signing configuration: make a provisioning profile from a bundle ID, a certificate and (for development) a device list. This is the file Xcode signs a build with.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "ProfileCreateRequest",
    "risk": "infrastructure"
  },
  {
    "name": "profiles.delete",
    "domain": "provisioning",
    "method": "DELETE",
    "path": "/v1/profiles/{id}",
    "description": "Delete a profile.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "profiles.devices.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/profiles/{id}/devices",
    "description": "List the devices belonging to a profile.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[devices]",
        "type": "array",
        "description": "the fields to include for returned resources of type devices Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "udid",
          "deviceClass",
          "status",
          "model",
          "addedDate"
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
    "name": "profiles.get",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/profiles/{id}",
    "description": "Read one profile by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[profiles]",
        "type": "array",
        "description": "the fields to include for returned resources of type profiles Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "profileType",
          "profileState",
          "profileContent",
          "uuid",
          "createdDate",
          "expirationDate",
          "bundleId",
          "devices",
          "certificates"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "bundleId",
          "devices",
          "certificates"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "profiles.list",
    "domain": "provisioning",
    "method": "GET",
    "path": "/v1/profiles",
    "description": "List profiles.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[name]",
        "type": "array",
        "description": "filter by attribute 'name'"
      },
      {
        "name": "filter[profileType]",
        "type": "array",
        "description": "filter by attribute 'profileType'",
        "enum": [
          "IOS_APP_DEVELOPMENT",
          "IOS_APP_STORE",
          "IOS_APP_ADHOC",
          "IOS_APP_INHOUSE",
          "MAC_APP_DEVELOPMENT",
          "MAC_APP_STORE",
          "MAC_APP_DIRECT",
          "TVOS_APP_DEVELOPMENT",
          "TVOS_APP_STORE",
          "TVOS_APP_ADHOC",
          "TVOS_APP_INHOUSE",
          "MAC_CATALYST_APP_DEVELOPMENT",
          "MAC_CATALYST_APP_STORE",
          "MAC_CATALYST_APP_DIRECT"
        ]
      },
      {
        "name": "filter[profileState]",
        "type": "array",
        "description": "filter by attribute 'profileState'",
        "enum": [
          "ACTIVE",
          "INVALID"
        ]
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
          "profileType",
          "-profileType",
          "profileState",
          "-profileState",
          "id",
          "-id"
        ]
      },
      {
        "name": "fields[profiles]",
        "type": "array",
        "description": "the fields to include for returned resources of type profiles Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "platform",
          "profileType",
          "profileState",
          "profileContent",
          "uuid",
          "createdDate",
          "expirationDate",
          "bundleId",
          "devices",
          "certificates"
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
          "bundleId",
          "devices",
          "certificates"
        ]
      }
    ],
    "hasBody": false
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "BundleIdCapabilityCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "bundleIdCapabilities"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "capabilityType": {
        "type": "string",
        "enum": [
         "ICLOUD",
         "IN_APP_PURCHASE",
         "GAME_CENTER",
         "PUSH_NOTIFICATIONS",
         "WALLET",
         "INTER_APP_AUDIO",
         "MAPS",
         "ASSOCIATED_DOMAINS",
         "PERSONAL_VPN",
         "APP_GROUPS",
         "HEALTHKIT",
         "HOMEKIT",
         "WIRELESS_ACCESSORY_CONFIGURATION",
         "APPLE_PAY",
         "DATA_PROTECTION",
         "SIRIKIT",
         "NETWORK_EXTENSIONS",
         "MULTIPATH",
         "HOT_SPOT",
         "NFC_TAG_READING",
         "CLASSKIT",
         "AUTOFILL_CREDENTIAL_PROVIDER",
         "ACCESS_WIFI_INFORMATION",
         "NETWORK_CUSTOM_PROTOCOL",
         "COREMEDIA_HLS_LOW_LATENCY",
         "SYSTEM_EXTENSION_INSTALL",
         "USER_MANAGEMENT",
         "APPLE_ID_AUTH"
        ]
       },
       "settings": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "key": {
           "type": "string",
           "enum": [
            "ICLOUD_VERSION",
            "DATA_PROTECTION_PERMISSION_LEVEL",
            "APPLE_ID_AUTH_APP_CONSENT"
           ]
          },
          "name": {
           "type": "string"
          },
          "description": {
           "type": "string"
          },
          "enabledByDefault": {
           "type": "boolean"
          },
          "visible": {
           "type": "boolean"
          },
          "allowedInstances": {
           "type": "string",
           "enum": [
            "ENTRY",
            "SINGLE",
            "MULTIPLE"
           ]
          },
          "minInstances": {
           "type": "integer"
          },
          "options": {
           "type": "array",
           "items": {
            "type": "object",
            "properties": {
             "key": {
              "type": "string",
              "enum": [
               "XCODE_5",
               "XCODE_6",
               "COMPLETE_PROTECTION",
               "PROTECTED_UNLESS_OPEN",
               "PROTECTED_UNTIL_FIRST_USER_AUTH",
               "PRIMARY_APP_CONSENT"
              ]
             },
             "name": {
              "type": "string"
             },
             "description": {
              "type": "string"
             },
             "enabledByDefault": {
              "type": "boolean"
             },
             "enabled": {
              "type": "boolean"
             },
             "supportsWildcard": {
              "type": "boolean"
             }
            },
            "additionalProperties": false
           }
          }
         },
         "additionalProperties": false
        },
        "nullable": true
       }
      },
      "required": [
       "capabilityType"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "bundleId": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "bundleIds"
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
       "bundleId"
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
 "BundleIdCapabilityUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "bundleIdCapabilities"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "capabilityType": {
        "type": "string",
        "enum": [
         "ICLOUD",
         "IN_APP_PURCHASE",
         "GAME_CENTER",
         "PUSH_NOTIFICATIONS",
         "WALLET",
         "INTER_APP_AUDIO",
         "MAPS",
         "ASSOCIATED_DOMAINS",
         "PERSONAL_VPN",
         "APP_GROUPS",
         "HEALTHKIT",
         "HOMEKIT",
         "WIRELESS_ACCESSORY_CONFIGURATION",
         "APPLE_PAY",
         "DATA_PROTECTION",
         "SIRIKIT",
         "NETWORK_EXTENSIONS",
         "MULTIPATH",
         "HOT_SPOT",
         "NFC_TAG_READING",
         "CLASSKIT",
         "AUTOFILL_CREDENTIAL_PROVIDER",
         "ACCESS_WIFI_INFORMATION",
         "NETWORK_CUSTOM_PROTOCOL",
         "COREMEDIA_HLS_LOW_LATENCY",
         "SYSTEM_EXTENSION_INSTALL",
         "USER_MANAGEMENT",
         "APPLE_ID_AUTH"
        ]
       },
       "settings": {
        "type": "array",
        "items": {
         "type": "object",
         "properties": {
          "key": {
           "type": "string",
           "enum": [
            "ICLOUD_VERSION",
            "DATA_PROTECTION_PERMISSION_LEVEL",
            "APPLE_ID_AUTH_APP_CONSENT"
           ]
          },
          "name": {
           "type": "string"
          },
          "description": {
           "type": "string"
          },
          "enabledByDefault": {
           "type": "boolean"
          },
          "visible": {
           "type": "boolean"
          },
          "allowedInstances": {
           "type": "string",
           "enum": [
            "ENTRY",
            "SINGLE",
            "MULTIPLE"
           ]
          },
          "minInstances": {
           "type": "integer"
          },
          "options": {
           "type": "array",
           "items": {
            "type": "object",
            "properties": {
             "key": {
              "type": "string",
              "enum": [
               "XCODE_5",
               "XCODE_6",
               "COMPLETE_PROTECTION",
               "PROTECTED_UNLESS_OPEN",
               "PROTECTED_UNTIL_FIRST_USER_AUTH",
               "PRIMARY_APP_CONSENT"
              ]
             },
             "name": {
              "type": "string"
             },
             "description": {
              "type": "string"
             },
             "enabledByDefault": {
              "type": "boolean"
             },
             "enabled": {
              "type": "boolean"
             },
             "supportsWildcard": {
              "type": "boolean"
             }
            },
            "additionalProperties": false
           }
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
 "BundleIdCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "bundleIds"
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
         "UNIVERSAL"
        ]
       },
       "identifier": {
        "type": "string"
       },
       "seedId": {
        "type": "string",
        "nullable": true
       }
      },
      "required": [
       "identifier",
       "name",
       "platform"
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
 "BundleIdUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "bundleIds"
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
 "CertificateCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "certificates"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "csrContent": {
        "type": "string"
       },
       "certificateType": {
        "type": "string",
        "enum": [
         "APPLE_PAY",
         "APPLE_PAY_MERCHANT_IDENTITY",
         "APPLE_PAY_PSP_IDENTITY",
         "APPLE_PAY_RSA",
         "DEVELOPER_ID_KEXT",
         "DEVELOPER_ID_KEXT_G2",
         "DEVELOPER_ID_APPLICATION",
         "DEVELOPER_ID_APPLICATION_G2",
         "DEVELOPMENT",
         "DISTRIBUTION",
         "IDENTITY_ACCESS",
         "IOS_DEVELOPMENT",
         "IOS_DISTRIBUTION",
         "MAC_APP_DISTRIBUTION",
         "MAC_INSTALLER_DISTRIBUTION",
         "MAC_APP_DEVELOPMENT",
         "PASS_TYPE_ID",
         "PASS_TYPE_ID_WITH_NFC"
        ]
       }
      },
      "required": [
       "csrContent",
       "certificateType"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "merchantId": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "merchantIds"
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
       "passTypeId": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "passTypeIds"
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
 "CertificateUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "certificates"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "activated": {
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
 "DeviceCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "devices"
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
         "UNIVERSAL"
        ]
       },
       "udid": {
        "type": "string"
       }
      },
      "required": [
       "name",
       "udid",
       "platform"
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
 "DeviceUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "devices"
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
       "status": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ENABLED",
         "DISABLED"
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
 "MerchantIdCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "merchantIds"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "identifier": {
        "type": "string"
       }
      },
      "required": [
       "identifier",
       "name"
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
 "MerchantIdUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "merchantIds"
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
 "PassTypeIdCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "passTypeIds"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "identifier": {
        "type": "string"
       }
      },
      "required": [
       "identifier",
       "name"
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
 "PassTypeIdUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "passTypeIds"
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
 "ProfileCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "profiles"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string"
       },
       "profileType": {
        "type": "string",
        "enum": [
         "IOS_APP_DEVELOPMENT",
         "IOS_APP_STORE",
         "IOS_APP_ADHOC",
         "IOS_APP_INHOUSE",
         "MAC_APP_DEVELOPMENT",
         "MAC_APP_STORE",
         "MAC_APP_DIRECT",
         "TVOS_APP_DEVELOPMENT",
         "TVOS_APP_STORE",
         "TVOS_APP_ADHOC",
         "TVOS_APP_INHOUSE",
         "MAC_CATALYST_APP_DEVELOPMENT",
         "MAC_CATALYST_APP_STORE",
         "MAC_CATALYST_APP_DIRECT"
        ]
       }
      },
      "required": [
       "profileType",
       "name"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "bundleId": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "bundleIds"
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
       "devices": {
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
              "devices"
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
       "certificates": {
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
              "certificates"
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
       "certificates",
       "bundleId"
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
