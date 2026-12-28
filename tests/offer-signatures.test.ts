/**
 * Offer signatures: made with the In-App Purchase key, never the API key, and
 * checked here the way Apple checks them — with the public half.
 */
import { createPublicKey, generateKeyPairSync, verify } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { createServer } from '../src/server.js';
import { resolveSelection } from '../src/profiles.js';
import { STOREKIT_TOOLS, StoreKitService, storekitDialog, storekitRisk } from '../src/storekit/index.js';
import { loadConfig, type ServerConfig } from '../src/core/config.js';
import { iapKeyProblem, sameAccount, saveCredentials, saveIapKey } from '../src/setup.js';
import { assertUploadPathAllowed } from '../src/tools/screenshots.js';

const p256 = () => generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const API = p256();
const IAP = p256();
const ISSUER = '00000000-0000-0000-0000-000000000000';
const config = (iapKey?: ServerConfig['iapKey']) => ({
  credentials: { keyId: 'APIKEY0000', issuerId: ISSUER, privateKey: API }, iapKey,
  storekit: { bundleId: 'com.example.app', environment: 'Production' }, readOnly: false, confirmWrites: 'off',
}) as ServerConfig;
const KEY = { keyId: 'IAPKEY0000', privateKey: IAP };
const run = (name: string, args: Record<string, unknown>, iapKey: ServerConfig['iapKey'] = KEY) =>
  new StoreKitService(config(iapKey)).execute(name, args) as Promise<any>;
const PROMO = 'storekit__sign_promotional_offer';
const INTRO = 'storekit__sign_introductory_offer';

function openJws(jws: string) {
  const [head, body, signature] = jws.split('.');
  const ok = verify('sha256', Buffer.from(`${head}.${body}`), { key: createPublicKey(IAP), dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64url'));
  return { ok, head: JSON.parse(Buffer.from(head, 'base64url').toString()), body: JSON.parse(Buffer.from(body, 'base64url').toString()) };
}

describe('signing', () => {
  it('signs a promotional offer for one customer', async () => {
    const res = await run(PROMO, { product_id: 'pro.monthly', offer_id: 'back', transaction_id: '42' });
    const jws = openJws(res.compactJWS);
    expect(jws.ok).toBe(true);
    expect(jws.head).toMatchObject({ alg: 'ES256', kid: 'IAPKEY0000' });
    expect(jws.body).toMatchObject({ iss: ISSUER, aud: 'promotional-offer', bid: 'com.example.app', productId: 'pro.monthly', offerIdentifier: 'back', transactionId: '42' });
    expect(res).not.toHaveProperty('note');
    expect(JSON.stringify(res)).not.toContain('PRIVATE KEY');
  });

  it('says when anyone could use the signature', async () => {
    expect((await run(PROMO, { product_id: 'p', offer_id: 'o' })).note).toMatch(/any customer/);
  });

  it('signs the legacy form over the fields Apple lists, in order', async () => {
    const res = await run(PROMO, { product_id: 'p', offer_id: 'o', format: 'legacy', app_account_token: 'ABC-1' });
    const payload = ['com.example.app', 'IAPKEY0000', 'p', 'o', 'abc-1', res.nonce, res.timestamp].join('\u2063');
    expect(verify('sha256', Buffer.from(payload), createPublicKey(IAP), Buffer.from(res.signature, 'base64'))).toBe(true);
    expect(res.nonce).toBe(res.nonce.toLowerCase());
  });

  it('signs introductory eligibility either way, and never guesses it from a string', async () => {
    const args = { product_id: 'p', transaction_id: '42' };
    for (const eligible of [true, false]) {
      const jws = openJws((await run(INTRO, { ...args, eligible })).compactJWS);
      expect(jws.ok).toBe(true);
      expect(jws.body).toMatchObject({ aud: 'introductory-offer-eligibility', allowIntroductoryOffer: eligible, transactionId: '42' });
    }
    await expect(run(INTRO, { ...args, eligible: 'false' })).rejects.toThrow(/true or false/);
    await expect(run(INTRO, { product_id: 'p', eligible: true })).rejects.toThrow(/transaction_id/);
  });

  it('refuses a customer field the chosen format would drop', async () => {
    await expect(run(PROMO, { product_id: 'p', offer_id: 'o', format: 'legacy', transaction_id: '1' })).rejects.toThrow(/app_account_token/);
    await expect(run(PROMO, { product_id: 'p', offer_id: 'o', app_account_token: 'x' })).rejects.toThrow(/transaction_id/);
  });

  it('without the In-App Purchase key it says so, and does not fall back to the API key', async () => {
    const args = { product_id: 'p', offer_id: 'o' };
    await expect(new StoreKitService(config()).execute(PROMO, args)).rejects.toThrow(/No In-App Purchase key.*setup/s);
    await expect(run(PROMO, args, { keyId: 'IAPKEY0000', path: '/nowhere/key.p8' })).rejects.toThrow(/could not be read/);
    await expect(run(PROMO, args, { keyId: 'IAPKEY0000', privateKey: 'junk' })).rejects.toThrow(/not a valid \.p8/);
  });

  it('is a write, takes no environment, and asks in plain words', () => {
    for (const name of [PROMO, INTRO]) {
      const tool = STOREKIT_TOOLS.find((t) => t.name === name)!;
      expect(tool.annotations?.readOnlyHint).toBe(false);
      expect(storekitRisk(name, {})).toBe('revenue');
      expect(tool.inputSchema.properties).not.toHaveProperty('environment');
    }
    expect(storekitDialog(PROMO, { app: 'Demo', product_id: 'p', offer_id: 'back' }, { environment: 'Production' })).toEqual({
      title: 'Sign offer back?', action: 'Sign',
      body: 'Demo\nProduct: p\nNot tied to a customer\n\nYour app can use the signature to apply the discount.',
    });
  });
});

describe('the saved key', () => {
  let dir: string;
  const before = { ...process.env };
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'asc-iap-'));
    for (const k of Object.keys(process.env)) if (k.startsWith('ASC_')) delete process.env[k];
    process.env.ASC_CONFIG_DIR = dir;
  });
  afterEach(() => { process.env = { ...before }; rmSync(dir, { recursive: true, force: true }); });
  const quiet = () => {};
  const saved = () => JSON.parse(readFileSync(join(dir, 'config.json'), 'utf8'));

  it.skipIf(process.platform === 'darwin')('stays when the API key changes in the same account, and goes with another account', () => {
    saveCredentials({ keyId: 'APIKEY0000', issuerId: ISSUER }, API, undefined, quiet);
    saveIapKey('IAPKEY0000', IAP, undefined, quiet);
    expect(loadConfig([]).iapKey).toMatchObject({ keyId: 'IAPKEY0000', path: join(dir, 'SubscriptionKey_IAPKEY0000.p8') });
    expect(readFileSync(join(dir, 'config.json'), 'utf8')).not.toContain('PRIVATE KEY');
    saveCredentials({ keyId: 'APIKEY0001', issuerId: ISSUER }, API, undefined, quiet);
    expect(saved().iapKeyId).toBe('IAPKEY0000');
    const lines: string[] = [];
    saveCredentials({ keyId: 'APIKEY0002', issuerId: ISSUER.replace(/0$/, '1') }, API, undefined, (l) => lines.push(l));
    expect(lines.join()).toMatch(/IAPKEY0000 belongs to the previous account/);
    expect(saved()).not.toHaveProperty('iapKeyId');
  });

  it('is ignored when the environment names another account', () => {
    writeFileSync(join(dir, 'config.json'), JSON.stringify({ keyId: 'a', issuerId: 'b', iapKeyId: 'IAPKEY0000', iapPrivateKeyPath: '/x' }));
    Object.assign(process.env, { ASC_KEY_ID: 'E', ASC_ISSUER_ID: 'E', ASC_PRIVATE_KEY: API });
    expect(loadConfig([]).iapKey).toBeUndefined();
    Object.assign(process.env, { ASC_IAP_KEY_ID: 'IAPKEY0009', ASC_IAP_PRIVATE_KEY: IAP });
    expect(loadConfig([]).iapKey).toMatchObject({ keyId: 'IAPKEY0009' });
  });

  it('a server run from the environment points at the environment, and names a missing ID', async () => {
    Object.assign(process.env, { ASC_KEY_ID: 'E', ASC_ISSUER_ID: 'E', ASC_PRIVATE_KEY: API, ASC_BUNDLE_ID: 'b' });
    const sign = () => new StoreKitService(loadConfig([])).execute(PROMO, { product_id: 'p', offer_id: 'o' });
    await expect(sign()).rejects.toThrow(/set ASC_IAP_KEY_ID and ASC_IAP_PRIVATE_KEY_PATH/);
    process.env.ASC_IAP_PRIVATE_KEY = IAP;
    await expect(sign()).rejects.toThrow(/ASC_IAP_KEY_ID is missing/);
  });

  it('the account match ignores the case of the Issuer ID', () => {
    expect(sameAccount('57246E4F-1a2b', '57246e4f-1A2B')).toBe(true);
  });

  it('is never uploaded', async () => {
    const path = join(tmpdir(), 'SubscriptionKey_X.p8');
    await expect(assertUploadPathAllowed(path, { iapKeyPath: path })).rejects.toThrow(/private key/);
  });

  it('setup refuses the API key and files that are not keys', () => {
    expect(iapKeyProblem('IAPKEY0000', IAP, { keyId: 'APIKEY0000', pem: API })).toBeUndefined();
    // The right ID with the wrong file: the ID alone would let it through.
    expect(iapKeyProblem('IAPKEY0000', API, { keyId: 'APIKEY0000', pem: API })).toMatch(/different key/);
    expect(iapKeyProblem('APIKEY0000', IAP, { keyId: 'APIKEY0000' })).toMatch(/different key/);
    expect(iapKeyProblem('IAPKEY0000', '-----BEGIN PRIVATE KEY-----\nx', { keyId: 'APIKEY0000' })).toMatch(/doesn't look like/);
    expect(iapKeyProblem('x', IAP)).toMatch(/8–12/);
  });
});

it('the prompt says signing sends nothing to Apple', async () => {
  const server = createServer({ ...config(KEY), confirmWrites: 'strong' }, resolveSelection('monetization:transactions'));
  const client = new Client({ name: 'test', version: '1' }, { capabilities: { elicitation: { form: {} } } });
  let asked = '';
  client.setRequestHandler('elicitation/create', async (req) => { asked = req.params.message; return { action: 'decline' }; });
  const [ct, st] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(st), client.connect(ct)]);
  await client.callTool({ name: PROMO, arguments: { product_id: 'p', offer_id: 'o' } });
  await client.close();
  expect(asked).toMatch(/nothing is sent to Apple/);
  expect(asked).not.toMatch(/POST/);
});
