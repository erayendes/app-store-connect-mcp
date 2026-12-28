/**
 * Ad hoc distribution: a build installed straight onto registered devices.
 *
 * A provisioning profile is a fixed list. Registering a phone does not add it
 * to a profile that already exists, and Apple has no call that edits one, so
 * the profile has to be made again. Forgetting that is why a build "won't
 * install on this phone". Building, exporting and signing stay with xcodebuild.
 */
import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { open, realpath, type FileHandle } from 'node:fs/promises';
import { basename, isAbsolute } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import type { McpToolDefinition } from '../core/registry.js';
import type { AscHttpClient } from '../core/http.js';
import { AscApiError } from '../core/errors.js';
import type { DialogText } from '../core/native-confirm.js';
import { assertUploadPathAllowed, type UploadPathPolicy } from './screenshots.js';
import { listText } from './pricing.js';

const PAGE_LIMIT = 200;
const MAX_NEW_DEVICES = 100;
/** A profile this close to its end is made again even if its devices are right. */
const RENEW_DAYS = 30;
const MAX_PROFILE_BYTES = 5 * 1024 * 1024;
const MAX_DIRECTORY_BYTES = 64 * 1024 * 1024;
const DAY = 86_400_000;
const UDID = /^(?:[0-9a-f]{40}|[0-9a-f]{8}-[0-9a-f]{16})$/i;

const DEVICE_ROWS = {
  type: 'array',
  items: {
    type: 'object',
    properties: { id: { type: 'string' }, name: { type: 'string' }, udid: { type: 'string' }, deviceClass: { type: 'string' } },
    required: ['name', 'udid'],
  },
};

// Half a query's words are enough to match a macro, and macros rank first: no "create" in
// a name or description here, or every "create …" search would lead with these.
export const AD_HOC_TOOLS: McpToolDefinition[] = [
  {
    name: 'ad_hoc__register_devices',
    description:
      'Register iPhones, iPads or Apple TVs by UDID so ad hoc and development builds can be installed on them. ' +
      'Skips the ones already registered. A new device is not in any existing profile: call ' +
      'ad_hoc__make_profile afterwards. INFRASTRUCTURE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        devices: {
          type: 'array', minItems: 1, maxItems: MAX_NEW_DEVICES,
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', minLength: 1, description: 'A name to recognize the device by.' },
              udid: { type: 'string', description: 'The device UDID, as Xcode or Finder shows it.' },
            },
            required: ['name', 'udid'],
          },
        },
      },
      required: ['devices'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
  },
  {
    name: 'ad_hoc__make_profile',
    description:
      'Make the ad hoc provisioning profile for a bundle ID with every enabled device in it, or replace the ' +
      'current one when a device is missing, it is no longer valid or it ends within 30 days. Leaves a profile ' +
      'that is already right as it is. Reports the devices in it, the ones left out and when it expires. An app ' +
      'extension has its own bundle ID and needs its own profile. INFRASTRUCTURE-level write.',
    inputSchema: {
      type: 'object',
      properties: {
        bundle_id: { type: 'string', description: 'The bundle identifier, e.g. com.example.app.' },
        platform: { type: 'string', enum: ['IOS', 'TVOS'], default: 'IOS' },
        devices: {
          type: 'array', minItems: 1, items: { type: 'string' },
          description: 'Only these devices, by name, UDID or ID. Leave out for every enabled device.',
        },
        certificates: {
          type: 'array', minItems: 1, items: { type: 'string' },
          description: 'Distribution certificates to sign with, by ID or serial number. Needed only when the account has several and there is no current profile. When given, they take the place of the ones in the current profile.',
        },
        profile_name: {
          type: 'string', minLength: 1,
          description: 'Which profile to replace when the bundle ID has several, or the name for a new one.',
        },
      },
      required: ['bundle_id'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
  },
  {
    name: 'ad_hoc__check_devices',
    description:
      'Say why a build will not install on a device: list the enabled devices that an IPA or a provisioning ' +
      'profile leaves out, and whether the profile has expired. An IPA is checked with its extensions. Give file_path for an .ipa or .mobileprovision ' +
      'on this computer, or profile for one in the account. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        file_path: { type: 'string', description: 'Absolute path of an .ipa or .mobileprovision file.' },
        profile: { type: 'string', description: 'UUID, name or ID of a profile in the account.' },
      },
    },
    outputSchema: {
      type: 'object',
      properties: {
        profiles: {
          type: 'array',
          description: 'The app’s own profile first, then one for each extension in the IPA. A device has to be in all of them.',
          items: {
            type: 'object',
            properties: {
              bundle: { type: 'string', description: 'The app or extension inside the IPA that carries the profile.' },
              name: { type: 'string' }, uuid: { type: 'string' }, expirationDate: { type: 'string' },
              expired: { type: 'boolean' },
              devicesInProfile: { type: 'integer' },
              missing: { ...DEVICE_ROWS, description: 'Enabled devices this profile does not include; the build will not install on them.' },
            },
            required: ['name', 'uuid', 'expirationDate', 'expired', 'devicesInProfile', 'missing'],
          },
        },
        next: { type: 'string' },
      },
      required: ['profiles', 'next'],
    },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
];
export const AD_HOC_TOOL_NAMES: ReadonlySet<string> = new Set(AD_HOC_TOOLS.map((t) => t.name));

interface Row { id: string; attributes?: Record<string, any> }
interface Device { id: string; name: string; udid: string; deviceClass: string; status: string }
type Platform = 'IOS' | 'TVOS';

const fail = (message: string): never => { throw new AscApiError(message, 0); };
const text = (value: unknown, name: string): string =>
  typeof value === 'string' && value.trim() ? value.trim() : fail(`"${name}" is required.`);
const enc = encodeURIComponent;
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** A partial list would pass for a complete one here: a device left unread looks like one that is not registered. */
async function all(http: AscHttpClient, path: string, query: Record<string, string | number> = {}): Promise<Row[]> {
  const { items, hasMore } = await http.collect<Row>(path, { ...query, limit: PAGE_LIMIT }, 20);
  if (hasMore) fail(`${path} has more rows than Heimdall reads at once. Nothing was changed.`);
  return items;
}

const toDevice = (r: Row): Device => ({
  id: r.id, name: r.attributes?.name ?? '', udid: r.attributes?.udid ?? '',
  deviceClass: r.attributes?.deviceClass ?? '', status: r.attributes?.status ?? '',
});
const allDevices = async (http: AscHttpClient) => (await all(http, '/v1/devices')).map(toDevice);
/** Named one by one: Apple also returns Mac classes its spec does not list, and a wrong one fails after the old profile is gone. */
const CLASSES: Record<Platform, string[]> = {
  IOS: ['IPHONE', 'IPAD', 'IPOD', 'APPLE_WATCH', 'APPLE_VISION_PRO'],
  TVOS: ['APPLE_TV'],
};
const fits = (platform: Platform) => (d: Device) => CLASSES[platform].includes(d.deviceClass);
/** No answer, or a server error: the write may have gone through. */
const unanswered = (err: unknown) => !(err instanceof AscApiError) || err.status === 0 || err.status >= 500;
const row = ({ id, name, udid, deviceClass }: Device) => ({ id, name, udid, deviceClass });

// ── Registering ─────────────────────────────────────────────────────────────

interface RegisterPlan { toAdd: Array<{ name: string; udid: string }>; already: Device[] }

async function planRegister(args: Record<string, unknown>, http: AscHttpClient): Promise<RegisterPlan> {
  if (!Array.isArray(args.devices) || !args.devices.length) fail('"devices" must list at least one device.');
  const wanted = (args.devices as any[]).map((d) => ({ name: text(d?.name, 'name'), udid: text(d?.udid, 'udid') }));
  const bad = wanted.filter((d) => !UDID.test(d.udid));
  if (bad.length) {
    fail(`Not a UDID: ${bad.map((d) => `${d.udid} (${d.name})`).join(', ')}. It is 40 letters and digits, or 8 and 16 with a dash. ` +
      'In Xcode, open Window > Devices and Simulators and copy the Identifier. Nothing was registered.');
  }
  const registered = await allDevices(http);
  const plan: RegisterPlan = { toAdd: [], already: [] };
  for (const d of wanted) {
    const known = registered.find((r) => same(r.udid, d.udid));
    if (known) plan.already.push(known);
    else if (!plan.toAdd.some((a) => same(a.udid, d.udid))) plan.toAdd.push(d);
  }
  return plan;
}

const describeAlready = (devices: Device[]) => devices.map((d) => ({ ...row(d), status: d.status }));
const DISABLED_NOTE = 'A disabled device is left out of new profiles. Enable it with devices__update.';

function registerResult(plan: RegisterPlan, added: Device[], failed: Array<{ name: string; udid: string; error: string }> = []) {
  const notes = [
    ...(plan.already.some((d) => d.status === 'DISABLED') ? [DISABLED_NOTE] : []),
    // Apple can hold a new device back for a day or more before it counts.
    ...(added.some((d) => d.status !== 'ENABLED') ? ['Apple is still processing a new device. It can go into a profile once its status is ENABLED.'] : []),
  ];
  return {
    registered: added.map((d) => ({ ...row(d), status: d.status })),
    alreadyRegistered: describeAlready(plan.already),
    ...(failed.length ? { failed } : {}),
    ...(notes.length ? { notes } : {}),
    next: added.length
      ? 'Existing profiles do not include the new devices. Call ad_hoc__make_profile, then export the build again.'
      : 'No new device was registered. ad_hoc__check_devices shows whether a profile includes them.',
  };
}

async function register(args: Record<string, unknown>, ctx: AdHocContext): Promise<unknown> {
  const plan = await planRegister(args, ctx.http);
  if (ctx.dryRun) return { dryRun: true, wouldRegister: plan.toAdd, alreadyRegistered: describeAlready(plan.already) };
  const added: Device[] = [];
  const failed: Array<{ name: string; udid: string; error: string }> = [];
  for (const d of plan.toAdd) {
    try {
      const res: any = await ctx.http.request('POST', '/v1/devices', {
        body: { data: { type: 'devices', attributes: { ...d, platform: 'IOS' } } },
      });
      added.push(toDevice(res.data));
    } catch (err) {
      // One refused UDID must not hide the ones that did go in: they use up this year's places.
      failed.push({ ...d, error: (err as Error).message });
      if (unanswered(err)) {
        fail(`Apple did not answer while ${d.name} was being registered, so it may or may not be registered. ` +
          `Registered before it: ${added.map((a) => a.name).join(', ') || 'none'}. Call again with the same list; devices already registered are skipped.`);
      }
    }
  }
  if (failed.length && !added.length) fail(`No device was registered. ${failed.map((f) => `${f.name}: ${f.error}`).join(' ')}`);
  return registerResult(plan, added, failed);
}

// ── The profile ─────────────────────────────────────────────────────────────

interface Profile { id: string; name: string; uuid: string; state: string; expirationDate: string }
interface ProfilePlan {
  bundle: { id: string; identifier: string };
  platform: Platform;
  name: string;
  /** The profile of that name, deleted first: Apple refuses a second one with the same name. */
  current?: Profile;
  why: string;
  certificates: Array<{ id: string; name: string; expirationDate: string }>;
  devices: Device[];
  /** In the current profile, not in the new one. */
  removed: Device[];
  /** Enabled, in neither. */
  leftOut: Device[];
  upToDate: boolean;
}

const toProfile = (r: Row): Profile => ({
  id: r.id, name: r.attributes?.name ?? '', uuid: r.attributes?.uuid ?? '',
  state: r.attributes?.profileState ?? '', expirationDate: r.attributes?.expirationDate ?? '',
});
/** An unreadable date counts as past: the safe answer is to make the profile again. */
const endsWithin = (date: string | undefined, ms: number) => !(Date.parse(date ?? '') > Date.now() + ms);

async function pickCertificates(http: AscHttpClient, wanted: unknown, current: Row[]): Promise<Row[]> {
  const usable = (await all(http, '/v1/certificates', { 'filter[certificateType]': 'DISTRIBUTION,IOS_DISTRIBUTION' }))
    .filter((c) => !endsWithin(c.attributes?.expirationDate, 0));
  if (wanted !== undefined && (!Array.isArray(wanted) || !wanted.length)) fail('"certificates" must list at least one certificate.');
  const asked = ((wanted ?? []) as unknown[]).map((entry) => {
    const key = text(entry, 'certificates');
    return usable.find((c) => c.id === key || same(String(c.attributes?.serialNumber ?? ''), key))
      ?? fail(`No valid distribution certificate has the ID or serial number "${key}". Nothing was changed.`);
  });
  const picked = asked.length ? asked : usable.filter((c) => current.some((x) => x.id === c.id));
  if (picked.length) return picked;
  if (!usable.length) fail('There is no valid distribution certificate on this account. Create one in Xcode (Settings > Accounts > Manage Certificates), then call again. Nothing was changed.');
  if (usable.length > 1) {
    fail('There are several valid distribution certificates. Pass the one whose private key is on the computer that signs the build in "certificates": ' +
      usable.map((c) => `${c.attributes?.name} (ID ${c.id}, serial ${c.attributes?.serialNumber}, expires ${String(c.attributes?.expirationDate).slice(0, 10)})`).join('; ') + '. Nothing was changed.');
  }
  return usable;
}

function pickDevices(available: Device[], wanted: unknown): Device[] {
  if (wanted === undefined) return available;
  if (!Array.isArray(wanted) || !wanted.length) return fail('"devices" must list at least one device.');
  const picked = new Map<string, Device>();
  for (const entry of wanted) {
    const key = text(entry, 'devices');
    const hits = available.filter((d) => d.id === key || same(d.udid, key) || same(d.name, key));
    if (!hits.length) fail(`No enabled device of this kind is called "${key}". Register it with ad_hoc__register_devices, or enable it with devices__update. Nothing was changed.`);
    if (hits.length > 1) fail(`Several devices are called "${key}"; use the UDID: ${hits.map((d) => d.udid).join(', ')}. Nothing was changed.`);
    picked.set(hits[0].id, hits[0]);
  }
  return [...picked.values()];
}

async function planProfile(args: Record<string, unknown>, http: AscHttpClient): Promise<ProfilePlan> {
  const identifier = text(args.bundle_id, 'bundle_id');
  const platform: Platform = args.platform === 'TVOS' ? 'TVOS' : 'IOS';
  const wantedName = args.profile_name === undefined ? undefined : text(args.profile_name, 'profile_name');
  // The filter also matches longer identifiers, so the exact one is picked here.
  const bundle = (await all(http, '/v1/bundleIds', { 'filter[identifier]': identifier }))
    .find((b) => same(b.attributes?.identifier ?? '', identifier))
    ?? fail(`The bundle ID "${identifier}" is not registered on this account. Nothing was changed.`);

  const [profileRows, deviceRows] = await Promise.all([
    all(http, `/v1/bundleIds/${enc(bundle.id)}/profiles`, { 'fields[profiles]': 'name,uuid,profileType,profileState,expirationDate' }),
    allDevices(http),
  ]);
  const adHoc = profileRows.filter((p) => p.attributes?.profileType === `${platform}_APP_ADHOC`).map(toProfile);
  const names = [...new Set(adHoc.map((p) => p.name))];
  if (!wantedName && names.length > 1) {
    fail(`${identifier} has several ad hoc profiles. Pass the one to replace as "profile_name": ${names.join(', ')}. Nothing was changed.`);
  }
  const name = wantedName ?? names[0] ?? `${bundle.attributes?.identifier} Ad Hoc`;
  const [current, ...others] = adHoc.filter((p) => p.name === name);
  if (others.length) fail(`${identifier} has ${others.length + 1} ad hoc profiles called "${name}". Delete the ones you don't use with profiles__delete, then call again. Nothing was changed.`);
  const [inProfile, currentCerts] = current
    ? await Promise.all([
        all(http, `/v1/profiles/${enc(current.id)}/devices`).then((rows) => rows.map(toDevice)),
        all(http, `/v1/profiles/${enc(current.id)}/certificates`),
      ])
    : [[], []];

  const has = (list: Device[], d: Device) => list.some((x) => x.id === d.id);
  // An iOS profile can hold Macs with Apple silicon; ones that are already in it stay.
  const enabled = deviceRows.filter((d) => d.status === 'ENABLED' && (fits(platform)(d) || has(inProfile, d)));
  if (!enabled.length) fail(`There is no enabled ${platform === 'TVOS' ? 'Apple TV' : 'iPhone or iPad'} on this account. Register one with ad_hoc__register_devices. Nothing was changed.`);
  const devices = pickDevices(enabled, args.devices);
  const certificates = await pickCertificates(http, args.certificates, currentCerts);

  const missing = devices.filter((d) => !has(inProfile, d));
  const removed = inProfile.filter((d) => !has(devices, d));
  // A profile ends with its certificate at the latest, so making it again would not move the date.
  const renewable = !certificates.some((c) => endsWithin(c.attributes?.expirationDate, RENEW_DAYS * DAY));
  const why = !current ? ''
    : current.state !== 'ACTIVE' ? 'it is no longer valid'
    : endsWithin(current.expirationDate, renewable ? RENEW_DAYS * DAY : 0) ? `it ends on ${current.expirationDate.slice(0, 10)}`
    : certificates.some((c) => !currentCerts.some((x) => x.id === c.id)) ? 'its certificate changes'
    : missing.length ? `it leaves out ${listText(missing.map((d) => d.name))}`
    // A disabled device does no harm; only an explicit list is a reason to take devices out.
    : args.devices !== undefined && removed.length ? 'some devices are taken out'
    : '';
  return {
    bundle: { id: bundle.id, identifier: bundle.attributes?.identifier ?? identifier },
    platform, name, current, why, devices, removed,
    certificates: certificates.map((c) => ({ id: c.id, name: c.attributes?.name ?? c.id, expirationDate: c.attributes?.expirationDate ?? '' })),
    leftOut: enabled.filter((d) => !has(devices, d) && !has(inProfile, d)),
    upToDate: Boolean(current) && !why,
  };
}

const profileFingerprint = (p: ProfilePlan) => createHash('sha256').update(JSON.stringify([
  p.bundle.id, p.platform, p.name, p.certificates.map((c) => c.id).sort(), p.current?.id, p.removed.map((d) => d.id).sort(), p.devices.map((d) => d.id).sort(),
])).digest('hex');

const profileResult = (p: ProfilePlan, result: string, profile: Profile) => ({
  result,
  profile: { id: profile.id, name: profile.name, uuid: profile.uuid, expirationDate: profile.expirationDate },
  bundleId: p.bundle.identifier,
  certificates: p.certificates,
  devices: p.devices.map(row),
  ...(p.removed.length ? { removed: p.removed.map(row) } : {}),
  leftOut: p.leftOut.map(row),
  ...(p.certificates.some((c) => endsWithin(c.expirationDate, RENEW_DAYS * DAY))
    ? { warning: 'The certificate expires within 30 days, and the profile ends with it. Make a new certificate, then call ad_hoc__make_profile with it in "certificates".' } : {}),
});

const unchanged = (p: ProfilePlan) =>
  ({ ...profileResult({ ...p, removed: [] }, 'unchanged', p.current!), next: 'The profile already includes these devices. Nothing was changed.' });

async function createProfile(args: Record<string, unknown>, ctx: AdHocContext): Promise<unknown> {
  const plan = await planProfile(args, ctx.http);
  if (plan.upToDate) return unchanged(plan);
  if (ctx.approvedPlanFingerprint && ctx.approvedPlanFingerprint !== profileFingerprint(plan)) {
    fail('The devices, the certificates or the profile changed after you approved this. Nothing was changed; try again.');
  }
  if (ctx.dryRun) {
    return {
      dryRun: true, profileName: plan.name, ...(plan.current ? { replaces: plan.current.id, why: plan.why, removed: plan.removed.map(row) } : {}),
      certificates: plan.certificates, devices: plan.devices.map(row), leftOut: plan.leftOut.map(row),
    };
  }
  let deleted = false;
  let created: any;
  try {
    if (plan.current) {
      await ctx.http.request('DELETE', `/v1/profiles/${enc(plan.current.id)}`);
      deleted = true;
    }
    created = await ctx.http.request('POST', '/v1/profiles', {
      body: {
        data: {
          type: 'profiles',
          attributes: { name: plan.name, profileType: `${plan.platform}_APP_ADHOC` },
          relationships: {
            bundleId: { data: { type: 'bundleIds', id: plan.bundle.id } },
            certificates: { data: plan.certificates.map((c) => ({ type: 'certificates', id: c.id })) },
            devices: { data: plan.devices.map((d) => ({ type: 'devices', id: d.id })) },
          },
        },
      },
    });
  } catch (err) {
    if (!deleted && !(plan.current && unanswered(err))) throw err;
    // The old one is gone, so the next call cannot read its name and certificate from it.
    fail(`The old profile "${plan.name}" ${deleted ? 'was deleted, but the new one was not confirmed' : 'may have been deleted, and no new one was made'}: ${(err as Error).message} ` +
      `To finish, call ad_hoc__make_profile again with the same bundle ID, platform and devices, profile_name "${plan.name}" and certificates ${JSON.stringify(plan.certificates.map((c) => c.id))}.`);
  }
  return {
    ...profileResult(plan, plan.current ? 'replaced' : 'created', toProfile(created.data)),
    ...(plan.why ? { why: plan.why } : {}),
    next: 'Get the profile in Xcode (Settings > Accounts > Download Manual Profiles) and export the build again: a build exported earlier still carries the old profile.',
  };
}

// ── Checking a build ────────────────────────────────────────────────────────

interface Embedded { name: string; uuid: string; expirationDate: string; platform: Platform; udids: string[]; everyDevice: boolean; development: boolean; bundle?: string }

/** The profile is a signed envelope around a plain XML property list. */
export function parseProvisioningProfile(bytes: Buffer): Embedded {
  const raw = bytes.toString('utf8');
  const plist = /<plist[\s\S]*?<\/plist>/.exec(raw)?.[0] ?? fail('This is not a provisioning profile.');
  const value = (key: string, tag: string) =>
    new RegExp(`<key>${key}</key>\\s*<${tag}>([\\s\\S]*?)</${tag}>`).exec(plist)?.[1];
  const strings = (block = '') => [...block.matchAll(/<string>([^<]*)<\/string>/g)].map((m) => m[1]);
  const unescape = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const platforms = strings(value('Platform', 'array'));
  if (platforms.length && !platforms.some((p) => p === 'iOS' || p === 'tvOS')) fail('This is a Mac profile. This checks iPhone, iPad and Apple TV profiles.');
  return {
    name: unescape(value('Name', 'string') ?? ''),
    uuid: value('UUID', 'string') ?? '',
    expirationDate: value('ExpirationDate', 'date') ?? '',
    platform: platforms.includes('tvOS') ? 'TVOS' : 'IOS',
    udids: strings(value('ProvisionedDevices', 'array')),
    development: /<key>get-task-allow<\/key>\s*<true\s*\/>/.test(plist),
    everyDevice: /<key>ProvisionsAllDevices<\/key>\s*<true\s*\/>/.test(plist),
  };
}

async function readAt(fd: FileHandle, position: number, length: number): Promise<Buffer> {
  const buffer = Buffer.alloc(length);
  const { bytesRead } = await fd.read(buffer, 0, length, position);
  return bytesRead === length ? buffer : fail('The file ends too early; it may be damaged.');
}

/** Reads the profiles of the app and its extensions out of the IPA, which is a zip, without unpacking the rest. */
async function profilesFromIpa(fd: FileHandle, size: number): Promise<Embedded[]> {
  const found: Embedded[] = [];
  const tailLength = Math.min(size, 22 + 0xffff);
  const tail = await readAt(fd, size - tailLength, tailLength);
  const end = tail.lastIndexOf(Buffer.from('PK\u0005\u0006', 'latin1'));
  if (end < 0 || end + 22 > tail.length) fail('This .ipa cannot be read; it may be damaged.');
  const directoryLength = tail.readUInt32LE(end + 12);
  const directoryStart = tail.readUInt32LE(end + 16);
  // shortcut: no zip64, so an IPA over 4 GB is refused; read the zip64 records if one is ever asked about.
  if (directoryStart === 0xffffffff || directoryLength > MAX_DIRECTORY_BYTES) fail('This .ipa is too large to check. Export the profile from it and give the .mobileprovision file.');
  const directory = await readAt(fd, directoryStart, directoryLength);
  for (let at = 0; at + 46 <= directory.length && directory.readUInt32LE(at) === 0x02014b50;) {
    const nameLength = directory.readUInt16LE(at + 28);
    const next = at + 46 + nameLength + directory.readUInt16LE(at + 30) + directory.readUInt16LE(at + 32);
    const path = directory.toString('utf8', at + 46, at + 46 + nameLength);
    if (/^Payload\/[^/]+\.app\/(?:.+\/)?embedded\.mobileprovision$/.test(path)) {
      const method = directory.readUInt16LE(at + 10);
      const packed = directory.readUInt32LE(at + 20);
      const start = directory.readUInt32LE(at + 42);
      if (packed > MAX_PROFILE_BYTES) fail('The profile in this .ipa is too large to be real.');
      const local = await readAt(fd, start, 30);
      const data = await readAt(fd, start + 30 + local.readUInt16LE(26) + local.readUInt16LE(28), packed);
      if (method !== 0 && method !== 8) fail('This .ipa is compressed in a way Heimdall cannot read.');
      let raw = data;
      try {
        if (method === 8) raw = inflateRawSync(data, { maxOutputLength: MAX_PROFILE_BYTES });
      } catch {
        fail('A profile in this .ipa cannot be read; the file may be damaged.');
      }
      found.push({ ...parseProvisioningProfile(raw), bundle: path.slice('Payload/'.length, -'/embedded.mobileprovision'.length) });
    }
    at = next;
  }
  if (!found.length) fail('This .ipa has no provisioning profile in it. A build downloaded from the App Store has none.');
  // The app itself has the shortest path.
  return found.sort((a, b) => a.bundle!.length - b.bundle!.length);
}

async function profilesFromFile(filePath: unknown, policy?: UploadPathPolicy): Promise<Embedded[]> {
  if (typeof filePath !== 'string' || !isAbsolute(filePath)) return fail('file_path must be an absolute path.');
  const path = await realpath(filePath).catch(() => fail(`There is no file at ${filePath}.`));
  await assertUploadPathAllowed(path, policy);
  const fd = await open(path, constants.O_RDONLY | constants.O_NONBLOCK | (constants.O_NOFOLLOW ?? 0));
  try {
    const { size } = await fd.stat().then((s) => (s.isFile() ? s : fail(`${basename(path)} is not a file.`)));
    if (size < 22) fail(`${basename(path)} is neither an .ipa nor a .mobileprovision file.`);
    const isZip = (await readAt(fd, 0, 4)).toString('latin1') === 'PK\u0003\u0004';
    if (!isZip && size > MAX_PROFILE_BYTES) fail(`${basename(path)} is neither an .ipa nor a .mobileprovision file.`);
    return isZip ? await profilesFromIpa(fd, size) : [parseProvisioningProfile(await readAt(fd, 0, size))];
  } finally {
    await fd.close();
  }
}

async function profileFromAccount(wanted: string, http: AscHttpClient): Promise<Embedded> {
  const hits = (await all(http, '/v1/profiles', { 'fields[profiles]': 'name,uuid,profileType,expirationDate' }))
    .filter((p) => p.id === wanted || same(p.attributes?.uuid ?? '', wanted) || p.attributes?.name === wanted);
  if (!hits.length) fail(`No profile on this account has the UUID, name or ID "${wanted}".`);
  if (hits.length > 1) fail(`Several profiles are called "${wanted}"; use the UUID: ${hits.map((p) => p.attributes?.uuid).join(', ')}.`);
  const { name, uuid, expirationDate } = toProfile(hits[0]);
  const type = String(hits[0].attributes?.profileType ?? '');
  if (type.startsWith('MAC_')) fail(`"${name}" is a Mac profile. This checks iPhone, iPad and Apple TV profiles.`);
  return {
    name, uuid, expirationDate, platform: type.startsWith('TVOS') ? 'TVOS' : 'IOS', everyDevice: type.endsWith('INHOUSE'), development: type.endsWith('DEVELOPMENT'),
    udids: (await all(http, `/v1/profiles/${enc(hits[0].id)}/devices`)).map((d) => d.attributes?.udid ?? ''),
  };
}

async function checkDevices(args: Record<string, unknown>, ctx: AdHocContext): Promise<unknown> {
  if ((args.file_path === undefined) === (args.profile === undefined)) fail('Give either file_path or profile.');
  const found = args.file_path !== undefined
    ? await profilesFromFile(args.file_path, ctx.uploadPolicy)
    : [await profileFromAccount(text(args.profile, 'profile'), ctx.http)];
  const listed = (p: Embedded) => !p.everyDevice && p.udids.length > 0;
  const devices = found.some(listed) ? (await allDevices(ctx.http)).filter((d) => d.status === 'ENABLED') : [];
  const profiles = found.map((p) => ({
    ...(p.bundle ? { bundle: p.bundle } : {}), name: p.name, uuid: p.uuid, expirationDate: p.expirationDate,
    expired: endsWithin(p.expirationDate, 0), devicesInProfile: p.udids.length,
    missing: listed(p) ? devices.filter((d) => fits(p.platform)(d) && !p.udids.some((u) => same(u, d.udid))).map(row) : [],
  }));
  const expired = profiles.filter((p) => p.expired);
  const short = profiles.filter((p) => p.missing.length);
  const names = (list: typeof profiles) => listText(list.map((p) => `"${p.name}"`));
  const main = found[0];
  if (expired.length || short.length) {
    return { profiles, next: [
      ...(expired.length ? [`Expired: ${names(expired)}.`] : []),
      ...(short.length ? [`The build will not install on the missing devices, because of ${names(short)}.`] : []),
      main.everyDevice || !main.udids.length ? 'Make the profile again and export the build again.'
        : main.development ? 'This is a development profile: with automatic signing Xcode adds registered devices to it at the next build; otherwise make it again with profiles__create. Then build again.'
        : 'Call ad_hoc__make_profile for the bundle ID of each of these profiles, then export the build again.',
    ].join(' ') };
  }
  return { profiles, next: main.everyDevice ? 'This is an in-house profile: the build installs on any device, registered or not.'
    : !main.udids.length ? 'This profile has no device list, so the build installs only through the App Store or TestFlight. Export it again as ad hoc to install it directly.'
    : `Every enabled device is in ${profiles.length > 1 ? 'all of these profiles' : 'this profile'}. If a device still refuses the build, check that it is registered: devices__list shows them all.` };
}

// ── Entry points ────────────────────────────────────────────────────────────

export interface AdHocContext {
  http: AscHttpClient;
  dryRun?: boolean;
  approvedPlanFingerprint?: string;
  uploadPolicy?: UploadPathPolicy;
}

/** What the confirmation shows, or `done` when there is nothing to change and so nothing to ask. */
export async function adHocPreview(
  name: string, args: Record<string, unknown>, http: AscHttpClient
): Promise<{ done: unknown } | { shown: Record<string, unknown> }> {
  if (name === 'ad_hoc__register_devices') {
    const plan = await planRegister(args, http);
    if (!plan.toAdd.length) return { done: registerResult(plan, []) };
    // One line per device, so a long list is cut by the prompt's own limit and says so.
    return { shown: { count: plan.toAdd.length, ...Object.fromEntries(plan.toAdd.map((d, i) => [`device ${i + 1}`, `${d.name} (${d.udid})`])) } };
  }
  const plan = await planProfile(args, http);
  if (plan.upToDate) return { done: unchanged(plan) };
  return {
    shown: {
      bundle_id: plan.bundle.identifier,
      profile: plan.name,
      action: plan.current ? `delete the current profile and create it again, because ${plan.why}` : 'create a new profile',
      devices: `${plan.devices.length} (${listText(plan.devices.map((d) => d.name))})`,
      // Never shortened: taking a device out is the part nobody expects from this call.
      ...(plan.removed.length ? { taken_out: plan.removed.map((d) => d.name).join(', ') } : {}),
      ...(plan.leftOut.length ? { left_out: listText(plan.leftOut.map((d) => d.name)) } : {}),
      certificates: plan.certificates.map((c) => `${c.name} (${c.id}), expires ${c.expirationDate.slice(0, 10)}`).join('; '),
      planFingerprint: profileFingerprint(plan),
    },
  };
}

export function adHocDialog(name: string, shown: Record<string, unknown>): DialogText {
  if (name === 'ad_hoc__register_devices') {
    const devices = Object.entries(shown).filter(([k]) => k.startsWith('device ')).map(([, v]) => String(v));
    const listed = devices.slice(0, 8);
    return {
      title: devices.length === 1 ? `Register ${devices[0].replace(/ \([^()]*\)$/, '')}?` : `Register ${devices.length} devices?`,
      body: [...listed, ...(devices.length > listed.length ? [`and ${devices.length - listed.length} more`] : []), '',
        'They count toward this year’s device limit, even if you disable them later.'].join('\n'),
      action: 'Register',
    };
  }
  const replaces = String(shown.action).startsWith('delete');
  return {
    title: `${replaces ? 'Replace' : 'Create'} the ad hoc profile for ${shown.bundle_id}?`,
    body: [
      `Profile: ${shown.profile}`,
      `Devices in the new profile: ${shown.devices}`,
      ...(shown.taken_out ? [`Taken out: ${shown.taken_out}`] : []),
      ...(shown.left_out ? [`Left out: ${shown.left_out}`] : []),
      `Certificate: ${shown.certificates}`,
      ...(replaces ? ['', 'The current profile is deleted first. Apps already installed keep working until the old profile expires.'] : []),
    ].join('\n'),
    action: replaces ? 'Replace' : 'Create',
  };
}

export async function executeAdHocTool(name: string, args: Record<string, unknown>, ctx: AdHocContext): Promise<unknown> {
  if (name === 'ad_hoc__register_devices') return register(args, ctx);
  if (name === 'ad_hoc__make_profile') return createProfile(args, ctx);
  if (name === 'ad_hoc__check_devices') return checkDevices(args, ctx);
  throw new Error(`Unknown ad hoc tool: ${name}`);
}
