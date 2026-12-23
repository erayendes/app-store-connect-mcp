// AUTO-GENERATED — do not edit by hand.
// Profile chunk: game-center (147 operations, 59 body schemas)
// Regenerate with: npm run generate

import type { Operation } from '../../core/types.js';

export const OPERATIONS: Operation[] = [
  {
    "name": "app_store_versions.game_center_app_version.get",
    "domain": "versions",
    "method": "GET",
    "path": "/v1/appStoreVersions/{id}/gameCenterAppVersion",
    "description": "Read the Game Center app version for an App Store version.",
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
          "compatibilityVersions",
          "appStoreVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "apps.game_center_detail.get",
    "domain": "apps",
    "method": "GET",
    "path": "/v1/apps/{id}/gameCenterDetail",
    "description": "Read the Game Center detail for an app.",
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
          "gameCenterAppVersions",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges",
          "defaultLeaderboard",
          "defaultLeaderboardV2",
          "defaultGroupLeaderboard",
          "defaultGroupLeaderboardV2",
          "achievementReleases",
          "activityReleases",
          "challengeReleases",
          "leaderboardReleases",
          "leaderboardSetReleases",
          "challengesMinimumPlatformVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_achievement_localizations_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterAchievementLocalizations",
    "description": "Create a Game Center achievement localizations (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAchievementLocalizationV2CreateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_achievement_localizations_v2.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v2/gameCenterAchievementLocalizations/{id}",
    "description": "Delete a Game Center achievement localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_achievement_localizations_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterAchievementLocalizations/{id}",
    "description": "Read one Game Center achievement localizations (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterAchievementLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterAchievementLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "beforeEarnedDescription",
          "afterEarnedDescription",
          "version",
          "image"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_achievement_localizations_v2.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v2/gameCenterAchievementLocalizations/{id}",
    "description": "Update a Game Center achievement localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAchievementLocalizationV2UpdateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_achievement_versions_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterAchievementVersions",
    "description": "Create a Game Center achievement versions (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAchievementVersionV2CreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_achievement_versions_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterAchievementVersions/{id}",
    "description": "Read one Game Center achievement versions (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterAchievementVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterAchievementVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "achievement",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "achievement",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_achievement_versions_v2.localizations.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterAchievementVersions/{id}/localizations",
    "description": "List the localizations belonging to a Game Center achievement versions (v2).",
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
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_achievements_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterAchievements",
    "description": "Create a Game Center achievement — a milestone a player unlocks once, worth a share of the 1000 achievement points a game has to spend.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAchievementV2CreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_achievements_v2.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v2/gameCenterAchievements/{id}",
    "description": "Delete a Game Center achievements (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_achievements_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterAchievements/{id}",
    "description": "Read one Game Center achievements (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterAchievements]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterAchievements Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "points",
          "showBeforeEarned",
          "repeatable",
          "archived",
          "activityProperties",
          "gameCenterDetail",
          "gameCenterGroup",
          "activity",
          "versions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "gameCenterDetail",
          "gameCenterGroup",
          "activity",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_achievements_v2.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v2/gameCenterAchievements/{id}",
    "description": "Update a Game Center achievements (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAchievementV2UpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_achievements_v2.versions.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterAchievements/{id}/versions",
    "description": "List the versions belonging to a Game Center achievements (v2).",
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
          "achievement",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_activities.achievements_v2.add",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterActivities/{id}/relationships/achievementsV2",
    "description": "Link achievements (v2) to a Game Center activity.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityAchievementsV2LinkagesRequest",
    "risk": "low"
  },
  {
    "name": "game_center_activities.achievements_v2.remove",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterActivities/{id}/relationships/achievementsV2",
    "description": "Unlink achievements (v2) from a Game Center activity.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityAchievementsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_activities.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterActivities",
    "description": "Create a Game Center activity.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_activities.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterActivities/{id}",
    "description": "Delete a Game Center activity.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_activities.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterActivities/{id}",
    "description": "Read one Game Center activity by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterActivities]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterActivities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "playStyle",
          "minimumPlayersCount",
          "maximumPlayersCount",
          "supportsPartyCode",
          "archived",
          "properties",
          "gameCenterDetail",
          "gameCenterGroup",
          "achievements",
          "achievementsV2",
          "leaderboards",
          "leaderboardsV2",
          "versions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "gameCenterDetail",
          "gameCenterGroup",
          "achievements",
          "achievementsV2",
          "leaderboards",
          "leaderboardsV2",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_activities.leaderboards_v2.add",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterActivities/{id}/relationships/leaderboardsV2",
    "description": "Link leaderboards (v2) to a Game Center activity.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityLeaderboardsV2LinkagesRequest",
    "risk": "low"
  },
  {
    "name": "game_center_activities.leaderboards_v2.remove",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterActivities/{id}/relationships/leaderboardsV2",
    "description": "Unlink leaderboards (v2) from a Game Center activity.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityLeaderboardsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_activities.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterActivities/{id}",
    "description": "Update a Game Center activity.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_activities.versions.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterActivities/{id}/versions",
    "description": "List the versions belonging to a Game Center activity.",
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
          "activity",
          "localizations",
          "defaultImage",
          "releases"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_activity_localizations.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterActivityLocalizations",
    "description": "Create a Game Center activity localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_activity_localizations.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterActivityLocalizations/{id}",
    "description": "Delete a Game Center activity localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_activity_localizations.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterActivityLocalizations/{id}",
    "description": "Read one Game Center activity localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterActivityLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterActivityLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "description",
          "version",
          "image"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_activity_localizations.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterActivityLocalizations/{id}",
    "description": "Update a Game Center activity localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_activity_versions.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterActivityVersions",
    "description": "Create a Game Center activity version.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityVersionCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_activity_versions.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterActivityVersions/{id}",
    "description": "Read one Game Center activity version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterActivityVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterActivityVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "fallbackUrl",
          "activity",
          "localizations",
          "defaultImage",
          "releases"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "activity",
          "localizations",
          "defaultImage",
          "releases"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_activity_versions.localizations.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterActivityVersions/{id}/localizations",
    "description": "List the localizations belonging to a Game Center activity version.",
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
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_activity_versions.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterActivityVersions/{id}",
    "description": "Update a Game Center activity version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterActivityVersionUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_app_versions.app_store_version.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterAppVersions/{id}/appStoreVersion",
    "description": "Read the App Store version for a Game Center app version.",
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
    "name": "game_center_app_versions.compatibility_versions.add",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterAppVersions/{id}/relationships/compatibilityVersions",
    "description": "Link compatibility versions to a Game Center app version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAppVersionCompatibilityVersionsLinkagesRequest",
    "risk": "low"
  },
  {
    "name": "game_center_app_versions.compatibility_versions.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterAppVersions/{id}/compatibilityVersions",
    "description": "List the compatibility versions belonging to a Game Center app version.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[enabled]",
        "type": "array",
        "description": "filter by attribute 'enabled'"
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
          "compatibilityVersions",
          "appStoreVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_app_versions.compatibility_versions.remove",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterAppVersions/{id}/relationships/compatibilityVersions",
    "description": "Unlink compatibility versions from a Game Center app version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAppVersionCompatibilityVersionsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_app_versions.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterAppVersions",
    "description": "Create a Game Center app version.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAppVersionCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_app_versions.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterAppVersions/{id}",
    "description": "Read one Game Center app version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterAppVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterAppVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "enabled",
          "compatibilityVersions",
          "appStoreVersion"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "compatibilityVersions",
          "appStoreVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_app_versions.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterAppVersions/{id}",
    "description": "Update a Game Center app version.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterAppVersionUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_challenge_localizations.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterChallengeLocalizations",
    "description": "Create a Game Center challenge localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterChallengeLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_challenge_localizations.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterChallengeLocalizations/{id}",
    "description": "Delete a Game Center challenge localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_challenge_localizations.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterChallengeLocalizations/{id}",
    "description": "Read one Game Center challenge localization by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterChallengeLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterChallengeLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "description",
          "version",
          "image"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_challenge_localizations.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterChallengeLocalizations/{id}",
    "description": "Update a Game Center challenge localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterChallengeLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_challenge_versions.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterChallengeVersions",
    "description": "Create a Game Center challenge version.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterChallengeVersionCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_challenge_versions.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterChallengeVersions/{id}",
    "description": "Read one Game Center challenge version by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterChallengeVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterChallengeVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "challenge",
          "localizations",
          "releases",
          "defaultImage"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "challenge",
          "localizations",
          "releases",
          "defaultImage"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_challenge_versions.localizations.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterChallengeVersions/{id}/localizations",
    "description": "List the localizations belonging to a Game Center challenge version.",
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
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_challenges.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterChallenges",
    "description": "Create a Game Center challenge.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterChallengeCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_challenges.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterChallenges/{id}",
    "description": "Delete a Game Center challenge.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_challenges.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterChallenges/{id}",
    "description": "Read one Game Center challenge by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterChallenges]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterChallenges Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "archived",
          "challengeType",
          "repeatable",
          "gameCenterDetail",
          "gameCenterGroup",
          "versions",
          "leaderboard",
          "leaderboardV2"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "gameCenterDetail",
          "gameCenterGroup",
          "versions",
          "leaderboard",
          "leaderboardV2"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_challenges.leaderboard_v2.set",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterChallenges/{id}/relationships/leaderboardV2",
    "description": "Set the leaderboard (v2) linked to a Game Center challenge.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterChallengeLeaderboardV2LinkageRequest",
    "risk": "low"
  },
  {
    "name": "game_center_challenges.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterChallenges/{id}",
    "description": "Update a Game Center challenge.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterChallengeUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_challenges.versions.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterChallenges/{id}/versions",
    "description": "List the versions belonging to a Game Center challenge.",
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
          "challenge",
          "localizations",
          "releases",
          "defaultImage"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_detail_players.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterDetailPlayers/{id}",
    "description": "Update a Game Center detail player.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterDetailPlayerUpdateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_details.blocked_players.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/blockedPlayers",
    "description": "List the blocked players belonging to a Game Center detail.",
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
    "name": "game_center_details.challenges_minimum_platform_versions.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterDetails/{id}/relationships/challengesMinimumPlatformVersions",
    "description": "Replace the full set of challenges minimum platform versions linked to a Game Center detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterDetailChallengesMinimumPlatformVersionsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_details.classic_matchmaking_requests.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/metrics/classicMatchmakingRequests",
    "description": "Read classic matchmaking requests metrics for a Game Center detail. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "result"
        ]
      },
      {
        "name": "filter[result]",
        "type": "string",
        "description": "filter by 'result' attribute dimension",
        "enum": [
          "MATCHED",
          "CANCELED",
          "EXPIRED"
        ]
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averageSecondsInQueue",
          "-averageSecondsInQueue",
          "p50SecondsInQueue",
          "-p50SecondsInQueue",
          "p95SecondsInQueue",
          "-p95SecondsInQueue"
        ]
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
    "name": "game_center_details.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterDetails",
    "description": "Create a Game Center detail.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterDetailCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_details.game_center_achievements_v2.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/gameCenterAchievementsV2",
    "description": "List the Game Center achievements (v2) belonging to a Game Center detail.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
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
          "gameCenterDetail",
          "gameCenterGroup",
          "activity",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.game_center_achievements_v2.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterDetails/{id}/relationships/gameCenterAchievementsV2",
    "description": "Replace the full set of Game Center achievements (v2) linked to a Game Center detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterDetailGameCenterAchievementsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_details.game_center_activities.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/gameCenterActivities",
    "description": "List the Game Center activities belonging to a Game Center detail.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterActivities]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterActivities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "playStyle",
          "minimumPlayersCount",
          "maximumPlayersCount",
          "supportsPartyCode",
          "archived",
          "properties",
          "gameCenterDetail",
          "gameCenterGroup",
          "achievements",
          "achievementsV2",
          "leaderboards",
          "leaderboardsV2",
          "versions"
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
          "gameCenterDetail",
          "gameCenterGroup",
          "achievements",
          "achievementsV2",
          "leaderboards",
          "leaderboardsV2",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.game_center_app_versions.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/gameCenterAppVersions",
    "description": "List the Game Center app versions belonging to a Game Center detail.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[enabled]",
        "type": "array",
        "description": "filter by attribute 'enabled'"
      },
      {
        "name": "fields[gameCenterAppVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterAppVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "enabled",
          "compatibilityVersions",
          "appStoreVersion"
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
          "compatibilityVersions",
          "appStoreVersion"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.game_center_challenges.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/gameCenterChallenges",
    "description": "List the Game Center challenges belonging to a Game Center detail.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "fields[gameCenterChallenges]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterChallenges Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "archived",
          "challengeType",
          "repeatable",
          "gameCenterDetail",
          "gameCenterGroup",
          "versions",
          "leaderboard",
          "leaderboardV2"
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
          "gameCenterDetail",
          "gameCenterGroup",
          "versions",
          "leaderboard",
          "leaderboardV2"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.game_center_group.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/gameCenterGroup",
    "description": "Read the Game Center group for a Game Center detail.",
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
          "gameCenterDetails",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.game_center_leaderboard_sets_v2.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/gameCenterLeaderboardSetsV2",
    "description": "List the Game Center leaderboard sets (v2) belonging to a Game Center detail.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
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
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.game_center_leaderboard_sets_v2.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterDetails/{id}/relationships/gameCenterLeaderboardSetsV2",
    "description": "Replace the full set of Game Center leaderboard sets (v2) linked to a Game Center detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterDetailGameCenterLeaderboardSetsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_details.game_center_leaderboards_v2.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/gameCenterLeaderboardsV2",
    "description": "List the Game Center leaderboards (v2) belonging to a Game Center detail.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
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
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboardSets",
          "activity",
          "challenge",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.game_center_leaderboards_v2.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterDetails/{id}/relationships/gameCenterLeaderboardsV2",
    "description": "Replace the full set of Game Center leaderboards (v2) linked to a Game Center detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterDetailGameCenterLeaderboardsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_details.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}",
    "description": "Read one Game Center detail by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "arcadeEnabled",
          "challengeEnabled",
          "app",
          "gameCenterAppVersions",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges",
          "defaultLeaderboard",
          "defaultLeaderboardV2",
          "defaultGroupLeaderboard",
          "defaultGroupLeaderboardV2",
          "achievementReleases",
          "activityReleases",
          "challengeReleases",
          "leaderboardReleases",
          "leaderboardSetReleases",
          "blockedPlayers",
          "challengesMinimumPlatformVersions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "app",
          "gameCenterAppVersions",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges",
          "defaultLeaderboard",
          "defaultLeaderboardV2",
          "defaultGroupLeaderboard",
          "defaultGroupLeaderboardV2",
          "achievementReleases",
          "activityReleases",
          "challengeReleases",
          "leaderboardReleases",
          "leaderboardSetReleases",
          "challengesMinimumPlatformVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_details.rule_based_matchmaking_requests.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterDetails/{id}/metrics/ruleBasedMatchmakingRequests",
    "description": "Read rule based matchmaking requests metrics for a Game Center detail. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "result"
        ]
      },
      {
        "name": "filter[result]",
        "type": "string",
        "description": "filter by 'result' attribute dimension",
        "enum": [
          "MATCHED",
          "CANCELED",
          "EXPIRED"
        ]
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averageSecondsInQueue",
          "-averageSecondsInQueue",
          "p50SecondsInQueue",
          "-p50SecondsInQueue",
          "p95SecondsInQueue",
          "-p95SecondsInQueue"
        ]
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
    "name": "game_center_details.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterDetails/{id}",
    "description": "Update a Game Center detail.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterDetailUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_groups.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterGroups",
    "description": "Create a Game Center group.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterGroupCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_groups.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterGroups/{id}",
    "description": "Delete a Game Center group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_groups.game_center_achievements_v2.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups/{id}/gameCenterAchievementsV2",
    "description": "List the Game Center achievements (v2) belonging to a Game Center group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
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
          "gameCenterDetail",
          "gameCenterGroup",
          "activity",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.game_center_achievements_v2.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterGroups/{id}/relationships/gameCenterAchievementsV2",
    "description": "Replace the full set of Game Center achievements (v2) linked to a Game Center group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterGroupGameCenterAchievementsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_groups.game_center_activities.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups/{id}/gameCenterActivities",
    "description": "List the Game Center activities belonging to a Game Center group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterActivities]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterActivities Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "playStyle",
          "minimumPlayersCount",
          "maximumPlayersCount",
          "supportsPartyCode",
          "archived",
          "properties",
          "gameCenterDetail",
          "gameCenterGroup",
          "achievements",
          "achievementsV2",
          "leaderboards",
          "leaderboardsV2",
          "versions"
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
          "gameCenterDetail",
          "gameCenterGroup",
          "achievements",
          "achievementsV2",
          "leaderboards",
          "leaderboardsV2",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.game_center_challenges.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups/{id}/gameCenterChallenges",
    "description": "List the Game Center challenges belonging to a Game Center group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "fields[gameCenterChallenges]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterChallenges Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "archived",
          "challengeType",
          "repeatable",
          "gameCenterDetail",
          "gameCenterGroup",
          "versions",
          "leaderboard",
          "leaderboardV2"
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
          "gameCenterDetail",
          "gameCenterGroup",
          "versions",
          "leaderboard",
          "leaderboardV2"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.game_center_details.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups/{id}/gameCenterDetails",
    "description": "List the Game Center details belonging to a Game Center group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[gameCenterAppVersions.enabled]",
        "type": "array",
        "description": "filter by attribute 'gameCenterAppVersions.enabled'"
      },
      {
        "name": "fields[gameCenterDetails]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterDetails Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "arcadeEnabled",
          "challengeEnabled",
          "app",
          "gameCenterAppVersions",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges",
          "defaultLeaderboard",
          "defaultLeaderboardV2",
          "defaultGroupLeaderboard",
          "defaultGroupLeaderboardV2",
          "achievementReleases",
          "activityReleases",
          "challengeReleases",
          "leaderboardReleases",
          "leaderboardSetReleases",
          "blockedPlayers",
          "challengesMinimumPlatformVersions"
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
          "gameCenterAppVersions",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges",
          "defaultLeaderboard",
          "defaultLeaderboardV2",
          "defaultGroupLeaderboard",
          "defaultGroupLeaderboardV2",
          "achievementReleases",
          "activityReleases",
          "challengeReleases",
          "leaderboardReleases",
          "leaderboardSetReleases",
          "challengesMinimumPlatformVersions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.game_center_leaderboard_sets_v2.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups/{id}/gameCenterLeaderboardSetsV2",
    "description": "List the Game Center leaderboard sets (v2) belonging to a Game Center group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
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
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.game_center_leaderboard_sets_v2.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterGroups/{id}/relationships/gameCenterLeaderboardSetsV2",
    "description": "Replace the full set of Game Center leaderboard sets (v2) linked to a Game Center group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterGroupGameCenterLeaderboardSetsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_groups.game_center_leaderboards_v2.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups/{id}/gameCenterLeaderboardsV2",
    "description": "List the Game Center leaderboards (v2) belonging to a Game Center group.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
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
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboardSets",
          "activity",
          "challenge",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.game_center_leaderboards_v2.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterGroups/{id}/relationships/gameCenterLeaderboardsV2",
    "description": "Replace the full set of Game Center leaderboards (v2) linked to a Game Center group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterGroupGameCenterLeaderboardsV2LinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_groups.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups/{id}",
    "description": "Read one Game Center group by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterGroups]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterGroups Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "gameCenterDetails",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "gameCenterDetails",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterGroups",
    "description": "List Game Center groups.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[gameCenterDetails]",
        "type": "array",
        "description": "filter by id(s) of related 'gameCenterDetails' Takes a 'gameCenterDetails' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error."
      },
      {
        "name": "fields[gameCenterGroups]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterGroups Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "gameCenterDetails",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges"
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
          "gameCenterDetails",
          "gameCenterLeaderboards",
          "gameCenterLeaderboardsV2",
          "gameCenterLeaderboardSets",
          "gameCenterLeaderboardSetsV2",
          "gameCenterAchievements",
          "gameCenterAchievementsV2",
          "gameCenterActivities",
          "gameCenterChallenges"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_groups.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterGroups/{id}",
    "description": "Update a Game Center group.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterGroupUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboard_entry_submissions.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterLeaderboardEntrySubmissions",
    "description": "Post a player’s score to a Game Center leaderboard. This is the write that submits a result; the leaderboard itself is created separately.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardEntrySubmissionCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboard_localizations_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterLeaderboardLocalizations",
    "description": "Create a Game Center leaderboard localizations (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardLocalizationV2CreateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_leaderboard_localizations_v2.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v2/gameCenterLeaderboardLocalizations/{id}",
    "description": "Delete a Game Center leaderboard localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_leaderboard_localizations_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardLocalizations/{id}",
    "description": "Read one Game Center leaderboard localizations (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterLeaderboardLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboardLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "formatterOverride",
          "formatterSuffix",
          "formatterSuffixSingular",
          "description",
          "version",
          "image"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_localizations_v2.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v2/gameCenterLeaderboardLocalizations/{id}",
    "description": "Update a Game Center leaderboard localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardLocalizationV2UpdateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_leaderboard_set_localizations_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterLeaderboardSetLocalizations",
    "description": "Create a Game Center leaderboard set localizations (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetLocalizationV2CreateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_leaderboard_set_localizations_v2.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v2/gameCenterLeaderboardSetLocalizations/{id}",
    "description": "Delete a Game Center leaderboard set localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_leaderboard_set_localizations_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardSetLocalizations/{id}",
    "description": "Read one Game Center leaderboard set localizations (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterLeaderboardSetLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboardSetLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "locale",
          "name",
          "version",
          "image"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_set_localizations_v2.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v2/gameCenterLeaderboardSetLocalizations/{id}",
    "description": "Update a Game Center leaderboard set localizations (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetLocalizationV2UpdateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_leaderboard_set_member_localizations.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterLeaderboardSetMemberLocalizations",
    "description": "Create a Game Center leaderboard set member localization.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetMemberLocalizationCreateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_leaderboard_set_member_localizations.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterLeaderboardSetMemberLocalizations/{id}",
    "description": "Delete a Game Center leaderboard set member localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_leaderboard_set_member_localizations.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterLeaderboardSetMemberLocalizations",
    "description": "List Game Center leaderboard set member localizations.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "filter[gameCenterLeaderboardSet]",
        "type": "array",
        "description": "filter by id(s) of related 'gameCenterLeaderboardSet' Takes a 'gameCenterLeaderboardSet' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error.",
        "required": true
      },
      {
        "name": "filter[gameCenterLeaderboard]",
        "type": "array",
        "description": "filter by id(s) of related 'gameCenterLeaderboard' Takes a 'gameCenterLeaderboard' resource id, read from the call that lists them — not a name. A value that matches nothing returns 200 with an empty list rather than an error.",
        "required": true
      },
      {
        "name": "fields[gameCenterLeaderboardSetMemberLocalizations]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboardSetMemberLocalizations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "name",
          "locale",
          "gameCenterLeaderboardSet",
          "gameCenterLeaderboard"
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
          "gameCenterLeaderboardSet",
          "gameCenterLeaderboard"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_set_member_localizations.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterLeaderboardSetMemberLocalizations/{id}",
    "description": "Update a Game Center leaderboard set member localization.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetMemberLocalizationUpdateRequest",
    "risk": "public"
  },
  {
    "name": "game_center_leaderboard_set_versions_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterLeaderboardSetVersions",
    "description": "Create a Game Center leaderboard set versions (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetVersionV2CreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboard_set_versions_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardSetVersions/{id}",
    "description": "Read one Game Center leaderboard set versions (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterLeaderboardSetVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboardSetVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "leaderboardSet",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "leaderboardSet",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_set_versions_v2.localizations.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardSetVersions/{id}/localizations",
    "description": "List the localizations belonging to a Game Center leaderboard set versions (v2).",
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
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_sets_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterLeaderboardSets",
    "description": "Create a Game Center leaderboard sets (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetV2CreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboard_sets_v2.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v2/gameCenterLeaderboardSets/{id}",
    "description": "Delete a Game Center leaderboard sets (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_leaderboard_sets_v2.game_center_leaderboards.add",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterLeaderboardSets/{id}/relationships/gameCenterLeaderboards",
    "description": "Link Game Center leaderboards to a Game Center leaderboard sets (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetV2GameCenterLeaderboardsLinkagesRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboard_sets_v2.game_center_leaderboards.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardSets/{id}/gameCenterLeaderboards",
    "description": "List the Game Center leaderboards belonging to a Game Center leaderboard sets (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "filter[referenceName]",
        "type": "array",
        "description": "filter by attribute 'referenceName'"
      },
      {
        "name": "filter[archived]",
        "type": "array",
        "description": "filter by attribute 'archived'"
      },
      {
        "name": "filter[id]",
        "type": "array",
        "description": "filter by id(s)"
      },
      {
        "name": "fields[gameCenterLeaderboards]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboards Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "defaultFormatter",
          "referenceName",
          "vendorIdentifier",
          "submissionType",
          "scoreSortType",
          "scoreRangeStart",
          "scoreRangeEnd",
          "recurrenceStartDate",
          "recurrenceDuration",
          "recurrenceRule",
          "archived",
          "activityProperties",
          "visibility",
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboardSets",
          "gameCenterScoreModerations",
          "activity",
          "challenge",
          "versions"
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
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboardSets",
          "activity",
          "challenge",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_sets_v2.game_center_leaderboards.remove",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v2/gameCenterLeaderboardSets/{id}/relationships/gameCenterLeaderboards",
    "description": "Unlink Game Center leaderboards from a Game Center leaderboard sets (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetV2GameCenterLeaderboardsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_leaderboard_sets_v2.game_center_leaderboards.replace",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v2/gameCenterLeaderboardSets/{id}/relationships/gameCenterLeaderboards",
    "description": "Replace the full set of Game Center leaderboards linked to a Game Center leaderboard sets (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetV2GameCenterLeaderboardsLinkagesRequest",
    "risk": "destructive"
  },
  {
    "name": "game_center_leaderboard_sets_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardSets/{id}",
    "description": "Read one Game Center leaderboard sets (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterLeaderboardSets]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboardSets Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "vendorIdentifier",
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "versions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboards",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_sets_v2.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v2/gameCenterLeaderboardSets/{id}",
    "description": "Update a Game Center leaderboard sets (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardSetV2UpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboard_sets_v2.versions.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardSets/{id}/versions",
    "description": "List the versions belonging to a Game Center leaderboard sets (v2).",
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
          "leaderboardSet",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_versions_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterLeaderboardVersions",
    "description": "Create a Game Center leaderboard versions (v2).",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardVersionV2CreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboard_versions_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardVersions/{id}",
    "description": "Read one Game Center leaderboard versions (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterLeaderboardVersions]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboardVersions Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "version",
          "state",
          "leaderboard",
          "localizations"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "leaderboard",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboard_versions_v2.localizations.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboardVersions/{id}/localizations",
    "description": "List the localizations belonging to a Game Center leaderboard versions (v2).",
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
          "version",
          "image"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboards_v2.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v2/gameCenterLeaderboards",
    "description": "Create a Game Center leaderboard — a ranked score board players compete on, either classic (all-time) or recurring.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardV2CreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboards_v2.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v2/gameCenterLeaderboards/{id}",
    "description": "Delete a Game Center leaderboards (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_leaderboards_v2.game_center_score_moderations.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboards/{id}/gameCenterScoreModerations",
    "description": "List the Game Center score moderations belonging to a Game Center leaderboards (v2).",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "exists[blocked]",
        "type": "boolean",
        "description": "filter by attribute 'blocked'"
      },
      {
        "name": "fields[gameCenterScoreModerations]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterScoreModerations Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "rank",
          "score",
          "submittedDate",
          "blocked",
          "preReleased",
          "context",
          "challengeIds",
          "player"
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
          "player"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboards_v2.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboards/{id}",
    "description": "Read one Game Center leaderboards (v2) by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterLeaderboards]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterLeaderboards Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "defaultFormatter",
          "referenceName",
          "vendorIdentifier",
          "submissionType",
          "scoreSortType",
          "scoreRangeStart",
          "scoreRangeEnd",
          "recurrenceStartDate",
          "recurrenceDuration",
          "recurrenceRule",
          "archived",
          "activityProperties",
          "visibility",
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboardSets",
          "gameCenterScoreModerations",
          "activity",
          "challenge",
          "versions"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "gameCenterDetail",
          "gameCenterGroup",
          "gameCenterLeaderboardSets",
          "activity",
          "challenge",
          "versions"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_leaderboards_v2.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v2/gameCenterLeaderboards/{id}",
    "description": "Update a Game Center leaderboards (v2).",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterLeaderboardV2UpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_leaderboards_v2.versions.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v2/gameCenterLeaderboards/{id}/versions",
    "description": "List the versions belonging to a Game Center leaderboards (v2).",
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
          "leaderboard",
          "localizations"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_matchmaking_queues.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterMatchmakingQueues",
    "description": "Create a Game Center matchmaking queue.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingQueueCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_queues.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterMatchmakingQueues/{id}",
    "description": "Delete a Game Center matchmaking queue.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_matchmaking_queues.experiment_matchmaking_queue_sizes.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingQueues/{id}/metrics/experimentMatchmakingQueueSizes",
    "description": "Read experiment matchmaking queue sizes metrics for a Game Center matchmaking queue. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averageNumberOfRequests",
          "-averageNumberOfRequests",
          "p50NumberOfRequests",
          "-p50NumberOfRequests",
          "p95NumberOfRequests",
          "-p95NumberOfRequests"
        ]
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
    "name": "game_center_matchmaking_queues.experiment_matchmaking_requests.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingQueues/{id}/metrics/experimentMatchmakingRequests",
    "description": "Read experiment matchmaking requests metrics for a Game Center matchmaking queue. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "result",
          "gameCenterDetail"
        ]
      },
      {
        "name": "filter[result]",
        "type": "string",
        "description": "filter by 'result' attribute dimension",
        "enum": [
          "MATCHED",
          "CANCELED",
          "EXPIRED"
        ]
      },
      {
        "name": "filter[gameCenterDetail]",
        "type": "string",
        "description": "filter by 'gameCenterDetail' relationship dimension"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averageSecondsInQueue",
          "-averageSecondsInQueue",
          "p50SecondsInQueue",
          "-p50SecondsInQueue",
          "p95SecondsInQueue",
          "-p95SecondsInQueue"
        ]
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
    "name": "game_center_matchmaking_queues.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingQueues/{id}",
    "description": "Read one Game Center matchmaking queue by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterMatchmakingQueues]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterMatchmakingQueues Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "classicMatchmakingBundleIds",
          "ruleSet",
          "experimentRuleSet"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "ruleSet",
          "experimentRuleSet"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_matchmaking_queues.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingQueues",
    "description": "List Game Center matchmaking queues.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[gameCenterMatchmakingQueues]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterMatchmakingQueues Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "classicMatchmakingBundleIds",
          "ruleSet",
          "experimentRuleSet"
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
          "ruleSet",
          "experimentRuleSet"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_matchmaking_queues.matchmaking_queue_sizes.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingQueues/{id}/metrics/matchmakingQueueSizes",
    "description": "Read matchmaking queue sizes metrics for a Game Center matchmaking queue. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averageNumberOfRequests",
          "-averageNumberOfRequests",
          "p50NumberOfRequests",
          "-p50NumberOfRequests",
          "p95NumberOfRequests",
          "-p95NumberOfRequests"
        ]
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
    "name": "game_center_matchmaking_queues.matchmaking_requests.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingQueues/{id}/metrics/matchmakingRequests",
    "description": "Read matchmaking requests metrics for a Game Center matchmaking queue. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "result",
          "gameCenterDetail"
        ]
      },
      {
        "name": "filter[result]",
        "type": "string",
        "description": "filter by 'result' attribute dimension",
        "enum": [
          "MATCHED",
          "CANCELED",
          "EXPIRED"
        ]
      },
      {
        "name": "filter[gameCenterDetail]",
        "type": "string",
        "description": "filter by 'gameCenterDetail' relationship dimension"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averageSecondsInQueue",
          "-averageSecondsInQueue",
          "p50SecondsInQueue",
          "-p50SecondsInQueue",
          "p95SecondsInQueue",
          "-p95SecondsInQueue"
        ]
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
    "name": "game_center_matchmaking_queues.matchmaking_sessions.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingQueues/{id}/metrics/matchmakingSessions",
    "description": "Read matchmaking sessions metrics for a Game Center matchmaking queue. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averagePlayerCount",
          "-averagePlayerCount",
          "p50PlayerCount",
          "-p50PlayerCount",
          "p95PlayerCount",
          "-p95PlayerCount"
        ]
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
    "name": "game_center_matchmaking_queues.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterMatchmakingQueues/{id}",
    "description": "Update a Game Center matchmaking queue.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingQueueUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_rule_set_tests.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterMatchmakingRuleSetTests",
    "description": "Create a Game Center matchmaking rule set test.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingRuleSetTestCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_rule_sets.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterMatchmakingRuleSets",
    "description": "Create a Game Center matchmaking rule set.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingRuleSetCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_rule_sets.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterMatchmakingRuleSets/{id}",
    "description": "Delete a Game Center matchmaking rule set.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_matchmaking_rule_sets.get",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRuleSets/{id}",
    "description": "Read one Game Center matchmaking rule set by ID.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "fields[gameCenterMatchmakingRuleSets]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterMatchmakingRuleSets Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "ruleLanguageVersion",
          "minPlayers",
          "maxPlayers",
          "teams",
          "rules",
          "matchmakingQueues"
        ]
      },
      {
        "name": "include",
        "type": "array",
        "description": "comma-separated list of relationships to include Pull related records in the same call. Without it, checking a relationship costs one extra call per row returned.",
        "enum": [
          "teams",
          "rules",
          "matchmakingQueues"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_matchmaking_rule_sets.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRuleSets",
    "description": "List Game Center matchmaking rule sets.",
    "readOnly": true,
    "pathParams": [],
    "queryParams": [
      {
        "name": "fields[gameCenterMatchmakingRuleSets]",
        "type": "array",
        "description": "the fields to include for returned resources of type gameCenterMatchmakingRuleSets Return only these attributes. A full row set can exceed 200 KB.",
        "enum": [
          "referenceName",
          "ruleLanguageVersion",
          "minPlayers",
          "maxPlayers",
          "teams",
          "rules",
          "matchmakingQueues"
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
          "teams",
          "rules",
          "matchmakingQueues"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_matchmaking_rule_sets.matchmaking_queues.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRuleSets/{id}/matchmakingQueues",
    "description": "List the matchmaking queues belonging to a Game Center matchmaking rule set.",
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
          "ruleSet",
          "experimentRuleSet"
        ]
      }
    ],
    "hasBody": false
  },
  {
    "name": "game_center_matchmaking_rule_sets.rules.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRuleSets/{id}/rules",
    "description": "List the rules belonging to a Game Center matchmaking rule set.",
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
    "name": "game_center_matchmaking_rule_sets.teams.list",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRuleSets/{id}/teams",
    "description": "List the teams belonging to a Game Center matchmaking rule set.",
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
    "name": "game_center_matchmaking_rule_sets.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterMatchmakingRuleSets/{id}",
    "description": "Update a Game Center matchmaking rule set.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingRuleSetUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_rules.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterMatchmakingRules",
    "description": "Create a Game Center matchmaking rule.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingRuleCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_rules.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterMatchmakingRules/{id}",
    "description": "Delete a Game Center matchmaking rule.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_matchmaking_rules.matchmaking_boolean_rule_results.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRules/{id}/metrics/matchmakingBooleanRuleResults",
    "description": "Read matchmaking boolean rule results metrics for a Game Center matchmaking rule. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "result",
          "gameCenterMatchmakingQueue"
        ]
      },
      {
        "name": "filter[result]",
        "type": "string",
        "description": "filter by 'result' attribute dimension"
      },
      {
        "name": "filter[gameCenterMatchmakingQueue]",
        "type": "string",
        "description": "filter by 'gameCenterMatchmakingQueue' relationship dimension"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count"
        ]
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
    "name": "game_center_matchmaking_rules.matchmaking_number_rule_results.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRules/{id}/metrics/matchmakingNumberRuleResults",
    "description": "Read matchmaking number rule results metrics for a Game Center matchmaking rule. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "gameCenterMatchmakingQueue"
        ]
      },
      {
        "name": "filter[gameCenterMatchmakingQueue]",
        "type": "string",
        "description": "filter by 'gameCenterMatchmakingQueue' relationship dimension"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count",
          "averageResult",
          "-averageResult",
          "p50Result",
          "-p50Result",
          "p95Result",
          "-p95Result"
        ]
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
    "name": "game_center_matchmaking_rules.matchmaking_rule_errors.metrics",
    "domain": "game_center",
    "method": "GET",
    "path": "/v1/gameCenterMatchmakingRules/{id}/metrics/matchmakingRuleErrors",
    "description": "Read matchmaking rule errors metrics for a Game Center matchmaking rule. Returns aggregated time-series data, not individual records.",
    "readOnly": true,
    "pathParams": [
      "id"
    ],
    "queryParams": [
      {
        "name": "granularity",
        "type": "string",
        "description": "the granularity of the per-group dataset",
        "enum": [
          "P1D",
          "PT1H",
          "PT15M"
        ],
        "required": true
      },
      {
        "name": "groupBy",
        "type": "array",
        "description": "the dimension by which to group the results",
        "enum": [
          "gameCenterMatchmakingQueue"
        ]
      },
      {
        "name": "filter[gameCenterMatchmakingQueue]",
        "type": "string",
        "description": "filter by 'gameCenterMatchmakingQueue' relationship dimension"
      },
      {
        "name": "sort",
        "type": "array",
        "description": "comma-separated list of sort expressions; metrics will be sorted as specified",
        "enum": [
          "count",
          "-count"
        ]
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
    "name": "game_center_matchmaking_rules.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterMatchmakingRules/{id}",
    "description": "Update a Game Center matchmaking rule.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingRuleUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_teams.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterMatchmakingTeams",
    "description": "Create a Game Center matchmaking team.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingTeamCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_matchmaking_teams.delete",
    "domain": "game_center",
    "method": "DELETE",
    "path": "/v1/gameCenterMatchmakingTeams/{id}",
    "description": "Delete a Game Center matchmaking team.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": false,
    "risk": "destructive"
  },
  {
    "name": "game_center_matchmaking_teams.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterMatchmakingTeams/{id}",
    "description": "Update a Game Center matchmaking team.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterMatchmakingTeamUpdateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_player_achievement_submissions.create",
    "domain": "game_center",
    "method": "POST",
    "path": "/v1/gameCenterPlayerAchievementSubmissions",
    "description": "Create a Game Center player achievement submission.",
    "readOnly": false,
    "pathParams": [],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterPlayerAchievementSubmissionCreateRequest",
    "risk": "low"
  },
  {
    "name": "game_center_score_moderations.update",
    "domain": "game_center",
    "method": "PATCH",
    "path": "/v1/gameCenterScoreModerations/{id}",
    "description": "Update a Game Center score moderation.",
    "readOnly": false,
    "pathParams": [
      "id"
    ],
    "queryParams": [],
    "hasBody": true,
    "bodyRef": "GameCenterScoreModerationUpdateRequest",
    "risk": "public"
  }
];

export const BODY_SCHEMAS: Record<string, unknown> = {
 "GameCenterAchievementLocalizationV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterAchievementLocalizations"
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
       "beforeEarnedDescription": {
        "type": "string"
       },
       "afterEarnedDescription": {
        "type": "string"
       }
      },
      "required": [
       "name",
       "beforeEarnedDescription",
       "locale",
       "afterEarnedDescription"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "version": {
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
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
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
 "GameCenterAchievementLocalizationV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterAchievementLocalizations"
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
       "beforeEarnedDescription": {
        "type": "string",
        "nullable": true
       },
       "afterEarnedDescription": {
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
 "GameCenterAchievementV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterAchievements"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "vendorIdentifier": {
        "type": "string"
       },
       "points": {
        "type": "integer"
       },
       "showBeforeEarned": {
        "type": "boolean"
       },
       "repeatable": {
        "type": "boolean"
       },
       "activityProperties": {
        "type": "object",
        "additionalProperties": {
         "type": "string"
        }
       }
      },
      "required": [
       "vendorIdentifier",
       "repeatable",
       "showBeforeEarned",
       "referenceName",
       "points"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "gameCenterDetail": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterDetails"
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
       "gameCenterGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterGroups"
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
       "versions": {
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
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "versions"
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
        "gameCenterAchievementVersions"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "achievement": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "gameCenterAchievements"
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
 "GameCenterAchievementV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterAchievements"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string",
        "nullable": true
       },
       "points": {
        "type": "integer",
        "nullable": true
       },
       "showBeforeEarned": {
        "type": "boolean",
        "nullable": true
       },
       "repeatable": {
        "type": "boolean",
        "nullable": true
       },
       "archived": {
        "type": "boolean",
        "nullable": true
       },
       "activityProperties": {
        "type": "object",
        "additionalProperties": {
         "type": "string"
        }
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
 "GameCenterAchievementVersionV2CreateRequest": {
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
     "relationships": {
      "type": "object",
      "properties": {
       "achievement": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterAchievements"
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
       "achievement"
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
 "GameCenterActivityAchievementsV2LinkagesRequest": {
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
        "gameCenterAchievements"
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
 "GameCenterActivityCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterActivities"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "vendorIdentifier": {
        "type": "string"
       },
       "playStyle": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ASYNCHRONOUS",
         "SYNCHRONOUS"
        ]
       },
       "minimumPlayersCount": {
        "type": "integer",
        "nullable": true
       },
       "maximumPlayersCount": {
        "type": "integer",
        "nullable": true
       },
       "supportsPartyCode": {
        "type": "boolean",
        "nullable": true
       },
       "properties": {
        "type": "object",
        "additionalProperties": {
         "type": "string"
        }
       }
      },
      "required": [
       "vendorIdentifier",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "gameCenterDetail": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterDetails"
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
       "gameCenterGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterGroups"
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
       "versions": {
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
   },
   "included": {
    "type": "array",
    "items": {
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
      },
      "attributes": {
       "type": "object",
       "properties": {
        "fallbackUrl": {
         "type": "string",
         "nullable": true
        }
       },
       "additionalProperties": false
      },
      "relationships": {
       "type": "object",
       "properties": {
        "activity": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "gameCenterActivities"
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
 "GameCenterActivityLeaderboardsV2LinkagesRequest": {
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
        "gameCenterLeaderboards"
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
 "GameCenterActivityLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterActivityLocalizations"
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
       "description": {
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
       "version": {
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
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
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
 "GameCenterActivityLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterActivityLocalizations"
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
 "GameCenterActivityUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterActivities"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string",
        "nullable": true
       },
       "playStyle": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ASYNCHRONOUS",
         "SYNCHRONOUS"
        ]
       },
       "minimumPlayersCount": {
        "type": "integer",
        "nullable": true
       },
       "maximumPlayersCount": {
        "type": "integer",
        "nullable": true
       },
       "supportsPartyCode": {
        "type": "boolean",
        "nullable": true
       },
       "archived": {
        "type": "boolean",
        "nullable": true
       },
       "properties": {
        "type": "object",
        "additionalProperties": {
         "type": "string"
        }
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
 "GameCenterActivityVersionCreateRequest": {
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
     "attributes": {
      "type": "object",
      "properties": {
       "fallbackUrl": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "activity": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterActivities"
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
       "activity"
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
 "GameCenterActivityVersionUpdateRequest": {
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
     },
     "attributes": {
      "type": "object",
      "properties": {
       "fallbackUrl": {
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
 "GameCenterAppVersionCompatibilityVersionsLinkagesRequest": {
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
        "gameCenterAppVersions"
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
 "GameCenterAppVersionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterAppVersions"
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
 "GameCenterAppVersionUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterAppVersions"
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
 "GameCenterChallengeCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterChallenges"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "vendorIdentifier": {
        "type": "string"
       },
       "challengeType": {
        "type": "string",
        "enum": [
         "LEADERBOARD"
        ]
       },
       "repeatable": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "vendorIdentifier",
       "challengeType",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "gameCenterDetail": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterDetails"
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
       "gameCenterGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterGroups"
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
       "versions": {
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
         }
        },
        "additionalProperties": false
       },
       "leaderboard": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
       "leaderboardV2": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
   },
   "included": {
    "type": "array",
    "items": {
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
      },
      "relationships": {
       "type": "object",
       "properties": {
        "challenge": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "gameCenterChallenges"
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
 "GameCenterChallengeLeaderboardV2LinkageRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboards"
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
 "GameCenterChallengeLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterChallengeLocalizations"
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
       "description": {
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
       "version": {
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
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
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
 "GameCenterChallengeLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterChallengeLocalizations"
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
 "GameCenterChallengeUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterChallenges"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string",
        "nullable": true
       },
       "archived": {
        "type": "boolean",
        "nullable": true
       },
       "repeatable": {
        "type": "boolean",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "leaderboard": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
       "leaderboardV2": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
 "GameCenterChallengeVersionCreateRequest": {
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
     "relationships": {
      "type": "object",
      "properties": {
       "challenge": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterChallenges"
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
       "challenge"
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
 "GameCenterDetailChallengesMinimumPlatformVersionsLinkagesRequest": {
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
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "GameCenterDetailCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterDetails"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "challengeEnabled": {
        "type": "boolean",
        "deprecated": true,
        "nullable": true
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
 "GameCenterDetailGameCenterAchievementsV2LinkagesRequest": {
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
        "gameCenterAchievements"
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
 "GameCenterDetailGameCenterLeaderboardSetsV2LinkagesRequest": {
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
        "gameCenterLeaderboardSets"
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
 "GameCenterDetailGameCenterLeaderboardsV2LinkagesRequest": {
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
        "gameCenterLeaderboards"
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
 "GameCenterDetailPlayerUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterDetailPlayers"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "blocked": {
        "type": "boolean",
        "nullable": true
       },
       "bundleId": {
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
 "GameCenterDetailUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterDetails"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "challengeEnabled": {
        "type": "boolean",
        "deprecated": true,
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "gameCenterGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterGroups"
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
       "defaultLeaderboard": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
       "defaultLeaderboardV2": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
       "defaultGroupLeaderboard": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
       "defaultGroupLeaderboardV2": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
 "GameCenterGroupCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterGroups"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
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
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "GameCenterGroupGameCenterAchievementsV2LinkagesRequest": {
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
        "gameCenterAchievements"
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
 "GameCenterGroupGameCenterLeaderboardSetsV2LinkagesRequest": {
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
        "gameCenterLeaderboardSets"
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
 "GameCenterGroupGameCenterLeaderboardsV2LinkagesRequest": {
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
        "gameCenterLeaderboards"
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
 "GameCenterGroupUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterGroups"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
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
 "GameCenterLeaderboardEntrySubmissionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardEntrySubmissions"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "bundleId": {
        "type": "string"
       },
       "challengeIds": {
        "type": "array",
        "items": {
         "type": "string"
        },
        "nullable": true
       },
       "context": {
        "type": "string",
        "format": "number",
        "nullable": true
       },
       "scopedPlayerId": {
        "type": "string"
       },
       "score": {
        "type": "string",
        "format": "number"
       },
       "submittedDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "vendorIdentifier": {
        "type": "string"
       },
       "preReleased": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "vendorIdentifier",
       "score",
       "bundleId",
       "scopedPlayerId"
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
 "GameCenterLeaderboardLocalizationV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardLocalizations"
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
       "formatterOverride": {
        "type": "string",
        "enum": [
         "INTEGER",
         "DECIMAL_POINT_1_PLACE",
         "DECIMAL_POINT_2_PLACE",
         "DECIMAL_POINT_3_PLACE",
         "ELAPSED_TIME_CENTISECOND",
         "ELAPSED_TIME_MINUTE",
         "ELAPSED_TIME_SECOND",
         "MONEY_POUND_DECIMAL",
         "MONEY_POUND",
         "MONEY_DOLLAR_DECIMAL",
         "MONEY_DOLLAR",
         "MONEY_EURO_DECIMAL",
         "MONEY_EURO",
         "MONEY_FRANC_DECIMAL",
         "MONEY_FRANC",
         "MONEY_KRONER_DECIMAL",
         "MONEY_KRONER",
         "MONEY_YEN"
        ]
       },
       "formatterSuffix": {
        "type": "string",
        "nullable": true
       },
       "formatterSuffixSingular": {
        "type": "string",
        "nullable": true
       },
       "description": {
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
       "version": {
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
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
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
 "GameCenterLeaderboardLocalizationV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardLocalizations"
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
       "formatterOverride": {
        "type": "string",
        "enum": [
         "INTEGER",
         "DECIMAL_POINT_1_PLACE",
         "DECIMAL_POINT_2_PLACE",
         "DECIMAL_POINT_3_PLACE",
         "ELAPSED_TIME_CENTISECOND",
         "ELAPSED_TIME_MINUTE",
         "ELAPSED_TIME_SECOND",
         "MONEY_POUND_DECIMAL",
         "MONEY_POUND",
         "MONEY_DOLLAR_DECIMAL",
         "MONEY_DOLLAR",
         "MONEY_EURO_DECIMAL",
         "MONEY_EURO",
         "MONEY_FRANC_DECIMAL",
         "MONEY_FRANC",
         "MONEY_KRONER_DECIMAL",
         "MONEY_KRONER",
         "MONEY_YEN"
        ]
       },
       "formatterSuffix": {
        "type": "string",
        "nullable": true
       },
       "formatterSuffixSingular": {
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
 "GameCenterLeaderboardSetLocalizationV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardSetLocalizations"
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
       "version": {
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
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "version"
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
 "GameCenterLeaderboardSetLocalizationV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardSetLocalizations"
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
 "GameCenterLeaderboardSetMemberLocalizationCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardSetMemberLocalizations"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "name": {
        "type": "string",
        "nullable": true
       },
       "locale": {
        "type": "string",
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "gameCenterLeaderboardSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboardSets"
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
       "gameCenterLeaderboard": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
       "gameCenterLeaderboard",
       "gameCenterLeaderboardSet"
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
 "GameCenterLeaderboardSetMemberLocalizationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardSetMemberLocalizations"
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
 "GameCenterLeaderboardSetV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardSets"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "vendorIdentifier": {
        "type": "string"
       }
      },
      "required": [
       "vendorIdentifier",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "gameCenterDetail": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterDetails"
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
       "gameCenterGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterGroups"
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
       "gameCenterLeaderboards": {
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
              "gameCenterLeaderboards"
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
       "versions": {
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
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "versions"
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
        "gameCenterLeaderboardSetVersions"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "leaderboardSet": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "gameCenterLeaderboardSets"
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
 "GameCenterLeaderboardSetV2GameCenterLeaderboardsLinkagesRequest": {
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
        "gameCenterLeaderboards"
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
 "GameCenterLeaderboardSetV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboardSets"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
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
 "GameCenterLeaderboardSetVersionV2CreateRequest": {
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
     "relationships": {
      "type": "object",
      "properties": {
       "leaderboardSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboardSets"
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
       "leaderboardSet"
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
 "GameCenterLeaderboardV2CreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboards"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "defaultFormatter": {
        "type": "string",
        "enum": [
         "INTEGER",
         "DECIMAL_POINT_1_PLACE",
         "DECIMAL_POINT_2_PLACE",
         "DECIMAL_POINT_3_PLACE",
         "ELAPSED_TIME_CENTISECOND",
         "ELAPSED_TIME_MINUTE",
         "ELAPSED_TIME_SECOND",
         "MONEY_POUND_DECIMAL",
         "MONEY_POUND",
         "MONEY_DOLLAR_DECIMAL",
         "MONEY_DOLLAR",
         "MONEY_EURO_DECIMAL",
         "MONEY_EURO",
         "MONEY_FRANC_DECIMAL",
         "MONEY_FRANC",
         "MONEY_KRONER_DECIMAL",
         "MONEY_KRONER",
         "MONEY_YEN"
        ]
       },
       "referenceName": {
        "type": "string"
       },
       "vendorIdentifier": {
        "type": "string"
       },
       "submissionType": {
        "type": "string",
        "enum": [
         "BEST_SCORE",
         "MOST_RECENT_SCORE"
        ]
       },
       "scoreSortType": {
        "type": "string",
        "enum": [
         "ASC",
         "DESC"
        ]
       },
       "scoreRangeStart": {
        "type": "string",
        "format": "number",
        "nullable": true
       },
       "scoreRangeEnd": {
        "type": "string",
        "format": "number",
        "nullable": true
       },
       "recurrenceStartDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "recurrenceDuration": {
        "type": "string",
        "format": "duration",
        "nullable": true
       },
       "recurrenceRule": {
        "type": "string",
        "nullable": true
       },
       "activityProperties": {
        "type": "object",
        "additionalProperties": {
         "type": "string"
        }
       },
       "visibility": {
        "type": "string",
        "nullable": true,
        "enum": [
         "SHOW_FOR_ALL",
         "HIDE_FOR_ALL"
        ]
       }
      },
      "required": [
       "vendorIdentifier",
       "submissionType",
       "defaultFormatter",
       "scoreSortType",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "gameCenterDetail": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterDetails"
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
       "gameCenterGroup": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterGroups"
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
       "gameCenterLeaderboardSets": {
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
              "gameCenterLeaderboardSets"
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
       "versions": {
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
         }
        },
        "required": [
         "data"
        ],
        "additionalProperties": false
       }
      },
      "required": [
       "versions"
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
        "gameCenterLeaderboardVersions"
       ]
      },
      "id": {
       "type": "string"
      },
      "relationships": {
       "type": "object",
       "properties": {
        "leaderboard": {
         "type": "object",
         "properties": {
          "data": {
           "type": "object",
           "properties": {
            "type": {
             "type": "string",
             "enum": [
              "gameCenterLeaderboards"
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
 "GameCenterLeaderboardV2UpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterLeaderboards"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "defaultFormatter": {
        "type": "string",
        "enum": [
         "INTEGER",
         "DECIMAL_POINT_1_PLACE",
         "DECIMAL_POINT_2_PLACE",
         "DECIMAL_POINT_3_PLACE",
         "ELAPSED_TIME_CENTISECOND",
         "ELAPSED_TIME_MINUTE",
         "ELAPSED_TIME_SECOND",
         "MONEY_POUND_DECIMAL",
         "MONEY_POUND",
         "MONEY_DOLLAR_DECIMAL",
         "MONEY_DOLLAR",
         "MONEY_EURO_DECIMAL",
         "MONEY_EURO",
         "MONEY_FRANC_DECIMAL",
         "MONEY_FRANC",
         "MONEY_KRONER_DECIMAL",
         "MONEY_KRONER",
         "MONEY_YEN"
        ]
       },
       "referenceName": {
        "type": "string",
        "nullable": true
       },
       "submissionType": {
        "type": "string",
        "nullable": true,
        "enum": [
         "BEST_SCORE",
         "MOST_RECENT_SCORE"
        ]
       },
       "scoreSortType": {
        "type": "string",
        "nullable": true,
        "enum": [
         "ASC",
         "DESC"
        ]
       },
       "scoreRangeStart": {
        "type": "string",
        "format": "number",
        "nullable": true
       },
       "scoreRangeEnd": {
        "type": "string",
        "format": "number",
        "nullable": true
       },
       "recurrenceStartDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "recurrenceDuration": {
        "type": "string",
        "format": "duration",
        "nullable": true
       },
       "recurrenceRule": {
        "type": "string",
        "nullable": true
       },
       "archived": {
        "type": "boolean",
        "nullable": true
       },
       "activityProperties": {
        "type": "object",
        "additionalProperties": {
         "type": "string"
        }
       },
       "visibility": {
        "type": "string",
        "nullable": true,
        "enum": [
         "SHOW_FOR_ALL",
         "HIDE_FOR_ALL"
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
 "GameCenterLeaderboardVersionV2CreateRequest": {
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
     "relationships": {
      "type": "object",
      "properties": {
       "leaderboard": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterLeaderboards"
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
       "leaderboard"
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
 "GameCenterMatchmakingQueueCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingQueues"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "classicMatchmakingBundleIds": {
        "type": "array",
        "items": {
         "type": "string"
        },
        "nullable": true
       }
      },
      "required": [
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "ruleSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterMatchmakingRuleSets"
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
       "experimentRuleSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterMatchmakingRuleSets"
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
       "ruleSet"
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
 "GameCenterMatchmakingQueueUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingQueues"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "classicMatchmakingBundleIds": {
        "type": "array",
        "items": {
         "type": "string"
        },
        "nullable": true
       }
      },
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "ruleSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterMatchmakingRuleSets"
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
       "experimentRuleSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterMatchmakingRuleSets"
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
 "GameCenterMatchmakingRuleCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingRules"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "description": {
        "type": "string"
       },
       "type": {
        "type": "string",
        "enum": [
         "COMPATIBLE",
         "DISTANCE",
         "MATCH",
         "TEAM"
        ]
       },
       "expression": {
        "type": "string"
       },
       "weight": {
        "type": "number",
        "nullable": true
       }
      },
      "required": [
       "expression",
       "description",
       "type",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "ruleSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterMatchmakingRuleSets"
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
       "ruleSet"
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
 "GameCenterMatchmakingRuleSetCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingRuleSets"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "ruleLanguageVersion": {
        "type": "integer"
       },
       "minPlayers": {
        "type": "integer"
       },
       "maxPlayers": {
        "type": "integer"
       }
      },
      "required": [
       "maxPlayers",
       "minPlayers",
       "referenceName",
       "ruleLanguageVersion"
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
 "GameCenterMatchmakingRuleSetTestCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingRuleSetTests"
      ]
     },
     "relationships": {
      "type": "object",
      "properties": {
       "matchmakingRuleSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterMatchmakingRuleSets"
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
       "matchmakingRequests": {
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
              "gameCenterMatchmakingTestRequests"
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
       "matchmakingRuleSet",
       "matchmakingRequests"
      ],
      "additionalProperties": false
     }
    },
    "required": [
     "relationships",
     "type"
    ],
    "additionalProperties": false
   },
   "included": {
    "type": "array",
    "items": {
     "oneOf": [
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "gameCenterMatchmakingTestPlayerProperties"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "playerId": {
           "type": "string"
          },
          "properties": {
           "type": "array",
           "items": {
            "type": "object",
            "properties": {
             "key": {
              "type": "string"
             },
             "value": {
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
        "type"
       ],
       "additionalProperties": false
      },
      {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "gameCenterMatchmakingTestRequests"
         ]
        },
        "id": {
         "type": "string"
        },
        "attributes": {
         "type": "object",
         "properties": {
          "requestName": {
           "type": "string"
          },
          "secondsInQueue": {
           "type": "integer"
          },
          "locale": {
           "type": "string",
           "nullable": true,
           "enum": [
            "AR-SA",
            "CA-ES",
            "CS-CZ",
            "DA-DK",
            "DE-DE",
            "EL-GR",
            "EN-AU",
            "EN-GB",
            "EN-US",
            "EN-KY",
            "ES-ES",
            "ES-MX",
            "FI-FI",
            "FR-CA",
            "FR-FR",
            "HI-IN",
            "HR-HR",
            "HU-HU",
            "ID-ID",
            "IT-IT",
            "IW-IL",
            "JA-JP",
            "KO-KR",
            "MS-MY",
            "NL-NL",
            "NO-NO",
            "PL-PL",
            "PT-BR",
            "PT-PT",
            "RO-RO",
            "RU-RU",
            "SK-SK",
            "SV-SE",
            "TH-TH",
            "TR-TR",
            "UK-UA",
            "ZH-CN",
            "ZH-TW",
            "ZH-HK"
           ]
          },
          "location": {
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
          "minPlayers": {
           "type": "integer",
           "nullable": true
          },
          "maxPlayers": {
           "type": "integer",
           "nullable": true
          },
          "playerCount": {
           "type": "integer",
           "nullable": true
          },
          "bundleId": {
           "type": "string"
          },
          "platform": {
           "type": "string",
           "enum": [
            "IOS",
            "MAC_OS",
            "TV_OS",
            "VISION_OS"
           ]
          },
          "appVersion": {
           "type": "string"
          }
         },
         "additionalProperties": false
        },
        "relationships": {
         "type": "object",
         "properties": {
          "matchmakingPlayerProperties": {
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
                 "gameCenterMatchmakingTestPlayerProperties"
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
        "type"
       ],
       "additionalProperties": false
      }
     ]
    }
   }
  },
  "required": [
   "data"
  ],
  "additionalProperties": false
 },
 "GameCenterMatchmakingRuleSetUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingRuleSets"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "minPlayers": {
        "type": "integer",
        "nullable": true
       },
       "maxPlayers": {
        "type": "integer",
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
 "GameCenterMatchmakingRuleUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingRules"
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
       "expression": {
        "type": "string",
        "nullable": true
       },
       "weight": {
        "type": "number",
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
 "GameCenterMatchmakingTeamCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingTeams"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "referenceName": {
        "type": "string"
       },
       "minPlayers": {
        "type": "integer"
       },
       "maxPlayers": {
        "type": "integer"
       }
      },
      "required": [
       "maxPlayers",
       "minPlayers",
       "referenceName"
      ],
      "additionalProperties": false
     },
     "relationships": {
      "type": "object",
      "properties": {
       "ruleSet": {
        "type": "object",
        "properties": {
         "data": {
          "type": "object",
          "properties": {
           "type": {
            "type": "string",
            "enum": [
             "gameCenterMatchmakingRuleSets"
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
       "ruleSet"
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
 "GameCenterMatchmakingTeamUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterMatchmakingTeams"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "minPlayers": {
        "type": "integer",
        "nullable": true
       },
       "maxPlayers": {
        "type": "integer",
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
 "GameCenterPlayerAchievementSubmissionCreateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterPlayerAchievementSubmissions"
      ]
     },
     "attributes": {
      "type": "object",
      "properties": {
       "bundleId": {
        "type": "string"
       },
       "challengeIds": {
        "type": "array",
        "items": {
         "type": "string"
        },
        "nullable": true
       },
       "percentageAchieved": {
        "type": "integer"
       },
       "scopedPlayerId": {
        "type": "string"
       },
       "submittedDate": {
        "type": "string",
        "format": "date-time",
        "nullable": true
       },
       "vendorIdentifier": {
        "type": "string"
       },
       "preReleased": {
        "type": "boolean",
        "nullable": true
       }
      },
      "required": [
       "vendorIdentifier",
       "percentageAchieved",
       "bundleId",
       "scopedPlayerId"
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
 "GameCenterScoreModerationUpdateRequest": {
  "type": "object",
  "properties": {
   "data": {
    "type": "object",
    "properties": {
     "type": {
      "type": "string",
      "enum": [
       "gameCenterScoreModerations"
      ]
     },
     "id": {
      "type": "string"
     },
     "attributes": {
      "type": "object",
      "properties": {
       "blocked": {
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
