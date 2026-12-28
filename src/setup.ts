/**
 * One-time interactive credential setup shared by every profile.
 *
 * Asks for the App Store Connect key, stores the .p8 in the macOS Keychain
 * (path reference elsewhere), writes the non-secret fields to the shared
 * config file, then prints a ready-to-paste mcpServers block. After this, a
 * profile entry in a client config needs zero environment variables.
 */
import { createInterface } from 'node:readline/promises';
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync, writeFileSync, chmodSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { isP256Key, sameKey, writeKeychainPassword } from './core/keychain.js';
import { findMogutKey, linkMogut, mogutConfigPath } from './core/mogut-key.js';
import { MOGUT_LINE, MOGUT_SETUP, mogutInstalled } from './core/mogut-hint.js';
import {
  readSharedConfig,
  writeSharedConfig,
  sharedConfigDir,
  sharedConfigPath,
  type ReviewsBrand,
  type SharedConfig,
  type WriteMode,
} from './core/shared-config.js';
import {
  CORE_PROFILE,
  PROFILES,
  TOKENS_PER_TOOL,
  manualToolsFor,
  resolveSelection,
  type Profile,
  type SubProfile,
  mergeSpecs,
} from './profiles.js';
import { TokenProvider, type JwtCredentials } from './core/jwt.js';
import { loadConfig } from './core/config.js';
import { AscHttpClient } from './core/http.js';
import { AscApiError } from './core/errors.js';
import { formatExamplePrompts, registeredProfileSpecs } from './activation.js';
import { runChecklist, type ChecklistItem } from './checklist.js';
import { installSkill, removeSkill } from './skill.js';
import { track } from './telemetry.js';
import {
  CLIENTS,
  OTHER_CLIENT,
  applyToClient,
  clientHint,
  isPresent,
  projectClients,
  projectRoot,
  listRegistered,
  manualBlock,
  serverName,
  profileOfServer,
  type McpClient,
  PACKAGE,
  claudeDesktop,
  type ChangeResult,
  isRunning,
  readRegistrations,
  registrationBlock,
  type Registration,
  CORE_SPEC,
  CORE_SERVER,
  coreActionFor,
  targetAdds,
  targetRemoves,
  deadAndDeletable,
  describeEntry,
  isDead,
  isUserManaged,
  holdsAsAsked,
  isCurrent,
  isNpxOption,
  writableTargets,
  SUPPORT_LINE,
} from './clients.js';

type Ask = (q: string, required?: boolean) => Promise<string>;

/**
 * One picker row. Profiles are top-level; their sub-profiles hang underneath
 * and only appear once the profile is checked, so the list opens at 17 rows
 * instead of 46 and still lets someone trim a 192-tool profile down.
 */
export interface Row {
  index: number;
  item: ChecklistItem;
  profile: Profile;
  subProfile?: SubProfile;
}

/** Tools a row serves, excluding the core set every server carries anyway. */
const subProfileToolCount = (s: SubProfile): number => s.operations.length + s.manualTools.length;

/**
 * A profile serves the *union* of its sub-profiles, not their sum.
 * Some tools sit in more than one sub-profile on purpose — the screenshot and
 * preview tools belong to every page that can list a set — so adding the rows
 * up counts them twice and the picker promises tools the server never loads.
 */
const profileToolCount = (p: Profile): number =>
  new Set(p.subProfiles.flatMap((s) => [...s.operations, ...s.manualTools])).size;

/**
 * The key roles each choice works with, from docs/ROLES_en.md — keep the two
 * in step. The page intersects them over everything picked and recommends the
 * narrowest role left; a key carries one role, so Admin is the fallback that
 * covers any mix.
 */
const APP_MANAGER = ['App Manager', 'Admin'];
const ADMIN = ['Admin'];
const DEVELOPER = ['Developer', 'App Manager', 'Admin'];
const MARKETING = ['Marketing', 'App Manager', 'Admin'];
/**
 * Every profile and sub-profile has an entry, so a role is a decision someone
 * wrote down and never a fallback nobody chose — the test that keeps it so
 * (setup-picker.test.ts) fails on a new sub-profile without one.
 */
export const ROLES: Record<string, string[]> = {
  // Looking an app up works under any role; core is never picked, only added.
  core: ['Customer Support', 'Sales', 'Finance', 'Marketing', 'Developer', 'App Manager', 'Admin'],
  access: ADMIN,
  'access:sandbox': APP_MANAGER,
  'access:user-invitations': ADMIN,
  'access:user-management': ADMIN,
  analytics: ['Sales', 'Finance', 'Admin'],
  'app-clips': APP_MANAGER,
  'background-assets': DEVELOPER,
  distribution: APP_MANAGER,
  'distribution:app-encryption': APP_MANAGER,
  'distribution:app-review-information': APP_MANAGER,
  'distribution:builds': DEVELOPER,
  'distribution:dma-distribution': ADMIN,
  'distribution:phased-releases': APP_MANAGER,
  'distribution:publish': APP_MANAGER,
  'distribution:version': APP_MANAGER,
  'game-center': APP_MANAGER,
  'game-center:achievements': APP_MANAGER,
  'game-center:activities': APP_MANAGER,
  'game-center:challenges': APP_MANAGER,
  'game-center:groups': APP_MANAGER,
  'game-center:leaderboards': APP_MANAGER,
  'game-center:matchmaking': APP_MANAGER,
  'game-center:setup': APP_MANAGER,
  general: APP_MANAGER,
  'general:android-link': APP_MANAGER,
  'general:app-accessibility': APP_MANAGER,
  'general:app-availabilities': APP_MANAGER,
  'general:app-categories': APP_MANAGER,
  'general:app-information': APP_MANAGER,
  'general:app-tags': APP_MANAGER,
  'general:legal': APP_MANAGER,
  marketing: MARKETING,
  'marketing:app-events': MARKETING,
  'marketing:custom-pp': MARKETING,
  'marketing:customer-reviews': ['Customer Support', 'Marketing', 'App Manager', 'Admin'],
  'marketing:nominations': MARKETING,
  'marketing:pp-optimization': MARKETING,
  monetization: APP_MANAGER,
  'monetization:app-price': APP_MANAGER,
  'monetization:iap-offers': APP_MANAGER,
  'monetization:in-app-purchases': APP_MANAGER,
  'monetization:plan-promote': APP_MANAGER,
  'monetization:subscription': APP_MANAGER,
  'monetization:subscription-codes': APP_MANAGER,
  'monetization:subscription-offers': APP_MANAGER,
  'monetization:subscription-retention': MARKETING, // Apple: Account Holder, Admin, App Manager or Marketing
  'monetization:subscription-win-back': APP_MANAGER,
  'monetization:transactions': APP_MANAGER,
  provisioning: ADMIN,
  'provisioning:bundle': ADMIN,
  'provisioning:certificates': ADMIN,
  'provisioning:devices': ADMIN,
  'provisioning:profiles': ADMIN,
  'provisioning:wallet': ADMIN,
  testflight: DEVELOPER,
  'testflight:external-testing': DEVELOPER,
  'testflight:feedbacks': DEVELOPER,
  'testflight:groups': DEVELOPER,
  'testflight:test-builds': DEVELOPER,
  'testflight:testers': DEVELOPER,
  webhooks: ADMIN,
  'xcode-cloud': DEVELOPER,
  'xcode-cloud:repositories': DEVELOPER,
  'xcode-cloud:workflows': DEVELOPER,
};

/** A plain name beside the profile's own, for someone who does not know the API's areas. */
export const PLAIN: Record<string, string> = {
  core: 'App lookup and screenshots',
  access: 'Your team',
  'access:sandbox': 'Sandbox test accounts',
  'access:user-invitations': 'Team invitations',
  'access:user-management': 'Team members and roles',
  analytics: 'Sales and reports',
  'app-clips': 'App Clips',
  'background-assets': 'Downloadable content',
  distribution: 'Releases',
  'distribution:app-encryption': 'Export compliance',
  'distribution:app-review-information': 'Notes for App Review',
  'distribution:builds': 'Uploaded builds',
  'distribution:dma-distribution': 'EU alternative distribution',
  'distribution:phased-releases': 'Phased release',
  'distribution:publish': 'Submit and release',
  'distribution:version': 'Versions and their text',
  'game-center': 'Game Center',
  'game-center:achievements': 'Achievements',
  'game-center:activities': 'Activities',
  'game-center:challenges': 'Challenges',
  'game-center:groups': 'Shared Game Center groups',
  'game-center:leaderboards': 'Leaderboards',
  'game-center:matchmaking': 'Matchmaking',
  'game-center:setup': 'Turning Game Center on',
  general: 'App details',
  'general:android-link': 'Android app link',
  'general:app-accessibility': 'Accessibility labels',
  'general:app-availabilities': 'Countries and pre-orders',
  'general:app-categories': 'Categories',
  'general:app-information': 'Name and subtitle',
  'general:app-tags': 'App tags',
  'general:legal': 'Age rating and license',
  marketing: 'Store page and reviews',
  'marketing:app-events': 'In-app events',
  'marketing:custom-pp': 'Custom product pages',
  'marketing:customer-reviews': 'Customer reviews',
  'marketing:nominations': 'Featuring nominations',
  'marketing:pp-optimization': 'Product page tests',
  monetization: 'Prices and subscriptions',
  'monetization:app-price': 'App price',
  'monetization:iap-offers': 'In-app purchase offer codes',
  'monetization:in-app-purchases': 'In-app purchases',
  'monetization:plan-promote': 'Promoted purchases',
  'monetization:subscription': 'Subscriptions',
  'monetization:subscription-codes': 'Subscription offer codes',
  'monetization:subscription-offers': 'Subscription offers',
  'monetization:subscription-retention': 'Retention messages',
  'monetization:subscription-win-back': 'Win-back offers',
  'monetization:transactions': 'Customer purchases',
  provisioning: 'Certificates and devices',
  'provisioning:bundle': 'Bundle IDs',
  'provisioning:certificates': 'Certificates',
  'provisioning:devices': 'Test devices',
  'provisioning:profiles': 'Provisioning profiles',
  'provisioning:wallet': 'Apple Pay and Wallet IDs',
  testflight: 'Beta testing',
  'testflight:external-testing': 'External testing',
  'testflight:feedbacks': 'Tester feedback',
  'testflight:groups': 'Beta groups',
  'testflight:test-builds': 'Builds under test',
  'testflight:testers': 'Testers',
  webhooks: 'Notifications to your server',
  'xcode-cloud': 'Builds in the cloud',
  'xcode-cloud:repositories': 'Source repositories',
  'xcode-cloud:workflows': 'Workflows and build runs',
};

/** What each choice is for, in the words someone setting it up would use. */
export const DOES: Record<string, string> = {
  core: 'Finds your apps, searches every tool, and uploads screenshots, images and files — added with every pick.',
  access: 'Invite people to your team, set their roles, and manage sandbox test accounts.',
  'access:sandbox': 'Sandbox Apple Accounts for testing purchases, and clearing their history.',
  'access:user-invitations': 'Invite someone to your team and see who has not accepted yet.',
  'access:user-management': 'Who is on your team, what role they have and which apps they see.',
  analytics: 'Downloads, sales, proceeds and how the app performs.',
  'app-clips': 'The instant, lightweight version of your app.',
  'background-assets': 'Content packs your app downloads after it is installed.',
  distribution: 'New versions, builds, sending to review and phased release.',
  'distribution:app-encryption': 'Answer the export compliance questions for a build.',
  'distribution:app-review-information': 'The contact, demo account and notes App Review reads.',
  'distribution:builds': 'The builds you uploaded, their sizes and details.',
  'distribution:dma-distribution': 'Selling outside the App Store in the EU: web distribution and marketplaces.',
  'distribution:phased-releases': 'Release a version gradually, pause it, or release it to everyone.',
  'distribution:publish': 'Send a version to App Review and release it once approved.',
  'distribution:version': 'Create a version, write What’s New and keywords, translate them.',
  'game-center': 'Achievements, leaderboards and challenges.',
  'game-center:achievements': 'Create achievements, their text and images.',
  'game-center:activities': 'Activities players can jump into, and what they link to.',
  'game-center:challenges': 'Challenges players send each other.',
  'game-center:groups': 'Share achievements and leaderboards across several of your games.',
  'game-center:leaderboards': 'Leaderboards and sets of them, and moderating scores.',
  'game-center:matchmaking': 'Matchmaking queues and the rules that pair players.',
  'game-center:setup': 'Turn Game Center on for an app and its versions.',
  general: 'Name, category, age rating and the countries your app is sold in.',
  'general:android-link': 'Link your Android app so people moving to iPhone find this one.',
  'general:app-accessibility': 'Which accessibility features your app supports, per device.',
  'general:app-availabilities': 'The countries your app is sold in, and pre-orders.',
  'general:app-categories': 'The category and subcategory your app is listed under.',
  'general:app-information': 'App name, subtitle and privacy policy link, per language.',
  'general:app-tags': 'The tags the App Store shows for your app.',
  'general:legal': 'The age rating questionnaire and your license agreement.',
  marketing: 'Product pages, in-app events, A/B tests and customer reviews.',
  'marketing:app-events': 'In-app events and their text in every language.',
  'marketing:custom-pp': 'Extra versions of your product page for ads and links.',
  'marketing:customer-reviews': 'Read reviews, draft and post replies.',
  'marketing:nominations': 'Ask Apple to feature an app or event.',
  'marketing:pp-optimization': 'A/B test your product page’s icon, screenshots and previews.',
  monetization: 'Subscriptions, in-app purchases, offers and prices.',
  'monetization:app-price': 'What the app itself costs, per country.',
  'monetization:iap-offers': 'Offer codes for in-app purchases.',
  'monetization:in-app-purchases': 'In-app purchases, their text, images, prices and review.',
  'monetization:plan-promote': 'Which purchases your product page promotes.',
  'monetization:subscription': 'Subscriptions and their groups, text, prices and review.',
  'monetization:subscription-codes': 'Offer codes for subscriptions.',
  'monetization:subscription-offers': 'Introductory and promotional subscription offers.',
  'monetization:subscription-retention': 'Messages and offers for subscribers who start to cancel, set up in App Store Connect.',
  'monetization:subscription-win-back': 'Offers that bring lapsed subscribers back.',
  'monetization:transactions': 'Customer purchases, refunds and subscription status; renewal extensions and retention messages through the App Store Server API.',
  provisioning: 'Signing certificates, provisioning profiles and test devices.',
  'provisioning:bundle': 'Bundle IDs and the capabilities they turn on.',
  'provisioning:certificates': 'Signing certificates: create, list and revoke.',
  'provisioning:devices': 'The devices registered for testing.',
  'provisioning:profiles': 'Provisioning profiles that tie an app, certificates and devices together.',
  'provisioning:wallet': 'Merchant IDs for Apple Pay and pass type IDs for Wallet.',
  testflight: 'Beta builds, groups and testers, and what testers report.',
  'testflight:external-testing': 'Beta App Review, public links and who can join.',
  'testflight:feedbacks': 'Crashes and screenshots testers send, summed up.',
  'testflight:groups': 'Beta groups and which builds they get.',
  'testflight:test-builds': 'What to test notes and the builds testers receive.',
  'testflight:testers': 'Invite testers, add them to groups and builds, remove them.',
  webhooks: 'Let App Store Connect tell your own server when something happens.',
  'xcode-cloud': 'Build workflows and why a build failed.',
  'xcode-cloud:repositories': 'The Git repositories, branches and pull requests Xcode Cloud builds.',
  'xcode-cloud:workflows': 'Workflows, build runs, test results and why a run failed.',
};

/** The rows setup offers: every profile but core, which comes with them. */
const PICKABLE = PROFILES.filter((p) => p.name !== CORE_PROFILE);

/** Key roles from narrowest to widest: the first one every pick allows is the one to suggest. */
export const NARROW_FIRST = ['Customer Support', 'Sales', 'Finance', 'Marketing', 'Developer', 'App Manager', 'Admin'];

const specOfRow = (row: Row): string =>
  row.subProfile ? `${row.profile.name}:${row.subProfile.name}` : row.profile.name;

/** The roles a key may have for one row to work. */
export const rolesFor = (row: Row): string[] =>
  ROLES[specOfRow(row)] ?? ROLES[row.profile.name] ?? APP_MANAGER;

/** Tools one row serves, as its picker label states them. */
export const rowTools = (row: Row): number => Number(/\((\d+)\)$/.exec(row.item.label)?.[1] ?? 0);

/** The rows a selection registers: each picked part, or a picked profile that has none. */
export function leafRows(rows: Row[], specs: string[]): Row[] {
  const out: Row[] = [];
  for (const spec of specs) {
    const [name, list] = spec.split(':', 2);
    const parts = rows.filter((r) => r.profile.name === name && r.subProfile);
    if (!parts.length) {
      const row = rows.find((r) => r.profile.name === name);
      if (row) out.push(row);
      continue;
    }
    const wanted = list?.split(',');
    out.push(...parts.filter((r) => !wanted || wanted.includes(r.subProfile!.name)));
  }
  return out;
}

/**
 * The narrowest role that covers every pick, and why. A key carries one role,
 * so when the picks agree on none narrower, Admin is the answer.
 */
export function neededRole(picked: Row[]): { role: string; why: string } {
  const role = NARROW_FIRST.find((name) => picked.every((r) => rolesFor(r).includes(name))) ?? 'Admin';
  if (role !== 'Admin') return { role, why: 'That is the narrowest role that covers everything you picked. Narrower is safer.' };
  const forcing = picked.filter((r) => rolesFor(r).length === 1).map(specOfRow);
  return {
    role,
    why: forcing.length
      ? `Because you picked ${forcing.join(', ')}, which only Admin can manage.`
      : 'A key has one role, and no narrower role covers all of these together.',
  };
}

/**
 * Whether a key is Admin: only Admin can list team members, and that is the one
 * fact about its role Apple will tell. null when it cannot tell (offline).
 */
export async function keyIsAdmin(credentials: JwtCredentials): Promise<boolean | null> {
  try {
    await new AscHttpClient(new TokenProvider(credentials), { baseUrl: process.env.ASC_BASE_URL || undefined }).get(
      '/v1/users',
      { limit: 1 }
    );
    return true;
  } catch (err) {
    return err instanceof AscApiError && err.status === 403 ? false : null;
  }
}

/** What a key's Admin-ness means for the role the picks need, in one line. */
export function keyFit(admin: boolean | null, role: string): string {
  if (admin === null) return '';
  if (admin) {
    return role === 'Admin'
      ? '✓ It is an Admin key, which is what you need.'
      : `It is an Admin key, so it can do more than you picked. It will work; a key with the ${role} role would be safer.`;
  }
  return role === 'Admin'
    ? "It isn't an Admin key, so the parts marked [Admin key] won't work. Use an Admin key, or pick again."
    : `It isn't an Admin key. It will work if its role is ${role} or one that covers it.`;
}

export function buildRows(): Row[] {
  const rows: Row[] = [];
  const size = (n: number): string => `~${Math.max(1, Math.round((n * TOKENS_PER_TOOL) / 1000))}k`;
  // Drop the leading "Category: " heading; lowercase for a uniform look.
  const detail = (text: string): string => text.replace(/^[^:]*:\s*/, '').toLowerCase();

  // Core is not a choice: it comes with whatever is picked (see planChanges).
  for (const profile of PICKABLE) {
    const subs = profile.subProfiles.filter((s) => s.name);
    const total = profileToolCount(profile);
    const parent = rows.length;
    rows.push({
      index: parent,
      profile,
      item: {
        label: `${profile.name}(${total})`,
        hint: `${size(total)} · ${detail(profile.description)}`,
      },
    });
    for (const subProfile of subs) {
      const n = subProfileToolCount(subProfile);
      rows.push({
        index: rows.length,
        profile,
        subProfile,
        item: {
          label: `${subProfile.name}(${n})`,
          hint: `${size(n)} · ${detail(subProfile.description)}`,
          parent,
        },
      });
    }
  }
  return rows;
}

/**
 * What each chosen client already has registered, plus a merged view.
 *
 * The merged map is only used to pre-check the profile picker, so a profile
 * registered anywhere opens checked. Reconciliation uses the per-client maps —
 * merging those would remove a profile from a client that still has it just
 * because a sibling client does not.
 *
 * Values keep the full argument (`monetization:iap`): dropping the colon would
 * silently widen a config the user had narrowed.
 */
export function registeredAcross(clients: McpClient[]): {
  perClient: Map<string, Registration[]>;
  union: Map<string, string>;
  /** Per client, the entries that run another release channel (beta or stable) than this one. */
  stale: Map<string, Set<string>>;
} {
  const known = new Set(PROFILES.map((p) => p.name));
  const perClient = new Map<string, Registration[]>();
  const union = new Map<string, string>();
  const stale = new Map<string, Set<string>>();
  for (const client of clients) {
    const other = new Set<string>();
    const entries = readRegistrations(client);
    const found = new Map(entries.filter((r) => r.name !== '*').map((r) => [r.name, r.spec ?? profileOfServer(r.name)!]));
    for (const reg of entries) if (reg.pkg && !isCurrent(reg)) other.add(reg.name);
    perClient.set(client.id, entries);
    stale.set(client.id, other);
    for (const [name, spec] of found) {
      const profile = profileOfServer(name);
      if (profile && known.has(profile)) union.set(profile, spec);
    }
  }
  return { perClient, union, stale };
}

/**
 * Ask which clients to register with, pre-checking the ones on this machine.
 *
 * Clients that were not found stay listed but unchecked — someone installing
 * Cursor tomorrow can check it today. "Other" is always last and always
 * available, because no list of clients stays complete for long.
 *
 * Returns null when cancelled. An empty selection means "register nowhere",
 * which is a legitimate answer after a credentials-only run.
 */
export async function selectClients(ask: Ask): Promise<McpClient[] | null> {
  const all = [...CLIENTS, OTHER_CLIENT];
  const items: ChecklistItem[] = all.map((c) => ({
    label: c.label,
    hint: clientHint(c),
  }));
  const preselected = all.map((c, i) => (c.id !== 'other' && isPresent(c) ? i : -1)).filter((i) => i >= 0);
  const title =
    '\n🤖 Which AI apps should get these profiles?\n' +
    'The ones found on this machine are checked. None of them share a config,\n' +
    'so a profile registered with one is invisible to the others.\n' +
    'Uncheck an app that has Heimdall to remove it from that app.';

  if (process.stdin.isTTY) {
    const picked = await runChecklist(items, { title, preselected });
    return picked === null ? null : picked.map((i) => all[i]);
  }

  const found = all.filter((c) => c.id !== 'other' && isPresent(c));
  const answer = (
    await ask(
      `Clients to register — comma-separated, or Enter for the ones found (${
        found.map((c) => c.id).join(', ') || 'none'
      }): `,
      false
    )
  ).trim();
  if (!answer) return found;
  const wanted = new Set(answer.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
  return all.filter((c) => wanted.has(c.id) || wanted.has(c.label.toLowerCase()));
}

/** Rows to pre-check so the picker opens showing what is already registered. */
export function preselect(rows: Row[], registered: Map<string, string>): number[] {
  const picked: number[] = [];
  for (const row of rows) {
    const spec = registered.get(row.profile.name);
    if (spec === undefined) continue;
    if (!row.subProfile) {
      picked.push(row.index);
      continue;
    }
    const chosen = spec.split(':', 2)[1];
    if (chosen === undefined || chosen.split(',').includes(row.subProfile.name)) picked.push(row.index);
  }
  return picked;
}

/**
 * Turn checked rows into CLI arguments. A profile with every sub-profile
 * checked is written plainly — the common case then produces exactly the config
 * it does today, with no colon and no diff noise.
 */
export function selectionToSpecs(rows: Row[], picked: number[]): string[] {
  const chosen = new Set(picked);
  const specs: string[] = [];
  for (const row of rows) {
    if (row.subProfile || !chosen.has(row.index)) continue;
    const subs = rows.filter((r) => r.profile === row.profile && r.subProfile);
    if (!subs.length) {
      specs.push(row.profile.name);
      continue;
    }
    const on = subs.filter((r) => chosen.has(r.index)).map((r) => r.subProfile!.name);
    if (!on.length) continue; // a profile with nothing under it registers nothing
    specs.push(on.length === subs.length ? row.profile.name : `${row.profile.name}:${on.join(',')}`);
  }
  return specs;
}

/**
 * Let the user pick what to register. Already-registered profiles come
 * pre-checked so unchecking one removes it. A TTY gets the space-to-toggle
 * checklist; a non-interactive run falls back to a typed answer so the wizard
 * still works when piped. Returns null when the picker was cancelled (Esc/^C);
 * an empty array is a deliberate "none" and is honoured (removes everything).
 */
async function selectProfiles(
  ask: (q: string, required?: boolean) => Promise<string>,
  rows: Row[],
  preselected: number[]
): Promise<string[] | null> {
  const title =
    '\n🧩 Which profiles do you need?\n' +
    'Already-registered ones are checked — uncheck to remove, check to add.\n' +
    'Checking a profile opens its sub-profiles, all on; uncheck the ones you\n' +
    "don't need. Every tool loads into every session, so leaner is faster.\n" +
    '[Admin key] works only with an Admin key · [vendor no.] needs your vendor number.';

  // The tags go on copies: the rows' own labels carry the tool count others parse.
  const tag = (r: Row): string =>
    (rolesFor(r).length === 1 ? ' [Admin key]' : '') +
    (r.profile.name === 'analytics' && !r.subProfile ? ' [vendor no.]' : '');
  if (process.stdin.isTTY) {
    const items = rows.map((r) => ({ ...r.item, label: r.item.label + tag(r) }));
    const picked = await runChecklist(items, { title, preselected });
    if (picked === null) return null; // cancelled — leave registration untouched
    return selectionToSpecs(rows, picked);
  }

  const answer = (
    await ask('Profiles to register — comma-separated names, or "all" (default): ', false)
  ).trim();
  if (!answer || answer.toLowerCase() === 'all') return PICKABLE.map((p) => p.name);
  const wanted = answer.split(',').map((s) => s.trim().replace(/^asc-/i, '').toLowerCase()).filter(Boolean);
  return wanted.filter((spec) => {
    try {
      resolveSelection(spec);
      return true;
    } catch (err) {
      console.log(`  Skipping "${spec}": ${(err as Error).message.split('\n')[0]}`);
      return false;
    }
  });
}

const KEYCHAIN_SERVICE = 'asc-mcp';

/** Where the Key ID, Issuer ID and .p8 come from. */
/** setup's offer, asked once Heimdall is in place; unticked by default. */
export const MOGUT_OFFER =
  "Also set up Mogut, Eray's App Store growth tool? It adds keyword research, competitor reports, " +
  'review trends and prices by purchasing power, and uses this key, so no new key is needed.';

/** Run Mogut's own setup; on failure, say the command to run by hand. */
export function runMogutSetup(extra: string[] = []): void {
  try {
    execFileSync('npx', ['-y', 'mogut', 'setup', ...extra], { stdio: 'inherit', shell: process.platform === 'win32' });
  } catch {
    console.log(`\nMogut setup did not finish. Run it any time with: ${MOGUT_SETUP}`);
  }
}

/** Mogut only reads, so its key may have been made with a narrow role. */
export const MOGUT_ROLE_HINT =
  "Mogut only reads, so this key may have a limited role. If Heimdall can't make a change with it, set Heimdall to read-only or create a new key.";

/** Link Mogut to the config just written and say how it went. */
export function mogutLinkLine(heimdallConfig: string): string {
  return linkMogut(heimdallConfig)
    ? `✓ Mogut now uses this key too: ${mogutConfigPath()} points to Heimdall's config. Mogut's own copy stays unused; "mogut unlink" goes back to it.`
    : `⚠️  Couldn't update Mogut's config at ${mogutConfigPath()}. Run "mogut link-heimdall" so both use this key.`;
}

export const KEYS_URL = 'https://appstoreconnect.apple.com/access/integrations/api';

/** A message to copy, never sent by setup. The role comes from the selected work. */
export function adminRequestMessage(role: string): string {
  return `Hello, I would like to use Heimdall with our App Store Connect account.\n` +
    `Please create a team API key with the ${role} role for the work I selected:\n${KEYS_URL}\n` +
    `Only the Account Holder or an Admin can create a team API key. If API access has not been enabled, ` +
    `the Account Holder needs to enable it first.\n` +
    `Please share the Key ID and Issuer ID with me, and arrange a secure handover of the .p8 file. ` +
    `I will run Heimdall setup in my own terminal. Please keep the private key out of AI chats.`;
}

export async function offerAdminHelp(ask: Ask, role: string): Promise<boolean> {
  const answer = await ask('\nPress Enter to continue with a key, or type h for "I don’t have an API key / I am not an Admin": ', false);
  if (!/^h$/i.test(answer.trim())) return false;
  console.log(`\nSend this message to your App Store Connect Account Holder or Admin:\n\n${adminRequestMessage(role)}\n\nSetup stopped. Nothing was changed. Run setup again when the key is ready.`);
  return true;
}

/** setup's question about writes, in its order; `--no-confirm` stays a CI flag and is not offered. */
export const WRITE_MODES: ReadonlyArray<{ mode: WriteMode; label: string }> = [
  { mode: 'strong', label: 'Ask before risky changes — prices, deletions, access' },
  { mode: 'all', label: 'Ask before every change' },
  { mode: 'readOnly', label: 'Read-only — never change anything' },
];
export const WRITE_MODE_QUESTION = 'How careful should Heimdall be with changes?';

export async function askWriteMode(ask: Ask, current: WriteMode = 'strong'): Promise<WriteMode> {
  console.log(`\n🛡️  ${WRITE_MODE_QUESTION}`);
  WRITE_MODES.forEach((m, i) =>
    console.log(`  ${i + 1}. ${m.label}${m.mode === current ? ' (current)' : m.mode === 'strong' ? ' (default)' : ''}`));
  const fallback = WRITE_MODES.findIndex((m) => m.mode === current) + 1;
  for (;;) {
    const answer = (await ask(`Choose 1–3 [${fallback}]: `, false)).trim();
    if (!answer) return current;
    const picked = WRITE_MODES[Number(answer) - 1];
    if (picked) return picked.mode;
    console.log('   Type 1, 2 or 3.');
  }
}

/** Review replies are drafted by the marketing profile's customer-reviews part. */
export const draftsReviewReplies = (r: Row): boolean =>
  r.profile.name === 'marketing' && (!r.subProfile?.name || r.subProfile.name === 'customer-reviews');

export const isSupportUrl = (v: string): boolean => /^https?:\/\/\S+\.\S+$/.test(v);

/** All optional; Enter keeps what is saved, "-" clears it. */
export async function askReviewsBrand(ask: Ask, current: ReviewsBrand = {}): Promise<ReviewsBrand | undefined> {
  console.log('\n💬 Review replies can follow your brand. All optional: Enter keeps what is in [brackets], - clears it.');
  const shown = (v?: string) => (v ? ` [${v}]` : '');
  const answer = async (q: string, cur?: string) => {
    const a = (await ask(`${q}${shown(cur)}: `, false)).trim();
    return a === '-' ? undefined : a || cur;
  };
  const voice = await answer('Brand voice, e.g. "friendly, short"', current.voice);
  const banned = await answer('Phrases a reply must never use, comma-separated', current.bannedPhrases?.join(', '));
  let supportUrl = await answer('Support URL to point customers to', current.supportUrl);
  while (supportUrl && !isSupportUrl(supportUrl)) {
    console.log('   A support URL starts with https://, e.g. https://example.com/support.');
    supportUrl = await answer('Support URL to point customers to', undefined);
  }
  const bannedPhrases = banned?.split(',').map((p) => p.trim()).filter(Boolean);
  const brand: ReviewsBrand = {
    ...(voice ? { voice } : {}),
    ...(bannedPhrases?.length ? { bannedPhrases } : {}),
    ...(supportUrl ? { supportUrl } : {}),
  };
  return Object.keys(brand).length ? brand : undefined;
}

/**
 * Add what setup asked beyond the key to the saved config. A key present with
 * `undefined` clears that setting; a key absent leaves it alone. Returns the
 * path when something changed.
 */
export function updateSharedConfig(extras: Partial<SharedConfig>): string | undefined {
  const saved = readSharedConfig();
  if (!saved) return undefined;
  const next = { ...saved, ...extras };
  return JSON.stringify(next) === JSON.stringify(saved) ? undefined : writeSharedConfig(next);
}

/**
 * Put a private key where the server can read it. On macOS it goes to the
 * Keychain. Elsewhere the config points at the .p8: at the file the user named
 * in the terminal, or, when only its contents arrived (the browser setup
 * cannot see paths), at a copy only this user can read.
 */
function storeKey(
  name: string,
  label: string,
  pem: string,
  resolvedPath: string | undefined,
  log: (line: string) => void,
  fromP8 = true
): { keychain?: string; path?: string } {
  if (process.platform === 'darwin') {
    writeKeychainPassword(KEYCHAIN_SERVICE, name, pem);
    log(`\n✓ ${label} stored in the macOS Keychain (${KEYCHAIN_SERVICE}/${name}).`);
    if (fromP8) log('  The .p8 file is no longer needed at runtime — archive it somewhere safe.');
    return { keychain: `${KEYCHAIN_SERVICE}/${name}` };
  }
  if (resolvedPath) {
    log(`\n✓ Using the .p8 at ${resolvedPath} (keep the file in place).`);
    return { path: resolvedPath };
  }
  const dir = sharedConfigDir();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const copy = join(dir, `${name}.p8`);
  writeFileSync(copy, `${pem}\n`, { mode: 0o600 });
  chmodSync(copy, 0o600);
  log(`\n✓ ${label} saved to ${copy}, readable only by you.`);
  return { path: copy };
}

/** Whether a pick signs offers, the one job that needs an In-App Purchase key. */
export const signsOffers = (r: Row): boolean =>
  r.profile.name === 'monetization' && (!r.subProfile?.name || r.subProfile.name === 'transactions');

/** What is wrong with an In-App Purchase key, or undefined. Checked on this computer only. */
export function iapKeyProblem(iapKeyId: string, pem: string, api: { keyId?: string; pem?: string } = {}): string | undefined {
  if (!isValidKeyId(iapKeyId)) return 'The In-App Purchase Key ID should be 8–12 letters and digits.';
  if (iapKeyId === api.keyId || (api.pem && sameKey(pem, api.pem))) return "That is your App Store Connect API key. Signing offers takes a different key, which you create on the In-App Purchase page.";
  if (!isP256Key(pem)) return "The In-App Purchase key file doesn't look like a .p8 key.";
  return undefined;
}

/** The saved API key, to tell the two keys apart; the Key ID alone when it cannot be read. */
export function savedApiKey(): { keyId?: string; pem?: string } {
  const keyId = readSharedConfig()?.keyId;
  try {
    const { privateKey, privateKeyPath } = loadConfig([]).credentials;
    return { keyId, pem: privateKey ?? readFileSync(privateKeyPath!, 'utf8') };
  } catch {
    return { keyId };
  }
}

/** Save the In-App Purchase key next to the API key already in the shared config. */
export function saveIapKey(iapKeyId: string, pem: string, resolvedPath: string | undefined, log: (line: string) => void = console.log): void {
  const at = storeKey(`SubscriptionKey_${iapKeyId}`, 'In-App Purchase key', pem, resolvedPath, log);
  updateSharedConfig({ iapKeyId, iapPrivateKeyKeychain: at.keychain, iapPrivateKeyPath: at.path });
}

/** Issuer IDs name the account; Apple shows them in lower case, but people paste either. */
export const sameAccount = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** Store the private key and write the shared config. */
export function saveCredentials(
  fields: Omit<SharedConfig, 'privateKeyKeychain' | 'privateKeyPath'>,
  pem: string,
  resolvedPath: string | undefined,
  log: (line: string) => void = console.log,
  // False when the key came from Mogut: the user handed over no .p8 to archive.
  fromP8 = true
): string {
  // A new key of the same account keeps the In-App Purchase key; another account's would sign for the wrong one.
  const saved = readSharedConfig();
  const iap = saved && sameAccount(saved.issuerId, fields.issuerId)
    ? { iapKeyId: saved.iapKeyId, iapPrivateKeyKeychain: saved.iapPrivateKeyKeychain, iapPrivateKeyPath: saved.iapPrivateKeyPath }
    : {};
  const at = storeKey(`AuthKey_${fields.keyId}`, 'Private key', pem, resolvedPath, log, fromP8);
  const shared: SharedConfig = { ...iap, ...fields, privateKeyKeychain: at.keychain, privateKeyPath: at.path };
  if (saved?.iapKeyId && !shared.iapKeyId) {
    log(`✓ In-App Purchase key ${saved.iapKeyId} belongs to the previous account, so Heimdall no longer uses it.`);
  }
  const configPath = writeSharedConfig(shared);
  log(`✓ Shared config written to ${configPath}.`);
  log('  Every profile reads it automatically; env vars still win when set.');
  return configPath;
}

/**
 * Normalise a path the way a human is likely to enter it: dragged from Finder
 * (macOS wraps it in quotes or backslash-escapes each space), pasted with
 * surrounding quotes, or typed with a leading `~`. Real .p8 paths routinely
 * contain a space ("App Store Connect"), so this is not optional polish.
 */
export function cleanPath(input: string): string {
  let p = input.trim();
  if ((p.startsWith('"') && p.endsWith('"')) || (p.startsWith("'") && p.endsWith("'"))) {
    p = p.slice(1, -1);
  }
  p = p.replace(/\\ /g, ' '); // shell-escaped spaces from drag-and-drop
  if (p === '~' || p.startsWith('~/')) {
    p = (process.env.HOME ?? '') + p.slice(1);
  }
  return p;
}

// Cheap format checks so an obvious paste error is caught at the prompt rather
// than surfacing as a 401 the first time a server starts. Deliberately lenient:
// they reject clearly-wrong shapes (a whole file pasted, an email, a truncated
// UUID), not borderline-valid ones — Apple stays the source of truth on whether
// the credential actually works.
export function isValidKeyId(v: string): boolean {
  return /^[A-Za-z0-9]{8,12}$/.test(v.trim());
}
export function isValidIssuerId(v: string): boolean {
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(v.trim());
}

/**
 * Ask for the .p8 until it points at a readable PRIVATE KEY file. A missing or
 * unreadable path, or a file with no PEM header, re-prompts with a hint rather
 * than aborting the wizard.
 */
async function readP8(ask: Ask): Promise<{ resolvedPath: string; pem: string }>;
async function readP8(ask: Ask, optional: true): Promise<{ resolvedPath: string; pem: string } | undefined>;
async function readP8(ask: Ask, optional = false): Promise<{ resolvedPath: string; pem: string } | undefined> {
  for (;;) {
    const p8Path = cleanPath(
      await ask(`Path to the .p8 file (${optional ? 'Enter to skip; ' : ''}tip: drag the file into this window): `, !optional)
    );
    if (optional && !p8Path) return undefined;
    try {
      const resolvedPath = realpathSync(p8Path);
      const pem = readFileSync(resolvedPath, 'utf8').trim();
      if (!pem.includes('PRIVATE KEY')) {
        console.log(`  ${resolvedPath} doesn't look like a .p8 private key (no PEM header). Try another file.`);
        continue;
      }
      return { resolvedPath, pem };
    } catch {
      console.log(`  Couldn't read a .p8 at "${p8Path}". Drag the file from Finder into this window and try again.`);
    }
  }
}

/**
 * Verify a credential set against Apple with one lightweight request.
 * - 'ok'          : Apple accepted it.
 * - 'invalid'     : Apple rejected it (401/403), or the key can't sign a token
 *                   — the Key ID / Issuer ID / .p8 don't match; re-prompt.
 * - 'unreachable' : no network or an Apple-side error — can't tell, so save the
 *                   config with a warning instead of blocking an offline setup.
 */
/**
 * Map a failed verification to a verdict. 401/403 means Apple actively rejected
 * the credentials → 'invalid'. Any other API status (network status 0, a 5xx
 * hiccup) means we couldn't get a verdict → 'unreachable', so we don't force a
 * re-entry over a transient problem. A non-API error is a token-signing failure,
 * i.e. the .p8 doesn't match → 'invalid'.
 */
export function classifyVerifyError(err: unknown): 'invalid' | 'unreachable' {
  if (err instanceof AscApiError) {
    return err.status === 401 || err.status === 403 ? 'invalid' : 'unreachable';
  }
  return 'invalid';
}

export async function verifyCredentials(
  keyId: string,
  issuerId: string,
  pem: string
): Promise<'ok' | 'invalid' | 'unreachable'> {
  try {
    const tokens = new TokenProvider({ keyId, issuerId, privateKey: pem });
    // Honour ASC_BASE_URL like every other call does. Without it this was the
    // one request in the codebase pinned to Apple no matter what, so the
    // verification step could not be exercised against a fixture server — not
    // by a test, and not by the README demo recording.
    await new AscHttpClient(tokens, { baseUrl: process.env.ASC_BASE_URL || undefined }).get(
      '/v1/apps',
      { limit: 1 }
    );
    return 'ok';
  } catch (err) {
    return classifyVerifyError(err);
  }
}

export async function runSetup(): Promise<void> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (q: string, required = true): Promise<string> => {
    for (;;) {
      const a = (await rl.question(q)).trim();
      if (a || !required) return a;
      console.log('  This field is required.');
    }
  };
  // Like ask(), but also re-prompts when the answer is present yet malformed,
  // so a mistyped Key ID / Issuer ID is caught here instead of at first run.
  const askValid = async (q: string, ok: (v: string) => boolean, hint: string): Promise<string> => {
    for (;;) {
      const a = await ask(q);
      if (ok(a)) return a;
      console.log(`  ${hint}`);
    }
  };

  let setUpMogut = false;
  try {
    // Needs first, then the key: what was picked decides which role the key
    // should have, and that is worth knowing before creating one.
    console.log('\n🧩 First, what do you need? You can change this any time, so pick the narrowest set you can.');
    const rows = buildRows();
    const found = CLIENTS.filter((c) => isPresent(c));
    const chosen = await selectProfiles(ask, rows, preselect(rows, registeredAcross(found).union));
    if (chosen === null) {
      console.log('\nCancelled — nothing was changed.');
      return;
    }
    const picked = leafRows(rows, chosen);
    const tools = picked.reduce((n, r) => n + rowTools(r), 0);
    console.log(`\n📦 Picked: ${tools} tools · about ${Math.max(1, Math.round((tools * TOKENS_PER_TOOL) / 1000))}k tokens for the AI to read.`);
    const { role, why } = neededRole(picked);
    console.log(`🔑 You need a key with the ${role} role. ${why}`);
    if (await offerAdminHelp(ask, role)) return;

    // A saved key is offered first, with whether it fits.
    const existing = readSharedConfig();
    let reuse = false;
    if (existing) {
      let admin: boolean | null = null;
      try {
        admin = await keyIsAdmin(loadConfig([]).credentials);
      } catch {
        // The saved key could not be read back (Keychain entry gone): offer it anyway.
      }
      const tag = admin === true ? ' (Admin)' : admin === false ? ' (not Admin)' : '';
      console.log(`\nFound a saved key: ${existing.keyId}${tag}.`);
      const fit = keyFit(admin, role);
      if (fit) console.log(fit);
      reuse = !/^n/i.test(await ask('Use it? [Y/n]: ', false));
    }

    let credentials: { keyId: string; issuerId: string; pem: string; resolvedPath?: string } | undefined;
    // No key of Heimdall's own yet, but Mogut has one: offer it before asking for the .p8 again.
    const mogut = existing ? undefined : findMogutKey();
    if (mogut) {
      console.log(`\nFound the key Mogut uses: ${mogut.keyId}.`);
      console.log('⏳ Checking it with Apple…');
      const verdict = await verifyCredentials(mogut.keyId, mogut.issuerId, mogut.pem);
      if (verdict === 'invalid') {
        console.log("✗ Apple rejected Mogut's key, so it can't be used here.");
      } else {
        if (verdict === 'unreachable') console.log("⚠️  Couldn't reach Apple to check it (offline?).");
        const fit = keyFit(await keyIsAdmin({ keyId: mogut.keyId, issuerId: mogut.issuerId, privateKey: mogut.pem }), role);
        if (fit) console.log(fit);
        console.log(MOGUT_ROLE_HINT);
        if (!/^n/i.test(await ask('Use it? [Y/n]: ', false))) {
          credentials = { keyId: mogut.keyId, issuerId: mogut.issuerId, pem: mogut.pem, resolvedPath: mogut.path };
        }
      }
    }
    if (!reuse && !credentials) {
      console.log(`\nCreate a key with the ${role} role at:\n  ${KEYS_URL}`);
      console.log("Only the Account Holder or an Admin can create keys; if that isn't you, ask one of them for it.");
      const open = (await ask('Open that page in your browser now? [y/N]: ', false)).trim();
      if (/^y/i.test(open)) {
        const opener =
          process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
        try {
          execFileSync(opener, [KEYS_URL], { stdio: 'ignore' });
        } catch {
          console.log(`  Could not open a browser — visit ${KEYS_URL} manually.`);
        }
      }

      // Gather Key ID + Issuer ID + .p8, then verify against Apple. On
      // rejection, re-enter all three (they must belong to the same key);
      // offline, save with a warning rather than blocking the setup.
      for (;;) {
        const keyId = await askValid(
          '\nKey ID: ',
          isValidKeyId,
          'A Key ID is 8–12 letters and digits, e.g. "ABC123XYZ9". Check it and try again.'
        );
        const issuerId = await askValid(
          'Issuer ID: ',
          isValidIssuerId,
          'An Issuer ID is a UUID, e.g. "57246e4f-1a2b-4c3d-9e8f-0123456789ab". Check it and try again.'
        );
        const { resolvedPath, pem } = await readP8(ask);

        console.log('\n⏳ Verifying with Apple…');
        const verdict = await verifyCredentials(keyId, issuerId, pem);
        if (verdict === 'invalid') {
          console.log(
            '✗ Apple rejected these credentials. Make sure the Key ID, Issuer ID and .p8 ' +
              'all belong to the same key, then re-enter them.\n'
          );
          continue;
        }
        if (verdict === 'ok') {
          console.log('✅ Credentials verified.');
          const fit = keyFit(await keyIsAdmin({ keyId, issuerId, privateKey: pem }), role);
          if (fit) console.log(fit);
        } else {
          console.log(
            '⚠️  Could not reach Apple to verify (offline?). Saving anyway — run a status check once you are online.'
          );
        }
        credentials = { keyId, issuerId, pem, resolvedPath };
        break;
      }
    }

    // Only asked when a pick uses it, and not again when the saved key has one.
    let vendorNumber: string | undefined;
    if (picked.some((r) => r.profile.name === 'analytics') && !(reuse && existing?.vendorNumber)) {
      vendorNumber =
        (await ask(
          '\nVendor number (Payments and Financial Reports, top left under your company name; Enter to skip): ',
          false
        )) || undefined;
    }

    const writeMode = await askWriteMode(ask, existing?.writeMode);
    // Asked only when a pick drafts review replies; otherwise what is saved stays.
    const brand = picked.some(draftsReviewReplies)
      ? { reviewsBrand: await askReviewsBrand(ask, existing?.reviewsBrand) }
      : credentials && existing?.reviewsBrand ? { reviewsBrand: existing.reviewsBrand } : {};

    if (credentials) {
      const fromMogut = mogut !== undefined && credentials.keyId === mogut.keyId;
      const saved = saveCredentials(
        { keyId: credentials.keyId, issuerId: credentials.issuerId, vendorNumber, writeMode, ...brand },
        credentials.pem,
        credentials.resolvedPath,
        console.log,
        !fromMogut
      );
      if (fromMogut) console.log(mogutLinkLine(saved));
    } else {
      const updated = updateSharedConfig({ ...(vendorNumber ? { vendorNumber } : {}), writeMode, ...brand });
      if (updated) console.log(`\n✓ Shared config updated at ${updated}.`);
    }

    if (picked.some(signsOffers)) {
      const savedId = readSharedConfig()?.iapKeyId;
      for (;;) {
        const iapKeyId = await ask(
          `\nIn-App Purchase Key ID, only for signing offers (Enter to ${savedId ? `keep ${savedId}` : 'skip'}).\n` +
            'It is a separate key: App Store Connect → Users and Access → Integrations → In-App Purchase: ',
          false
        );
        if (!iapKeyId) break;
        const key = await readP8(ask, true);
        if (!key) break;
        const problem = iapKeyProblem(iapKeyId, key.pem, credentials ?? savedApiKey());
        if (!problem) {
          saveIapKey(iapKeyId, key.pem, key.resolvedPath);
          break;
        }
        console.log(`  ${problem}`);
      }
    }

    const clients = await selectClients(ask);
    if (clients === null) {
      console.log('\nApp selection cancelled — registration left unchanged.');
      return;
    }
    // Claude Desktop writes its own settings back while it runs; a change made
    // while it is open never reaches it. Asked once Claude is among the apps picked.
    const desktop = clients.some((c) => c.id === 'claude') ? claudeDesktop() : 'closed';
    // Left out of this run when it cannot be written: reported as a failure
    // otherwise, beside a Claude Code that took every change.
    let skipDesktop = desktop === 'inside';
    if (desktop === 'inside') {
      console.log(
        `\n⚠️  This setup is running inside Claude Desktop. Desktop writes its own settings back while it is open,\n` +
          `   so Claude Desktop itself can't be updated from here. Your other AI apps can.\n` +
          `   To include Claude Desktop: quit it, open Terminal and run  npx -y ${PACKAGE} setup`
      );
      if (/^n/i.test(await ask('Continue for your other AI apps? [Y/n]: ', false))) {
        console.log('\nRegistration left unchanged.');
        return;
      }
    } else if (desktop === 'open') {
      console.log(
        `\n⚠️  Claude Desktop is open. It writes its own settings back while it runs, so the change wouldn't reach it.\n` +
          `   Quit Claude Desktop (⌘Q) before you go on.`
      );
      for (;;) {
        const answer = await ask('Press Enter once it is closed (or type s to skip Claude Desktop): ', false);
        if (!isRunning('Claude')) break;
        if (/^s/i.test(answer)) { skipDesktop = true; break; }
        console.log('   Claude Desktop is still open.');
      }
    }

    const writable = (c: McpClient): McpClient => {
      const kept = skipDesktop ? c.targets.filter((t) => !(t.kind === 'json' && t.heldBy)) : c.targets;
      return kept.length && kept.length < c.targets.length ? { ...c, targets: kept } : c;
    };
    const reachable = clients.map(writable);
    await reconcileRegistration(reachable, chosen, registeredAcross(reachable), ask, CLIENTS.map(writable));
    console.log(`\n${formatExamplePrompts(clients.some((c) => c.id === 'other')
      ? [...registeredProfileSpecs(reachable), ...chosen]
      : registeredProfileSpecs(reachable))}`);
    if (!mogutInstalled()) setUpMogut = /^y/i.test(await ask(`\n${MOGUT_OFFER} [y/N]: `, false));
  } finally {
    rl.close();
    // The picker leaves stdin flowing so later prompts work; release it now so
    // the process can exit instead of hanging on an open TTY handle.
    if (process.stdin.isTTY) process.stdin.pause();
  }  // After the prompts are closed: Mogut's setup asks its own questions on the same terminal.
  if (setUpMogut) runMogutSetup(['--terminal']);
}

/** One client's share of a registration run. */
export interface ClientPlan {
  client: McpClient;
  /** Everything to write, the channel moves included. */
  toAdd: string[];
  toRemove: string[];
  /** The part of toAdd that only changes channel (beta/stable); shown apart, since nothing new arrives. */
  toSwitch: string[];
  /** Existing entries that setup reports but never changes. */
  userManaged: string[];
  /** Existing entries whose arguments will be rewritten, with flags only. */
  rewrites: string[];
  migrations: Map<string, string>;
  /** How ASC-Core is added, e.g. `ASC-Core (--read-only)`; empty when it is not. */
  coreAdded: string[];
  /** Targets ASC-Core is held back from, each with the reason. */
  coreWithheld: string[];
  /** Targets that lose ASC-Core because no profile is left in them. */
  coreRemoved: string[];
  /** ASC-Core was asked for by name, so it stays even with no profile beside it. */
  explicitCore: boolean;
  /** Dead entries to delete, name -> name with spec, flags and env keys. */
  deadDeleted: Map<string, string>;
  /** Dead entries setup may not delete, only report. */
  deadReported: string[];
  /** The same plan, file by file and entry by entry — what is shown. */
  files: PlanFile[];
}

/** One entry in one file: added (+), removed (-), or kept with sub-profiles changing (o). */
export interface PlanRow {
  mark: '+' | '-' | 'o';
  name: string;
  /** An entry that stays but whose sub-profiles change: the ones added and removed. */
  subs?: { added: string[]; removed: string[] };
  /** Short words after the name: a new entry's sub-profiles, flags, a move. */
  note?: string;
}

/** One config file's rows. Two files of one app with the same rows are one block. */
export interface PlanFile {
  label: string;
  where: string[];
  note?: string;
  rows: PlanRow[];
}

/** An entry with its flags (values hidden) — what a plan line shows. */
const shownEntry = (reg: Registration): string => {
  const flags = (reg.entry?.args as string[] | undefined)?.filter((arg) => arg.startsWith('-') && !isNpxOption(arg))
    .map((arg) => arg.replace(/=.*/, '=<hidden>')) ?? [];
  return `${reg.name}${flags.length ? ` (${flags.join(' ')})` : ''}`;
};

const isCore = (spec: string): boolean => spec.split(':', 1)[0] === CORE_SPEC;

/** Why a dead entry is reported rather than deleted. */
const deadReason = (reg: Registration, block: ReturnType<typeof registrationBlock>): string =>
  !reg.pkg ? 'not ours' : !block.canRemove(reg.name) || block.managed.includes(reg) ? 'user-managed' : 'left in place';

/** The entries one target holds, and the block that guards them. */
const inTarget = (entries: Registration[], where: string) => {
  const here = entries.filter((r) => r.target.where === where);
  return { here, block: registrationBlock(here) };
};

/**
 * ASC-Core across a client's targets, each decided by coreActionFor on that
 * target's own entries and the changes this run makes to it — the very call
 * the write makes again, so the plan shows what the write will do.
 */
function planCore(
  client: McpClient,
  entries: Registration[],
  profileAdds: string[],
  profileRemoves: string[],
  explicit: boolean,
  {
    asked = profileAdds,
    migrations = new Map<string, string>(),
    dead = new Set<string>(),
  }: { asked?: string[]; migrations?: Map<string, string>; dead?: Set<string> } = {}
): { add: boolean; remove: boolean; added: string[]; withheld: string[]; removed: string[] } {
  // "Other" has no target to read: the paste-in block carries core plainly.
  if (!client.targets.length) {
    const add = explicit || profileAdds.some((s) => !isCore(s));
    return { add, remove: false, added: add ? [CORE_SERVER] : [], withheld: [], removed: [] };
  }
  const targets = writableTargets(client);
  const where = (w: string): string => (targets.length > 1 ? ` in ${w}` : '');
  const out = { add: false, remove: false, added: [] as string[], withheld: [] as string[], removed: [] as string[] };
  for (const t of targets) {
    const { here } = inTarget(entries, t.where);
    // What this target itself gets and loses — the write computes the same.
    const adds = here.some((r) => r.name === '*') ? asked : targetAdds(here, profileAdds, migrations);
    const action = coreActionFor(here, adds, targetRemoves(here, profileRemoves, dead), explicit, migrations);
    if (action.kind === 'add') {
      out.add = true;
      out.added.push(`${CORE_SERVER}${action.readOnly ? ' (--read-only)' : ''}${where(t.where)}`);
    } else if (action.kind === 'withheld') {
      out.withheld.push(`${t.where}: ${action.reason}`);
    } else if (action.kind === 'remove') {
      out.remove = true;
      out.removed.push(t.where);
    }
  }
  // One label when every target agrees; per target only when they differ.
  const bare = new Set(out.added.map((a) => a.replace(/ in .*$/, '')));
  if (bare.size === 1 && out.added.length === targets.length) out.added = [...bare];
  return out;
}

const subsOf = (spec: string): string[] => {
  try {
    return resolveSelection(spec).subProfiles.map((s) => s.name).filter(Boolean);
  } catch {
    return [];
  }
};
const flagsOf = (reg: Registration): string[] => (reg.entry?.args as string[] | undefined)
  ?.filter((arg) => arg.startsWith('-') && !isNpxOption(arg)).map((arg) => arg.replace(/=.*/, '=<hidden>')) ?? [];
const words = (parts: string[]): string | undefined => parts.filter(Boolean).join(', ') || undefined;

/** A new entry: its sub-profiles when only some are picked, then its flags. */
const newRow = (spec: string, flags: string[] = []): PlanRow => {
  const sel = (() => { try { return resolveSelection(spec); } catch { return undefined; } })();
  return { mark: '+', name: serverName(spec),
    note: words([sel?.partial ? subsOf(spec).join(', ') : '', ...flags]) };
};

/**
 * Each file of a client, entry by entry, from the same per-target calls the
 * write makes (targetAdds, targetRemoves, coreActionFor), so what is shown is
 * what is written.
 */
function planFiles(
  client: McpClient,
  entries: Registration[],
  profileAdds: string[],
  profileRemoves: string[],
  explicit: boolean,
  { asked, migrations, dead }: { asked: string[]; migrations: Map<string, string>; dead: Set<string> }
): PlanFile[] {
  // A profile asked for that no file of this app takes, because each holds it
  // set up by hand, is said once: the user asked for something that will not happen.
  const nowhere = asked.filter((spec) => !writableTargets(client).some((t) => {
    const { here } = inTarget(entries, t.where);
    return targetAdds(here, [spec], migrations).length || holdsAsAsked(here, spec, migrations);
  }));
  const files = writableTargets(client).map((t): PlanFile => {
    const { here } = inTarget(entries, t.where);
    const unreadable = here.some((r) => r.name === '*');
    const adds = unreadable ? asked : targetAdds(here, profileAdds, migrations);
    const removes = targetRemoves(here, profileRemoves, dead);
    const core = coreActionFor(here, adds, removes, explicit, migrations);
    // Only what changes: an entry left as it is, or only moved to this
    // release's package, is not shown.
    const added: PlanRow[] = [], changed: PlanRow[] = [], removed: PlanRow[] = [];
    const done = new Set<string>(['*']);
    for (const spec of adds) {
      const name = serverName(spec);
      const old = here.find((r) => r.name === name && r.spec && !isUserManaged(r)) ??
        here.find((r) => r.name === migrations.get(name));
      if (!old?.spec) {
        added.push(newRow(spec));
        continue;
      }
      done.add(old.name).add(name);
      const was = subsOf(old.spec), now = subsOf(spec);
      const subs = { added: now.filter((s) => !was.includes(s)), removed: was.filter((s) => !now.includes(s)) };
      if (subs.added.length || subs.removed.length || old.name !== name) {
        changed.push({ mark: 'o', name, ...(subs.added.length || subs.removed.length ? { subs } : {}),
          note: old.name !== name ? `renamed from ${old.name}` : undefined });
      }
    }
    if (core.kind === 'add') {
      const old = here.find((r) => r.name === CORE_SERVER);
      const flag = core.readOnly ? '--read-only' : '';
      if (old) {
        if (flag && !flagsOf(old).includes(flag)) changed.push({ mark: 'o', name: CORE_SERVER, note: 'becomes --read-only' });
      } else {
        added.push({ mark: '+', name: CORE_SERVER, note: words([flag]) });
      }
    }
    for (const name of removes.filter((n) => !done.has(n))) {
      done.add(name);
      const reg = here.find((r) => r.name === name)!;
      removed.push({ mark: '-', name, note: isDead(reg) ? `its profile ${reg.spec} no longer exists` : undefined });
    }
    if (core.kind === 'remove') {
      done.add(CORE_SERVER);
      removed.push({ mark: '-', name: CORE_SERVER, note: 'no profile left' });
    }
    const byHand = nowhere.map((spec) => here.find((r) => r.name === serverName(spec) && isUserManaged(r)))
      .filter((r): r is Registration => r !== undefined && !done.has(r.name))
      .map((r): PlanRow => (done.add(r.name), { mark: 'o', name: r.name, note: 'set up by hand; left as it is' }));
    // A dead entry setup may not delete stays, but it serves nothing: said, not hidden.
    const deadKept = here.filter((r) => !done.has(r.name) && isDead(r))
      .map((r): PlanRow => ({ mark: 'o', name: r.name, note: `its profile ${r.spec} no longer exists; left as it is` }));
    const rows = [...added, ...changed, ...removed, ...byHand, ...deadKept];
    const notes: string[] = [];
    if (unreadable) notes.push('Could not be read (unreadable).');
    if (core.kind === 'withheld') notes.push(`${CORE_SERVER} not added: ${core.reason}.`);
    if (core.kind === 'remove' && rows.every((r) => r.mark === '-')) {
      notes.push('No profile left here, so every entry goes.');
      for (const r of rows) if (r.name === CORE_SERVER) delete r.note;
    }
    return { label: client.targets.length > 1 ? t.label ?? client.label : client.label, where: [t.where],
      ...(notes.length ? { note: notes.join(' ') } : {}), rows };
  }).filter((f) => f.rows.length || f.note);
  // Both of Claude's files changing the same way read as one app, not two.
  const same = (f: PlanFile) => JSON.stringify({ note: f.note, rows: f.rows });
  if (files.length > 1 && files.every((f) => same(f) === same(files[0]))) {
    return [{ ...files[0], label: client.label, where: files.flatMap((f) => f.where) }];
  }
  return files;
}

/**
 * What each client would gain and lose.
 *
 * A profile whose sub-profile selection changed counts as an add: same server
 * name, different argument. Comparing names alone would miss a profile that
 * stayed checked while its sub-profiles were trimmed.
 *
 * ASC-Core is not picked: it comes with any profile, and goes only when no
 * profile is left in that client. Dead entries — profile arguments this
 * release no longer serves — are deleted when deadAndDeletable allows it and
 * reported otherwise.
 */
export function planChanges(
  clients: McpClient[],
  chosen: string[],
  registeredPerClient: Map<string, Registration[]>,
  { prune, stale }: { prune: boolean; stale?: Map<string, Set<string>> }
): ClientPlan[] {
  chosen = mergeSpecs(chosen);
  const chosenNames = new Set(chosen.map(serverName));
  const explicitCore = chosen.some(isCore);
  return clients
    .map((client) => {
      const entries = registeredPerClient.get(client.id) ?? [];
      const targets = client.targets.length ? writableTargets(client) : [];
      // Every rule below is asked of the target that holds the entry, never
      // of the client: Claude's two configs can hold different things, and a
      // user-managed entry in one says nothing about the other.
      const blockOf = (r: Registration) => inTarget(entries, r.target.where).block;
      const managed = entries.filter((r) => blockOf(r).managed.includes(r));
      const dead = entries.filter(isDead);
      const deletable = dead.filter((r) => deadAndDeletable(r, blockOf(r)));
      const live = entries.filter((r) => !isDead(r));
      const ours = live.filter((r) => !managed.includes(r));
      const removable = (name: string): boolean =>
        ours.some((r) => r.name === name && blockOf(r).canRemove(name));
      const registered = new Map(ours.map((r) => [r.name, r.spec!]));
      // A name older versions wrote (`ASC-Analytics` before 2.5.0) is the same
      // server under another key; left beside the new one, Claude lists it
      // twice. It moves to the new name — unless setup is pruning it anyway.
      const legacy = [...registered].filter(([n, spec]) => profileOfServer(n) === spec.split(':', 1)[0] && n !== serverName(spec));
      const migrate = legacy
        .map(([, spec]) => spec)
        .filter((spec) => !prune || chosenNames.has(serverName(spec)));
      // `register` adds: sub-profiles named for a profile this client already
      // has narrowed join the ones it holds instead of replacing them.
      const widen = (spec: string): string => {
        const held = prune ? undefined : ours.find((r) => r.name === serverName(spec) && !isCore(r.spec!));
        return held ? mergeSpecs([held.spec!, spec])[0] : spec;
      };
      const wanted = [...new Set([...chosen.map(widen), ...migrate])];
      const migrations = new Map(legacy.map(([name, spec]) => [serverName(spec), name]));
      // A profile the user wants goes into every target that may take it and
      // does not already hold it as asked — decided per target, by the same
      // targetAdds the write uses. Claude Code holding it says nothing about
      // Claude Desktop. "Not as asked" includes the other release channel:
      // that is how a beta tester's servers follow them back to stable.
      const needsWrite = (spec: string): boolean => targets.some((t) =>
        targetAdds(inTarget(entries, t.where).here, [spec], migrations).length > 0);
      const profilesToAdd = wanted.filter((spec) => !isCore(spec) && (!targets.length ? true : needsWrite(spec)));
      // `register` never prunes: an agent adding one profile must not silently
      // drop the six the user set up last week.
      const profileRemoves = [...new Set([
        ...legacy.map(([n]) => n).filter(removable),
        ...deletable.map((r) => r.name),
        ...(prune ? [...registered.keys()].filter((n) => removable(n) && !chosenNames.has(n) &&
          profileOfServer(n) !== CORE_SPEC && profileOfServer(n) && !legacy.some(([l]) => l === n)) : []),
      ])];
      // What the write will give each target — and, for a target that could
      // not be read, what was asked of it, so its core is reported as withheld.
      const core = planCore(client, entries, profilesToAdd, profileRemoves, explicitCore, {
        asked: wanted.filter((s) => !isCore(s)),
        migrations,
        dead: new Set(deletable.map((r) => r.name)),
      });
      const toAdd = [...profilesToAdd, ...(core.add ? [CORE_SPEC] : [])];
      const multi = targets.length > 1;
      const at = (r: Registration): string => (multi ? ` in ${r.target.where}` : '');
      const joined = (rs: Registration[], show: (r: Registration) => string): Map<string, string> => {
        const out = new Map<string, string[]>();
        for (const r of rs) out.set(r.name, [...(out.get(r.name) ?? []), show(r)]);
        return new Map([...out].map(([n, all]) => [n, [...new Set(all)].join(' and ')]));
      };
      // The targets a spec is actually written to, with what each holds now —
      // what the confirmation describes, so it never names an entry in a
      // target the write leaves alone.
      const writtenTo = (spec: string) => targets.length
        ? targets.map((t) => inTarget(entries, t.where).here)
          .filter((here) => targetAdds(here, [spec], migrations).length > 0)
        : [];
      // Only a channel move when every target written already holds this very
      // spec: a target that lacks it gains a profile, which is shown.
      const toSwitch = profilesToAdd.filter((spec) => {
        const heres = writtenTo(spec);
        return heres.length > 0 && heres.every((here) =>
          here.some((r) => r.name === serverName(spec) && r.spec === spec && !managed.includes(r)));
      });
      return {
        client,
        toAdd,
        toSwitch,
        userManaged: [...new Set(managed.filter((r) => !isDead(r))
          .map((r) => r.name === '*' ? `${r.target.where} (unreadable)` : `${shownEntry(r)}${at(r)}`))],
        rewrites: [...new Set(profilesToAdd.flatMap((spec) => writtenTo(spec).flatMap((here) => here.filter((r) =>
          ours.includes(r) && (r.name === serverName(spec) || r.name === migrations.get(serverName(spec)))))
          .map(shownEntry)))],
        migrations,
        coreAdded: core.added,
        coreWithheld: core.withheld,
        coreRemoved: core.removed,
        explicitCore,
        deadDeleted: joined(deletable, (r) => `${describeEntry(r)}${at(r)}`),
        deadReported: dead.filter((r) => !deletable.includes(r))
          .map((r) => `${describeEntry(r)}${at(r)}: ${deadReason(r, blockOf(r))}`),
        toRemove: [...profileRemoves, ...(core.remove ? [CORE_SERVER] : [])],
        files: targets.length
          ? planFiles(client, entries, profilesToAdd, profileRemoves, explicitCore, {
            asked: wanted.filter((s) => !isCore(s)), migrations, dead: new Set(deletable.map((r) => r.name)) })
          : [{ label: client.label, where: [], rows: toAdd.map((spec) => newRow(spec)) }],
      };
    })
    .filter((p) => p.toAdd.length || p.toRemove.length || p.userManaged.length ||
      p.coreWithheld.length || p.deadReported.length);
}

/**
 * The apps the user unticked that still run Heimdall.
 *
 * Unticking an app says "not here", and people expected it to take Heimdall
 * out; it used to leave the app as it was without a word. It is removed now,
 * and the plan lists it before anything is written, which is what keeps it
 * from being an accident.
 */
export function plansForUnticked(chosen: McpClient[], candidates: McpClient[] = CLIENTS): ClientPlan[] {
  const ids = new Set(chosen.map((c) => c.id));
  return candidates
    .filter((c) => c.targets.length && !ids.has(c.id))
    .map((client) => {
      const entries = readRegistrations(client);
      const blockOf = (r: Registration) => inTarget(entries, r.target.where).block;
      const managed = entries.filter((r) => blockOf(r).managed.includes(r));
      const dead = entries.filter(isDead);
      const deletable = dead.filter((r) => deadAndDeletable(r, blockOf(r)));
      // Names, not entries: Claude holds the same name in two configs, and
      // each target removes its own copy (applyToClient), once.
      const profileRemoves = [...new Set(entries
        .filter((r) => !managed.includes(r) && blockOf(r).canRemove(r.name) && profileOfServer(r.name) !== CORE_SPEC)
        .map((r) => r.name))];
      // Core goes wherever no profile is left — not where a user-managed one
      // stays: each target's own removals decide (targetRemoves), never the
      // name list, which also names user-managed entries other targets hold.
      const core = planCore(client, entries, [], profileRemoves, false, { dead: new Set(deletable.map((r) => r.name)) });
      const multi = client.targets.length > 1;
      const at = (r: Registration): string => (multi ? ` in ${r.target.where}` : '');
      return { client, toAdd: [], toSwitch: [],
        toRemove: [...profileRemoves, ...(core.remove ? [CORE_SERVER] : [])],
        userManaged: [...new Set(managed.filter((r) => !isDead(r))
          .map((r) => r.name === '*' ? `${r.target.where} (unreadable)` : `${shownEntry(r)}${at(r)}`))],
        rewrites: [], migrations: new Map<string, string>(),
        coreAdded: [], coreWithheld: [], coreRemoved: core.removed, explicitCore: false,
        deadDeleted: new Map(deletable.map((r) => [r.name, `${describeEntry(r)}${at(r)}`])),
        deadReported: dead.filter((r) => !deletable.includes(r))
          .map((r) => `${describeEntry(r)}${at(r)}: ${deadReason(r, blockOf(r))}`),
        files: planFiles(client, entries, [], profileRemoves, false,
          { asked: [], migrations: new Map(), dead: new Set(deletable.map((r) => r.name)) }) };
    })
    .filter((p) => p.toRemove.length || p.userManaged.length || p.deadReported.length);
}

/**
 * The plan, one line per client, includes each existing entry to rewrite.
 */
export function printPlan(plan: ClientPlan[], log: (line: string) => void = console.log): void {
  const shown = plan.filter((p) => p.files.length);
  // A move between release channels is no change to the profiles, but it is
  // a write: say so, or "stay as they are" is followed by "Apply?".
  const moving = plan.filter((p) => p.toSwitch.length).map((p) => p.client.label);
  const channel = moving.length ? `Heimdall moves to ${PACKAGE} in ${list(moving)}.` : '';
  if (!shown.length) {
    log(`\n📋 Your profiles stay as they are.${channel ? ` ${channel}` : ''}`);
    return;
  }
  log('\n📋 Planned changes  (+ added, - removed):');
  for (const p of shown) for (const line of planLines(p)) log(line);
  if (channel) log(`\n  ${channel}`);
}

/** One client's files as the terminal shows them; plain rows of one mark share a line. */
export function planLines(p: ClientPlan): string[] {
  const out: string[] = [];
  for (const f of p.files) {
    out.push('', `  ${f.label}`, ...f.where.map((w) => `    ${w}`));
    if (f.note) out.push(`    ${f.note}`);
    for (let i = 0; i < f.rows.length; i++) {
      const r = f.rows[i];
      if (r.subs || r.note) {
        // A kept entry is only a heading for the sub-profiles that change in it.
        out.push(`    ${r.mark === 'o' ? ' ' : r.mark} ${r.name}${r.note ? `  ${r.note}` : ''}`);
        if (r.subs?.added.length) out.push(`        + ${r.subs.added.join(', ')}`);
        if (r.subs?.removed.length) out.push(`        - ${r.subs.removed.join(', ')}`);
        continue;
      }
      const names = [r.name];
      while (f.rows[i + 1] && f.rows[i + 1].mark === r.mark && !f.rows[i + 1].subs && !f.rows[i + 1].note) {
        names.push(f.rows[++i].name);
      }
      out.push(`    ${r.mark} ${names.join(', ')}`);
    }
  }
  return out;
}

/**
 * What a plan removes, as shown: dead entries apart (they have their own
 * line), and ASC-Core with where it goes from — on a two-target client it may
 * leave one config and stay in the other.
 */
export function removedLabels(p: ClientPlan): string[] {
  const removed = p.toRemove.filter((n) => !p.deadDeleted.has(n) && n !== CORE_SERVER);
  if (p.toRemove.includes(CORE_SERVER)) {
    removed.push(`${CORE_SERVER} (no profile left${p.client.targets.length > 1 ? ` in ${p.coreRemoved.join(', ')}` : ''})`);
  }
  return removed;
}

/** One client's plan as the short pieces both setups print. */
export function planBits(p: ClientPlan): string[] {
  const bits: string[] = [];
  const added = p.toAdd.filter((s) => !p.toSwitch.includes(s) && s !== CORE_SPEC).map(serverName);
  if (p.toAdd.includes(CORE_SPEC)) added.push(...(p.coreAdded.length ? p.coreAdded : [CORE_SERVER]));
  if (added.length) bits.push(`+ ${added.join(', ')}`);
  const removed = removedLabels(p);
  if (removed.length) bits.push(`- ${removed.join(', ')}`);
  if (p.deadDeleted.size) bits.push(`delete dead ${[...p.deadDeleted.values()].join(', ')}`);
  if (p.rewrites.length) bits.push(`rewrite ${p.rewrites.join(', ')}`);
  if (p.coreWithheld.length) bits.push(`${CORE_SERVER} not added (${p.coreWithheld.join('; ')})`);
  if (p.deadReported.length) bits.push(`dead, left as is: ${p.deadReported.join(', ')}`);
  if (p.userManaged.length) bits.push(`user-managed, unchanged: ${p.userManaged.join(', ')}`);
  return bits;
}

/** "Restart" an app that is open, "open" one that is not; a CLI is restarted. */
function nextStep(clients: McpClient[]): string {
  const closed = (c: McpClient): boolean =>
    c.targets.some((t) => t.kind === 'json' && t.app !== undefined) &&
    !c.targets.some((t) => t.kind === 'json' && t.app !== undefined && isRunning(t.app));
  const open = clients.filter(closed).map((c) => c.label);
  const restart = clients.filter((c) => !closed(c)).map((c) => c.label);
  const verbs = [
    ...(restart.length ? [`restart ${list(restart)}`] : []),
    ...(open.length ? [`open ${list(open)}`] : []),
  ].join(' and ');
  return verbs.charAt(0).toUpperCase() + verbs.slice(1);
}

/**
 * Carry out a plan: one line per app, "✓ App" or "✗ App: why".
 *
 * A client that fails does not stop the others, so a Cursor config full of
 * comments cannot cost anyone a working Claude setup. Returns what to do next,
 * for the caller to print.
 */
export function applyPlan(plan: ClientPlan[], log: (line: string) => void = console.log, skills = true): string | undefined {
  const restart: McpClient[] = [];
  let failed = false;
  for (const { client, toAdd, toRemove, migrations, deadDeleted, explicitCore, files } of plan) {
    if (!toAdd.length && !toRemove.length) continue;
    if (!client.targets.length) {
      // "Other" — nothing to write into, so the block is the whole answer.
      log(`\n${client.label}: add this to your client config:\n`);
      log(indent(manualBlock(client, toAdd)));
      continue;
    }
    const { results } = applyToClient(client, toAdd, toRemove, migrations, { dead: deadDeleted, explicitCore });
    // Held back on purpose is a failure only where the plan promised a change
    // to that entry in that file; anywhere else the plan already said so.
    const promised = (r: ChangeResult): boolean => files.some((f) => f.where.includes(r.where ?? '') &&
      f.rows.some((row) => row.name === r.name && !/left as it is$/.test(row.note ?? '')));
    // Several entries failing for one reason (an unwritable file) say it once;
    // a lone failure keeps its entry's name. Node's file errors lose the
    // syscall and full paths, as the file is already named.
    const bad = results.filter((r) => r.withheld ? promised(r) : !r.ok);
    const problems = bad.map((r) => (r.reason && bad.filter((o) => o.reason === r.reason).length > 1 ? r.reason : r.message)
      .replace(/, \w+ '[^']*'( -> '[^']*')?/g, ''));
    // The skill follows the servers: installed once anything is registered,
    // removed when the last one goes. Only for clients that read SKILL.md.
    // Not for a project: the skill is global and would follow Heimdall into every other project.
    const skill = skills && results.some((r) => r.ok)
      ? listRegistered(client).size > 0 ? installSkill(client.id) : removeSkill(client.id)
      : undefined;
    if (skill && !skill.ok) problems.push(skill.message);
    if (problems.length) failed = true;
    log(problems.length ? `✗ ${client.label}: ${[...new Set(problems)].join('; ')}` : `✓ ${client.label}`);
    if (results.some((r) => r.ok)) restart.push(client);
  }
  if (!restart.length) return undefined;
  return `${failed ? '' : '🎉 Done. '}${nextStep(restart)}, then ask: "Check my App Store Connect connection."`;
}

/**
 * Register the chosen profiles with every chosen client, after confirming.
 *
 * The plan is shown and confirmed once, because this edits files the user did
 * not open.
 */
export async function reconcileRegistration(
  clients: McpClient[],
  chosen: string[],
  registered: ReturnType<typeof registeredAcross>,
  ask: Ask,
  candidates: McpClient[] = CLIENTS
): Promise<void> {
  const plan = [
    ...planChanges(clients, chosen, registered.perClient, { prune: true, stale: registered.stale }),
    ...plansForUnticked(clients, candidates),
  ];
  if (!plan.length) {
    console.log('\nNo changes — every chosen client already matches your selection.');
    return;
  }
  printPlan(plan);
  if (!plan.some((p) => p.toAdd.length || p.toRemove.length)) {
    console.log('No registration changes to apply.');
    return;
  }
  const answer = (await ask('\nApply these changes? [Y/n]: ', false)).trim();
  if (/^n/i.test(answer)) {
    console.log('Left registration unchanged.');
    track('setup_abandoned', { reason: 'declined' });
    return;
  }
  const next = applyPlan(plan);
  track('setup_completed', { scope: 'user', profiles_count: chosen.length, clients: clients.map((c) => c.id).sort().join(',') });
  if (next) console.log(`\n${next}\n\n${SUPPORT_LINE}`);
}

const indent = (text: string): string =>
  text
    .split('\n')
    .map((l) => `    ${l}`)
    .join('\n');

/** "Claude, Codex and Cursor" — a sentence, not an array dump. */
const list = (names: string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/**
 * Register profiles without a terminal, for an agent acting on the user's behalf.
 *
 * Same detection, same plan, same output as `setup` — only the selection comes
 * from arguments instead of a picker, and no credential is ever asked for. An
 * agent can run this; it must not run `setup`, which needs the user's `.p8`.
 *
 * Additive by design. `setup` reconciles — it removes what you unchecked —
 * because you are looking at the list while you decide. An agent is not, so
 * `register` only ever adds: asking for one profile must not drop the six
 * someone set up last week.
 */
export function runRegister(specs: string[], clientIds?: string[], writeMode?: WriteMode, scope: 'user' | 'project' = 'user'): void {
  // The same answer setup asks for, so an agent can set it without the key.
  if (writeMode) {
    const label = WRITE_MODES.find((m) => m.mode === writeMode)!.label;
    if (!readSharedConfig()) {
      console.log(`No credentials stored yet, so there is nowhere to save "${label}". Run setup yourself; it asks this too:\n  npx -y ${PACKAGE} setup`);
    } else {
      const updated = updateSharedConfig({ writeMode });
      console.log(updated
        ? `✓ Every profile: ${label}. Restart your AI apps for it to take effect.`
        : `Already set: ${label}.`);
    }
    if (!specs.length) return;
  }
  if (!specs.length) {
    throw new Error(
      'register needs at least one profile, e.g. "register monetization analytics".\n' +
        `Available: ${PROFILES.map((p) => p.name).join(', ')}`
    );
  }
  // Validate every spec before touching anything: a typo should cost nothing.
  for (const spec of specs) resolveSelection(spec);

  const root = scope === 'project' ? projectRoot() : undefined;
  const known = root ? projectClients(root) : [...CLIENTS, OTHER_CLIENT];
  let clients: McpClient[];
  if (clientIds?.length) {
    const unknown = clientIds.filter((id) => !known.some((c) => c.id === id));
    if (unknown.length) {
      throw new Error(
        `${root ? 'No project config for' : 'Unknown client'}${unknown.length > 1 ? 's' : ''}: ${unknown.join(', ')}.\n` +
          `Available${root ? ' with --scope project' : ''}: ${known.map((c) => c.id).join(', ')}`
      );
    }
    clients = known.filter((c) => clientIds.includes(c.id));
  } else {
    // A project gets the files of the clients on this machine, not all five.
    clients = root ? known.filter((c) => isPresent(CLIENTS.find((g) => g.id === c.id)!)) : CLIENTS.filter(isPresent);
    if (!clients.length) {
      throw new Error(
        'No MCP client found on this machine.\n' +
          `Name one explicitly with --clients=<id>, from: ${known.map((c) => c.id).join(', ')}`
      );
    }
  }

  const changed = root ? inCodexHome(root, clients, () => registerWith(clients, specs, true)) : registerWith(clients, specs);
  if (root && changed) {
    console.log(`\nWritten in ${root}. Commit these files so worktrees and teammates get the same servers; ` +
      'they hold no key. A teammate without one sees a single tool that says how to set it up.' +
      (clients.some((c) => c.id === 'codex') ? '\nCodex reads .codex/config.toml only in a project you have marked as trusted.' : ''));
  }
}

/**
 * Runs `fn` with a project's `.codex` folder in place when Codex is among the
 * clients: Codex refuses a CODEX_HOME that does not exist and leaves a tmp/ in
 * it, so the folder is made for the call and tidied up after.
 */
export function inCodexHome<T>(root: string, clients: McpClient[], fn: () => T): T {
  if (!clients.some((c) => c.id === 'codex')) return fn();
  const codexHome = join(root, '.codex');
  const hadCodex = existsSync(codexHome);
  const hadTmp = existsSync(join(codexHome, 'tmp'));
  mkdirSync(codexHome, { recursive: true });
  try {
    return fn();
  } finally {
    if (!hadTmp) rmSync(join(codexHome, 'tmp'), { recursive: true, force: true });
    if (!hadCodex && !readdirSync(codexHome).length) rmSync(codexHome, { recursive: true, force: true });
  }
}

/**
 * Setup's plan for one project: the chosen apps get exactly `specs`, and an app
 * left unticked loses what Heimdall had written in this project. Codex is read
 * only when chosen or when the project already has its file, since reading it
 * means running Codex.
 */
export function planProject(root: string, ids: string[], specs: string[]): ClientPlan[] {
  const all = projectClients(root);
  const chosen = all.filter((c) => ids.includes(c.id));
  const others = all.filter((c) => !ids.includes(c.id) && (c.id !== 'codex' || existsSync(join(root, '.codex', 'config.toml'))));
  return inCodexHome(root, [...chosen, ...others], () => {
    const { perClient, stale } = registeredAcross(chosen);
    return [
      ...planChanges(chosen, specs, perClient, { prune: true, stale }),
      ...plansForUnticked(chosen, [...chosen, ...others]),
    ];
  });
}

/** Plans, prints and applies; true when anything was to change. */
function registerWith(clients: McpClient[], specs: string[], project = false): boolean {
  const { perClient, stale } = registeredAcross(clients);
  const plan = planChanges(clients, specs, perClient, { prune: false, stale });
  if (!plan.length) {
    console.log('No changes — every client already has these profiles.');
    return false;
  }
  printPlan(plan);
  const next = applyPlan(plan, console.log, !project);
  if (next) console.log(`\n${next}\n\n${SUPPORT_LINE}${mogutInstalled() ? '' : `\n\n${MOGUT_LINE}`}`);

  // Registration and credentials are separate steps on purpose: this one has no
  // secret in it, which is why an agent may run it. Say so, or the user is left
  // with servers that start and cannot authenticate.
  if (plan.some((p) => p.toAdd.length || p.toRemove.length) && !readSharedConfig()) {
    console.log(
      '\nNo credentials stored yet. The servers are registered but cannot ' +
        `authenticate until you run this yourself:\n  npx -y ${PACKAGE} setup`
    );
  }
  return true;
}
