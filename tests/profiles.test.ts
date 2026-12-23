import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  PROFILES,
  CORE_PROFILE,
  defaultSelection,
  resolveProfile,
  resolveSelection,
  operationsFor,
  profilesForOperation,
  subProfileOwning,
  homeForOperation,
  homeForManualTool,
  mergeSpecs,
} from '../src/profiles.js';
import { ToolRegistry, toolNameFor } from '../src/core/registry.js';
import { OPERATIONS } from '../src/generated/operations.js';
import { loadConfig } from '../src/core/config.js';
import { readSharedConfig, writeSharedConfig } from '../src/core/shared-config.js';

describe('profiles', () => {
  it('resolves a known profile and rejects an unknown one', () => {
    expect(resolveProfile('monetization')?.subProfiles.map((s) => s.name)).toContain('subscription');
    expect(resolveProfile('nonsense')).toBeUndefined();
    expect(profilesForOperation('game_center_details.get')).toEqual(['game-center']);
  });

  it('exposes the code-signing profile as "provisioning", not the old name', () => {
    expect(resolveProfile('provisioning')).toBeTruthy();
    expect(profilesForOperation('profiles.create')).toEqual(['provisioning']);
    expect(resolveProfile('account-management')).toBeUndefined(); // renamed, no alias
  });

  it('loads the profile tools, and nothing else — core is its own server', () => {
    const registry = new ToolRegistry({
      operations: operationsFor(resolveSelection('analytics')),
      readOnly: false,
    });
    const names = new Set(registry.listTools().map((t) => t.name));
    expect(names.has('sales_reports__list')).toBe(true);
    expect(names.has('apps__list')).toBe(false); // core
    expect(names.has(toolNameFor({ name: 'game_center_details.get' }))).toBe(false);
    expect(names.has(toolNameFor({ name: 'apps.app_infos.list' }))).toBe(false);
  });

  /**
   * The reason this profile structure exists: `asc-monetization` could not list
   * an app's subscription groups, because the entry point sat in app-info. Now
   * core lists them, next to every profile.
   */
  it('reaches an app\'s subscription groups from core, and each profile its own entry points', () => {
    expect(operationsFor(resolveSelection(CORE_PROFILE))).toContain('apps.subscription_groups.list');
    expect(operationsFor(resolveSelection('marketing'))).toContain('apps.customer_reviews.list');
    expect(operationsFor(resolveSelection('testflight'))).toContain('apps.beta_groups.list');
    expect(operationsFor(resolveSelection('webhooks'))).toContain('apps.webhooks.list');
  });

  it('narrows a profile to some of its sub-profiles', () => {
    const whole = operationsFor(resolveSelection('monetization'));
    const part = operationsFor(resolveSelection('monetization:subscription'));
    expect(part.length).toBeLessThan(whole.length);
    expect(part).toContain('subscriptions.update');
    expect(part).not.toContain('win_back_offers.create');
    // core no longer rides along: it is a server of its own
    expect(part).not.toContain('apps.list');
  });

  it('names the available sub-profiles when one is misspelled', () => {
    expect(() => resolveSelection('monetization:subscriptons')).toThrow(/subscription-win-back/);
    expect(() => resolveSelection('webhooks:anything')).toThrow(/no sub-profiles/);
  });

  it('every profile stays well under the monolith size', () => {
    for (const p of PROFILES) {
      const registry = new ToolRegistry({
        operations: operationsFor(resolveSelection(p.name)),
        readOnly: false,
      });
      expect(registry.size).toBeGreaterThan(0);
      expect(registry.size).toBeLessThan(300);
    }
  });

  it('grows the tool list on demand without restarting', () => {
    const registry = new ToolRegistry({
      operations: operationsFor(resolveSelection('monetization:subscription')),
      readOnly: false,
    });
    const before = registry.size;
    expect(registry.get('win_back_offers__create')).toBeUndefined();

    const winback = resolveProfile('monetization')!.subProfiles.find((s) => s.name === 'subscription-win-back')!;
    const added = registry.loadOperations(winback.operations);

    expect(added).toContain('win_back_offers__create');
    expect(registry.size).toBe(before + added.length);
    expect(registry.get('win_back_offers__create')).toBeTruthy();
    // Loading twice adds nothing and reports nothing.
    expect(registry.loadOperations(winback.operations)).toEqual([]);
  });

  it('refuses to smuggle a write past --read-only when loading late', () => {
    const registry = new ToolRegistry({ operations: [], readOnly: true });
    const writes = OPERATIONS.filter((o) => !o.readOnly).slice(0, 5).map((o) => o.name);
    expect(registry.loadOperations(writes)).toEqual([]);
  });

  it('points at the sibling server when a tool lives elsewhere', async () => {
    const registry = new ToolRegistry({
      operations: operationsFor(resolveSelection('analytics')),
      readOnly: false,
      missingToolHint: (op) =>
        `It is served by the "asc-${profilesForOperation(op.name)[0]}" MCP server.`,
    });
    await expect(
      registry.execute('subscriptions__get', { id: 'x' }, {} as never)
    ).rejects.toThrow(/asc-monetization/);
  });
});

describe('shared config fallback', () => {
  const withDir = (fn: (dir: string) => void) => {
    const dir = mkdtempSync(join(tmpdir(), 'asc-shared-'));
    try { fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
  };

  it('round-trips through write and read', () => {
    withDir((dir) => {
      const env = { ASC_CONFIG_DIR: dir } as NodeJS.ProcessEnv;
      writeSharedConfig({ keyId: 'K1', issuerId: 'I1', vendorNumber: '9' }, env);
      expect(readSharedConfig(env)).toMatchObject({ keyId: 'K1', vendorNumber: '9' });
    });
  });

  it('feeds loadConfig when the environment is empty', () => {
    withDir((dir) => {
      writeFileSync(join(dir, 'config.json'), JSON.stringify({
        keyId: 'SHAREDKEY', issuerId: 'SHAREDISS', privateKeyPath: '/tmp/x.p8',
        vendorNumber: '424242', bundleId: 'com.example.app',
      }));
      const saved = { ...process.env };
      for (const k of Object.keys(process.env)) if (k.startsWith('ASC_')) delete process.env[k];
      process.env.ASC_CONFIG_DIR = dir;
      try {
        const cfg = loadConfig([]);
        expect(cfg.credentials.keyId).toBe('SHAREDKEY');
        expect(cfg.vendorNumber).toBe('424242');
        expect(cfg.storekit?.bundleId).toBe('com.example.app');
      } finally {
        process.env = saved;
      }
    });
  });

  it('lets the environment win outright over the shared file', () => {
    withDir((dir) => {
      writeFileSync(join(dir, 'config.json'), JSON.stringify({
        keyId: 'SHAREDKEY', issuerId: 'SHAREDISS', privateKeyPath: '/tmp/x.p8',
      }));
      const saved = { ...process.env };
      for (const k of Object.keys(process.env)) if (k.startsWith('ASC_')) delete process.env[k];
      Object.assign(process.env, {
        ASC_CONFIG_DIR: dir, ASC_KEY_ID: 'ENVKEY', ASC_ISSUER_ID: 'ENVISS',
        ASC_PRIVATE_KEY_PATH: '/tmp/env.p8',
      });
      try {
        expect(loadConfig([]).credentials.keyId).toBe('ENVKEY');
      } finally {
        process.env = saved;
      }
    });
  });

  it('suggests setup when nothing is configured', () => {
    withDir((dir) => {
      const saved = { ...process.env };
      for (const k of Object.keys(process.env)) if (k.startsWith('ASC_')) delete process.env[k];
      process.env.ASC_CONFIG_DIR = dir; // empty dir: no config.json
      try {
        expect(() => loadConfig([])).toThrow(/setup/);
      } finally {
        process.env = saved;
      }
    });
  });
});

describe('cleanPath (drag-and-drop friendly .p8 entry)', () => {
  it('strips quotes, unescapes spaces, expands ~', async () => {
    const { cleanPath } = await import('../src/setup.js');
    const home = process.env.HOME ?? '';
    expect(cleanPath('  "/a/App Store Connect/k.p8"  ')).toBe('/a/App Store Connect/k.p8');
    expect(cleanPath("'/a/App Store Connect/k.p8'")).toBe('/a/App Store Connect/k.p8');
    expect(cleanPath('/a/App\\ Store\\ Connect/k.p8')).toBe('/a/App Store Connect/k.p8');
    expect(cleanPath('~/Documents/k.p8')).toBe(`${home}/Documents/k.p8`);
    expect(cleanPath('/plain/no-space.p8')).toBe('/plain/no-space.p8');
  });

  it('does not leak a real key id as the example prompt', () => {
    const src = readFileSync(new URL('../src/setup.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/7RDCD6GXG6/);
  });
});

describe('credential format validators (catch paste errors at the prompt)', () => {
  it('accepts real-shaped Key IDs, rejects obvious mistakes', async () => {
    const { isValidKeyId } = await import('../src/setup.js');
    expect(isValidKeyId('ABC123XYZ9')).toBe(true);
    expect(isValidKeyId('  ABC123XYZ9  ')).toBe(true); // trimmed
    expect(isValidKeyId('')).toBe(false);
    expect(isValidKeyId('short')).toBe(false);
    expect(isValidKeyId('has-a-dash-1')).toBe(false);
    expect(isValidKeyId('me@example.com')).toBe(false);
  });

  it('accepts a UUID Issuer ID, rejects malformed ones', async () => {
    const { isValidIssuerId } = await import('../src/setup.js');
    expect(isValidIssuerId('57246e4f-1a2b-4c3d-9e8f-0123456789ab')).toBe(true);
    expect(isValidIssuerId('')).toBe(false);
    expect(isValidIssuerId('57246e4f1a2b4c3d9e8f0123456789ab')).toBe(false); // no dashes
    expect(isValidIssuerId('57246e4f-1a2b-4c3d-9e8f')).toBe(false); // truncated
    expect(isValidIssuerId('ABC123XYZ9')).toBe(false); // a Key ID, not a UUID
  });
});

describe('classifyVerifyError (offline saves, 401 re-prompts)', () => {
  it('treats 401/403 as invalid and everything else as unreachable', async () => {
    const { classifyVerifyError } = await import('../src/setup.js');
    const { AscApiError } = await import('../src/core/errors.js');
    expect(classifyVerifyError(new AscApiError('unauthorized', 401))).toBe('invalid');
    expect(classifyVerifyError(new AscApiError('forbidden', 403))).toBe('invalid');
    expect(classifyVerifyError(new AscApiError('network', 0))).toBe('unreachable'); // offline
    expect(classifyVerifyError(new AscApiError('server', 500))).toBe('unreachable'); // Apple hiccup
    expect(classifyVerifyError(new Error('bad key'))).toBe('invalid'); // token signing failed
  });
});

import { registerCommand } from '../src/profiles.js';
import { PACKAGE } from '../src/clients.js';
import { STOREKIT_TOOLS } from '../src/storekit/index.js';

describe('AI-136 improvements', () => {
  it('registerCommand emits a runnable claude mcp add line', () => {
    // PACKAGE carries @beta on a prerelease, so the line runs the same channel.
    expect(registerCommand('monetization')).toBe(
      `claude mcp add -s user ASC-Monetization -- npx -y ${PACKAGE} monetization`
    );
  });

  it('every StoreKit tool accepts an optional environment override', () => {
    for (const t of STOREKIT_TOOLS) {
      const env = (t.inputSchema.properties as Record<string, any>).environment;
      expect(env?.enum).toEqual(['Production', 'Sandbox']);
    }
    // environment is optional — never forced into required
    for (const t of STOREKIT_TOOLS) {
      expect(t.inputSchema.required ?? []).not.toContain('environment');
    }
  });
});

describe('mergeSpecs', () => {
  it('makes one spec per profile, a bare profile winning over its parts', () => {
    expect(mergeSpecs(['monetization:subscription-offers', 'analytics', 'monetization:subscription-codes,subscription-offers']))
      .toEqual(['monetization:subscription-offers,subscription-codes', 'analytics']);
    expect(mergeSpecs(['monetization:subscription', 'monetization'])).toEqual(['monetization']);
    const all = resolveProfile('testflight')!.subProfiles.map((s) => s.name).join(',');
    expect(mergeSpecs([`testflight:${all}`])).toEqual(['testflight']);
  });
});

describe('indexed profile lookups', () => {
  it('supports subProfileOwning on synthetic defaultSelection() profiles via WeakMap', () => {
    const def = defaultSelection();
    expect(PROFILES.some((p) => p === def.profile)).toBe(false);
    expect(subProfileOwning(def.profile, 'apps.list')).toBe(def.subProfiles[0]);
    // Second call hits the WeakMap cache and returns the same SubProfile.
    expect(subProfileOwning(def.profile, 'apps.list')).toBe(def.subProfiles[0]);
    expect(subProfileOwning(def.profile, 'subscriptions.get')).toBeUndefined();
  });

  it('preserves PROFILES declaration order in profilesForOperation and isolates returned arrays', () => {
    for (const op of OPERATIONS) {
      const expected = PROFILES.filter((p) =>
        p.subProfiles.some((s) => s.operations.includes(op.name))
      ).map((p) => p.name);
      expect(profilesForOperation(op.name)).toEqual(expected);
    }

    const first = profilesForOperation('apps.list');
    expect(first.length).toBeGreaterThan(0);
    first.push('mutated');
    expect(profilesForOperation('apps.list')).not.toContain('mutated');
    expect(profilesForOperation('nonexistent.operation')).toEqual([]);
  });

  it('prefers ownProfile in homeForOperation and homeForManualTool, falling back to PROFILES order', () => {
    expect(homeForOperation('subscriptions.update')).toMatchObject({
      profile: { name: 'monetization' },
      subProfile: { name: 'subscription' },
    });
    expect(homeForOperation('subscriptions.update', 'unknown-profile')).toMatchObject({
      profile: { name: 'monetization' },
      subProfile: { name: 'subscription' },
    });
    expect(homeForOperation('nonexistent.operation')).toBeUndefined();

    // build__wait_for_processing is shared across distribution and testflight.
    expect(homeForManualTool('build__wait_for_processing')?.profile.name).toBe('distribution');
    expect(homeForManualTool('build__wait_for_processing', 'testflight')?.profile.name).toBe('testflight');
    expect(homeForManualTool('build__wait_for_processing', 'unknown-profile')?.profile.name).toBe('distribution');
    expect(homeForManualTool('nonexistent__tool')).toBeUndefined();
  });
});
