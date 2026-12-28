/**
 * Ad hoc distribution: a profile is a fixed device list, so what matters is
 * who is in it, who is not, and that nothing is deleted on a wrong guess.
 */
import { generateKeyPairSync } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { adHocDialog, adHocPreview, executeAdHocTool, parseProvisioningProfile } from '../src/tools/ad-hoc.js';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { AscApiError } from '../src/core/errors.js';
import { createServer } from '../src/server.js';
import { resolveSelection } from '../src/profiles.js';

const U = { phone: 'a'.repeat(40), new: '00008120-001A2B3C4D5E6F70', tv: 'c'.repeat(40), off: 'd'.repeat(40), mac: '00008103-001A2B3C4D5E6F70' };
const device = (id: string, udid: string, deviceClass = 'IPHONE', status = 'ENABLED') =>
  ({ id, attributes: { name: `${id} name`, udid, deviceClass, status } });
const DEVICES = [device('phone', U.phone), device('new', U.new), device('tv', U.tv, 'APPLE_TV'), device('off', U.off, 'IPAD', 'DISABLED'), device('mac', U.mac, 'MAC')];
const cert = (id: string, days = 200) => ({ id, attributes: { name: `Cert ${id}`, serialNumber: `SN${id}`, expirationDate: new Date(Date.now() + days * 86_400_000).toISOString() } });
const profile = (id: string, o: Record<string, unknown> = {}) => ({ id, attributes: {
  name: 'My Ad Hoc', uuid: `uuid-${id}`, profileType: 'IOS_APP_ADHOC', profileState: 'ACTIVE', expirationDate: new Date(Date.now() + 200 * 86_400_000).toISOString(), ...o } });
const BUNDLES = [{ id: 'B2', attributes: { identifier: 'com.example.app.widget' } }, { id: 'B1', attributes: { identifier: 'com.example.app' } }];

function apple(o: { devices?: any[]; certs?: any[]; profiles?: any[]; inProfile?: string[]; profileCerts?: string[]; refuse?: (method: string, body: any) => void } = {}) {
  const devices = o.devices ?? DEVICES;
  const certs = o.certs ?? [cert('C1')];
  const writes: Array<{ method: string; path: string; body?: any }> = [];
  const http = {
    collect: async (path: string) => {
      const items = path === '/v1/devices' ? devices
        : path === '/v1/certificates' ? certs
        : path === '/v1/bundleIds' ? BUNDLES
        : path.endsWith('/devices') ? devices.filter((d) => (o.inProfile ?? ['phone']).includes(d.id))
        : path.endsWith('/certificates') ? certs.filter((c) => (o.profileCerts ?? ['C1']).includes(c.id))
        : path === '/v1/bundleIds/B1/profiles' || path === '/v1/profiles' ? (o.profiles ?? [])
        : (() => { throw new Error(`unexpected ${path}`); })();
      return { items, hasMore: false, pagesFetched: 1 };
    },
    request: async (method: string, path: string, opts?: any) => {
      o.refuse?.(method, opts?.body);
      writes.push({ method, path, ...(opts?.body ? { body: opts.body } : {}) });
      if (path === '/v1/devices') return { data: { id: 'added', attributes: { ...opts.body.data.attributes, deviceClass: 'IPHONE', status: 'ENABLED' } } };
      return method === 'POST' ? { data: profile('P-new', { name: opts.body.data.attributes.name }) } : undefined;
    },
  };
  return { http: http as never, writes };
}
const create = (args: Record<string, unknown>, http: never, extra = {}): Promise<any> =>
  executeAdHocTool('ad_hoc__make_profile', { bundle_id: 'com.example.app', ...args }, { http, ...extra });

describe('ad_hoc__register_devices', () => {
  const run = (devices: unknown, http: never, extra = {}): Promise<any> => executeAdHocTool('ad_hoc__register_devices', { devices }, { http, ...extra });

  it('registers the new ones once and skips the ones Apple already has, whatever their case', async () => {
    const { http, writes } = apple();
    const fresh = { name: 'QA', udid: 'E'.repeat(40) };
    const res = await run([{ name: 'x', udid: U.phone.toUpperCase() }, fresh, fresh, { name: 'y', udid: U.off }], http);
    expect(writes).toEqual([{ method: 'POST', path: '/v1/devices', body: { data: { type: 'devices', attributes: { ...fresh, platform: 'IOS' } } } }]);
    expect(res.alreadyRegistered.map((d: any) => d.id)).toEqual(['phone', 'off']);
    expect(res.notes.join()).toContain('devices__update');
    expect(res.next).toContain('ad_hoc__make_profile');
  });

  it('refuses the whole list when one UDID is wrong, before anything is registered', async () => {
    const { http, writes } = apple();
    await expect(run([{ name: 'ok', udid: 'e'.repeat(40) }, { name: 'bad', udid: '1234' }], http)).rejects.toThrow('1234 (bad)');
    expect(writes).toEqual([]);
  });

  it('reports the ones that went in when Apple refuses another', async () => {
    const { http } = apple({ refuse: (_m, body) => { if (body.data.attributes.name === 'bad') throw new AscApiError('limit reached', 409); } });
    const res = await run([{ name: 'ok', udid: 'e'.repeat(40) }, { name: 'bad', udid: 'f'.repeat(40) }], http);
    expect(res.registered).toHaveLength(1);
    expect(res.failed).toEqual([{ name: 'bad', udid: 'f'.repeat(40), error: 'limit reached' }]);
  });

  it('stops and says so when Apple does not answer', async () => {
    let calls = 0;
    const { http } = apple({ refuse: () => { calls++; throw new AscApiError('timeout', 0); } });
    await expect(run([{ name: 'QA', udid: 'e'.repeat(40) }, { name: 'QB', udid: 'f'.repeat(40) }], http)).rejects.toThrow(/may or may not be registered/);
    expect(calls).toBe(1);
  });

  it('has nothing to ask when every device is already there', async () => {
    const { http } = apple();
    expect(await adHocPreview('ad_hoc__register_devices', { devices: [{ name: 'x', udid: U.phone }] }, http)).toHaveProperty('done');
  });

  it('names every new device in the prompt', async () => {
    const { http } = apple();
    const preview: any = await adHocPreview('ad_hoc__register_devices', { devices: [{ name: 'QA', udid: 'e'.repeat(40) }] }, http);
    const dialog = adHocDialog('ad_hoc__register_devices', preview.shown);
    expect(dialog.title).toBe('Register QA?');
    expect(dialog.body).toContain('e'.repeat(40));
  });
});

describe('ad_hoc__make_profile', () => {
  it('creates one with every enabled iPhone and iPad, and no Mac, Apple TV or disabled device', async () => {
    const { http, writes } = apple();
    const res = await create({}, http);
    expect(res.result).toBe('created');
    expect(writes).toHaveLength(1);
    const { attributes, relationships } = writes[0].body.data;
    expect(attributes).toEqual({ name: 'com.example.app Ad Hoc', profileType: 'IOS_APP_ADHOC' });
    // The filter also returns com.example.app.widget; the exact identifier wins.
    expect(relationships.bundleId.data.id).toBe('B1');
    expect(relationships.devices.data.map((d: any) => d.id)).toEqual(['phone', 'new']);
  });

  it('uses only Apple TVs for tvOS', async () => {
    const { http, writes } = apple();
    await create({ platform: 'TVOS' }, http);
    expect(writes[0].body.data.attributes.profileType).toBe('TVOS_APP_ADHOC');
    expect(writes[0].body.data.relationships.devices.data).toEqual([{ type: 'devices', id: 'tv' }]);
  });

  it('replaces a profile that leaves a device out, keeping its name and certificate', async () => {
    const { http, writes } = apple({ profiles: [profile('P1')], certs: [cert('C0'), cert('C1')] });
    const res = await create({}, http);
    expect(writes.map((w) => `${w.method} ${w.path}`)).toEqual(['DELETE /v1/profiles/P1', 'POST /v1/profiles']);
    expect(writes[1].body.data.attributes.name).toBe('My Ad Hoc');
    expect(writes[1].body.data.relationships.certificates.data).toEqual([{ type: 'certificates', id: 'C1' }]);
    expect(res).toMatchObject({ result: 'replaced', why: 'it leaves out new name' });
  });

  it('uses the certificate asked for in place of the current one', async () => {
    const { http, writes } = apple({ profiles: [profile('P1')], certs: [cert('C1'), cert('C2')] });
    await create({ certificates: ['snc2'] }, http);
    expect(writes[1].body.data.relationships.certificates.data).toEqual([{ type: 'certificates', id: 'C2' }]);
  });

  it('never adds a Mac, whatever Apple calls it, but keeps one already in the profile', async () => {
    const devices = [...DEVICES, device('intel', 'b'.repeat(40), 'INTEL_MAC'), device('silicon', 'f'.repeat(40), 'APPLE_SILICON_MAC')];
    const fresh = apple({ devices });
    await create({}, fresh.http);
    expect(fresh.writes[0].body.data.relationships.devices.data.map((d: any) => d.id)).toEqual(['phone', 'new']);
    const kept = apple({ devices, profiles: [profile('P1')], inProfile: ['phone', 'silicon'] });
    await create({}, kept.http);
    expect(kept.writes[1].body.data.relationships.devices.data.map((d: any) => d.id)).toEqual(['phone', 'new', 'silicon']);
  });

  it('names every device it takes out, in the prompt and in the answer', async () => {
    const { http } = apple({ profiles: [profile('P1')], inProfile: ['phone', 'off'] });
    const args = { bundle_id: 'com.example.app', devices: ['new name'] };
    const { shown }: any = await adHocPreview('ad_hoc__make_profile', args, http);
    expect(adHocDialog('ad_hoc__make_profile', shown).body).toContain('Taken out: phone name, off name');
    expect((await create(args, http)).removed.map((d: any) => d.id)).toEqual(['phone', 'off']);
  });

  it('does not replace a good profile only to drop a disabled device', async () => {
    const { http } = apple({ profiles: [profile('P1')], inProfile: ['phone', 'new', 'off'] });
    expect((await create({}, http)).result).toBe('unchanged');
  });

  it('does not make it again and again while the certificate itself is ending', async () => {
    const { http, writes } = apple({ certs: [cert('C1', 20)], profiles: [profile('P1', { expirationDate: cert('x', 20).attributes.expirationDate })], inProfile: ['phone', 'new'] });
    expect(await create({}, http)).toMatchObject({ result: 'unchanged', warning: expect.stringContaining('within 30 days') });
    expect(writes).toEqual([]);
  });

  it('leaves a profile alone when it is already right', async () => {
    const { http, writes } = apple({ profiles: [profile('P1')], inProfile: ['phone', 'new'] });
    expect((await create({}, http)).result).toBe('unchanged');
    expect(await adHocPreview('ad_hoc__make_profile', { bundle_id: 'com.example.app' }, http)).toHaveProperty('done');
    expect(writes).toEqual([]);
  });

  it.each([
    ['invalid', { profileState: 'INVALID' }, 'no longer valid'],
    ['about to end', { expirationDate: new Date(Date.now() + 5 * 86_400_000).toISOString() }, 'it ends on'],
  ])('replaces one that is %s even with the right devices', async (_n, o, why) => {
    const { http } = apple({ profiles: [profile('P1', o)], inProfile: ['phone', 'new'] });
    expect((await create({}, http)).why).toContain(why);
  });

  it('takes only the devices asked for and reports the rest as left out', async () => {
    const { http, writes } = apple();
    const res = await create({ devices: ['phone name'] }, http);
    expect(writes[0].body.data.relationships.devices.data).toEqual([{ type: 'devices', id: 'phone' }]);
    expect(res.leftOut.map((d: any) => d.id)).toEqual(['new']);
  });

  it.each([
    ['an unknown device', { devices: ['off name'] }, {}, 'No enabled device'],
    ['several certificates', {}, { certs: [cert('C1'), cert('C2')] }, 'several valid distribution certificates'],
    ['no valid certificate', {}, { certs: [cert('C1', -1)] }, 'no valid distribution certificate'],
    ['several profiles', {}, { profiles: [profile('P1'), profile('P2', { name: 'Other' })] }, 'My Ad Hoc, Other'],
    ['two profiles with one name', {}, { profiles: [profile('P1'), profile('P2')] }, '2 ad hoc profiles called'],
    ['an unknown bundle ID', { bundle_id: 'com.example' }, {}, 'not registered'],
  ])('stops before deleting anything on %s', async (_n, args, o, message) => {
    const { http, writes } = apple(o);
    await expect(create(args, http)).rejects.toThrow(message);
    expect(writes).toEqual([]);
  });

  it('says how to finish when the old profile is gone and the new one was refused', async () => {
    const { http } = apple({ profiles: [profile('P1')], refuse: (m) => { if (m === 'POST') throw new AscApiError('Apple said no.', 409); } });
    await expect(create({}, http)).rejects.toThrow(/deleted.*Apple said no.*profile_name "My Ad Hoc" and certificates \["C1"\]/);
  });

  it('gives the name and certificate back when the delete got no answer', async () => {
    const lost = (status: number) => apple({ profiles: [profile('P1')], refuse: (m) => { if (m === 'DELETE') throw new AscApiError('No answer.', status); } }).http;
    await expect(create({}, lost(0))).rejects.toThrow(/may have been deleted.*profile_name "My Ad Hoc" and certificates \["C1"\]/);
    await expect(create({}, lost(403))).rejects.toThrow(/^No answer\.$/);
  });

  it('refuses when the plan is not the one that was approved', async () => {
    const { http, writes } = apple({ profiles: [profile('P1')] });
    const { shown }: any = await adHocPreview('ad_hoc__make_profile', { bundle_id: 'com.example.app' }, http);
    const later = apple({ profiles: [profile('P1')], devices: [...DEVICES, device('late', 'b'.repeat(40))] });
    await expect(create({}, later.http, { approvedPlanFingerprint: shown.planFingerprint })).rejects.toThrow('after you approved');
    expect(later.writes).toEqual([]);
    expect((await create({}, http, { approvedPlanFingerprint: shown.planFingerprint })).result).toBe('replaced');
    expect(writes).toHaveLength(2);
    expect(adHocDialog('ad_hoc__make_profile', shown)).toMatchObject({ title: 'Replace the ad hoc profile for com.example.app?', action: 'Replace' });
  });

  it('writes nothing in dry-run', async () => {
    const { http, writes } = apple({ profiles: [profile('P1')] });
    expect(await create({}, http, { dryRun: true })).toMatchObject({ dryRun: true, replaces: 'P1' });
    expect(writes).toEqual([]);
  });
});

const plist = (o: { udids?: string[]; platform?: string; expires?: string; all?: boolean; name?: string; dev?: boolean } = {}) => Buffer.concat([
  Buffer.from([0x30, 0x82, 0xff, 0x00]),
  Buffer.from(`<?xml version="1.0"?><plist version="1.0"><dict><key>ExpirationDate</key><date>${o.expires ?? '2099-01-01T00:00:00Z'}</date>
<key>Name</key><string>${o.name ?? 'Q&amp;A Ad Hoc'}</string><key>Platform</key><array><string>${o.platform ?? 'iOS'}</string></array>
${o.dev ? '<key>get-task-allow</key><true/>' : ''}${o.all ? '<key>ProvisionsAllDevices</key><true/>' : ''}${o.udids ? `<key>ProvisionedDevices</key><array>${o.udids.map((u) => `<string>${u}</string>`).join('')}</array>` : ''}
<key>UUID</key><string>U-1</string></dict></plist>`),
  Buffer.from([0x00, 0xfe]),
]);

/** A zip with the given entries; the second value says whether to deflate. */
function zip(entries: Array<[string, Buffer, boolean?]>): Buffer {
  const parts: Buffer[] = []; const central: Buffer[] = []; let offset = 0;
  for (const [name, raw, deflate] of entries) {
    const data = deflate ? deflateRawSync(raw) : raw;
    const local = Buffer.alloc(30); local.write('PK\u0003\u0004', 'latin1'); local.writeUInt16LE(name.length, 26); local.writeUInt16LE(4, 28);
    const head = Buffer.alloc(46); head.writeUInt32LE(0x02014b50); head.writeUInt16LE(deflate ? 8 : 0, 10);
    head.writeUInt32LE(data.length, 20); head.writeUInt32LE(raw.length, 24); head.writeUInt16LE(name.length, 28); head.writeUInt32LE(offset, 42);
    parts.push(local, Buffer.from(name), Buffer.alloc(4), data); central.push(head, Buffer.from(name));
    offset += 34 + name.length + data.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22); end.write('PK\u0005\u0006', 'latin1'); end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, directory, end]);
}

describe('ad_hoc__check_devices', () => {
  let dir: string;
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'heimdall-adhoc-')); });
  afterEach(() => rm(dir, { recursive: true, force: true }));
  const put = async (name: string, bytes: Buffer) => { const p = join(dir, name); await writeFile(p, bytes); return p; };
  const check = (args: Record<string, unknown>, http: never = apple().http): Promise<any> => executeAdHocTool('ad_hoc__check_devices', args, { http });

  it.each([true, false])('checks the app and its extensions in an IPA (deflated: %s)', async (deflate) => {
    const file_path = await put('App.ipa', zip([
      ['Payload/App.app/PlugIns/W.appex/embedded.mobileprovision', plist({ udids: [U.phone.toUpperCase()], name: 'Widget' }), deflate],
      ['Payload/App.app/App', Buffer.alloc(5000, 1), deflate],
      ['Payload/App.app/embedded.mobileprovision', plist({ udids: [U.phone, U.new] }), deflate],
    ]));
    const { profiles, next } = await check({ file_path });
    expect(profiles[0]).toEqual({ bundle: 'App.app', name: 'Q&A Ad Hoc', uuid: 'U-1', expirationDate: '2099-01-01T00:00:00Z', expired: false, devicesInProfile: 2, missing: [] });
    expect(profiles[1]).toMatchObject({ bundle: 'App.app/PlugIns/W.appex', missing: [{ id: 'new', name: 'new name', udid: U.new, deviceClass: 'IPHONE' }] });
    expect(next).toContain('because of "Widget"');
  });

  it('checks a tvOS profile against Apple TVs only', async () => {
    const res = await check({ file_path: await put('tv.mobileprovision', plist({ udids: ['e'.repeat(40)], platform: 'tvOS' })) });
    expect(res.profiles[0].missing.map((d: any) => d.id)).toEqual(['tv']);
  });

  it('refuses a Mac profile and does not send a development one to the ad hoc tool', async () => {
    await expect(check({ file_path: await put('m.provisionprofile', plist({ udids: [U.mac], platform: 'OSX' })) })).rejects.toThrow('Mac profile');
    const dev = await check({ file_path: await put('d.mobileprovision', plist({ udids: [U.phone], dev: true })) });
    expect(dev.next).toContain('development profile');
    expect(dev.next).not.toContain('ad_hoc__make_profile');
  });

  it('says when the profile has expired', async () => {
    const res = await check({ file_path: await put('old.mobileprovision', plist({ udids: [U.phone, U.new], expires: '2020-01-01T00:00:00Z' })) });
    expect(res.profiles[0]).toMatchObject({ expired: true, missing: [] });
    expect(res.next).toContain('Expired');
  });

  it('does not call every device missing when the profile has no device list', async () => {
    expect((await check({ file_path: await put('store.mobileprovision', plist()) })).next).toContain('App Store');
    expect((await check({ file_path: await put('house.mobileprovision', plist({ all: true })) })).next).toContain('any device');
  });

  it('finds a profile on the account by UUID', async () => {
    const { http } = apple({ profiles: [profile('P1'), profile('P2')] });
    expect((await check({ profile: 'UUID-p2' }, http)).profiles[0].missing.map((d: any) => d.id)).toEqual(['new']);
    await expect(check({ profile: 'My Ad Hoc' }, http)).rejects.toThrow('use the UUID');
  });

  it.each([
    ['a store build', zip([['Payload/App.app/App', Buffer.alloc(9)]]), 'no provisioning profile'],
    ['a cut-off file', zip([['Payload/App.app/App', Buffer.alloc(9)]]).subarray(0, 40), 'damaged'],
    ['another file', Buffer.from('just some text, long enough to read'), 'not a provisioning profile'],
  ])('explains %s', async (_n, bytes, message) => {
    await expect(check({ file_path: await put('x.ipa', bytes as Buffer) })).rejects.toThrow(message as string);
  });

  it('needs exactly one of file_path and profile', async () => {
    await expect(check({})).rejects.toThrow('either file_path or profile');
    await expect(check({ profile: 'x', file_path: '/x' })).rejects.toThrow('either file_path or profile');
  });

  it('reads the property list out of the signed envelope', () => {
    expect(parseProvisioningProfile(plist({ udids: ['x'] })).udids).toEqual(['x']);
  });
});

describe('through the server', () => {
  const answers: Record<string, unknown> = {
    '/v1/devices': DEVICES, '/v1/certificates': [cert('C1')], '/v1/bundleIds': BUNDLES,
    '/v1/bundleIds/B1/profiles': [profile('P1')], '/v1/profiles/P1/devices': [DEVICES[0]], '/v1/profiles/P1/certificates': [cert('C1')],
  };
  async function call(name: string, args: Record<string, unknown>, action: 'accept' | 'decline', inProfile = answers['/v1/profiles/P1/devices'], changes = false) {
    const writes: string[] = []; const asked: string[] = [];
    const web = createHttpServer((req, res) => {
      const path = req.url!.split('?')[0];
      if (req.method !== 'GET') writes.push(`${req.method} ${path}`);
      res.writeHead(req.method === 'DELETE' ? 204 : 200, { 'content-type': 'application/json' });
      res.end(req.method === 'DELETE' ? undefined : JSON.stringify(req.method === 'GET'
        ? { data: path === '/v1/profiles/P1/devices' ? inProfile
          : path === '/v1/devices' && changes && asked.length ? [...DEVICES, device('late', 'b'.repeat(40))] : answers[path] } : { data: profile('P2') }));
    });
    await new Promise<void>((r) => web.listen(0, '127.0.0.1', r));
    const privateKey = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;
    const server = createServer({
      credentials: { keyId: 'KEY0000000', issuerId: '00000000-0000-0000-0000-000000000000', privateKey },
      baseUrl: `http://127.0.0.1:${(web.address() as AddressInfo).port}`, readOnly: false, confirmWrites: 'strong', dryRun: false,
    }, resolveSelection('provisioning:profiles'));
    const client = new Client({ name: 'test', version: '1' }, { capabilities: { elicitation: { form: {} } } });
    client.setRequestHandler('elicitation/create', async (req) => {
      asked.push(req.params.message);
      return action === 'accept' ? { action, content: { confirmation: 'CONFIRM' } } : { action };
    });
    const [ct, st] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(st), client.connect(ct)]);
    const result: any = await client.callTool({ name, arguments: args });
    await client.close();
    await new Promise((r) => web.close(r));
    return { writes, asked, result };
  }
  const args = { bundle_id: 'com.example.app' };

  it('says what happens to the profile, and writes nothing when the user says no', async () => {
    const { writes, asked } = await call('ad_hoc__make_profile', args, 'decline');
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatch(/delete the current profile and create it again, because it leaves out new name/);
    expect(asked[0]).toContain('phone name and new name');
    expect(writes).toEqual([]);
  });

  it('replaces it once the user says yes', async () => {
    const { writes, asked, result } = await call('ad_hoc__make_profile', args, 'accept');
    expect(result.isError, JSON.stringify(result.content)).toBeFalsy();
    expect(asked).toHaveLength(1);
    expect(writes).toEqual(['DELETE /v1/profiles/P1', 'POST /v1/profiles']);
  });

  it('does not run a plan that changed while the user was deciding', async () => {
    const { writes, asked, result } = await call('ad_hoc__make_profile', args, 'accept', undefined, true);
    expect(asked).toHaveLength(1);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('after you approved');
    expect(writes).toEqual([]);
  });

  it('asks nothing when there is nothing to change', async () => {
    const { writes, asked, result } = await call('ad_hoc__make_profile', args, 'accept', DEVICES.slice(0, 2));
    expect(result.content[0].text).toContain('"unchanged"');
    expect([...writes, ...asked]).toEqual([]);
  });
});
