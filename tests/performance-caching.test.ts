/**
 * Regression tests for registry schema memoization, server tool-list caching,
 * dynamic cache invalidation, and single/double-pass JSON response serialization.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { generateKeyPairSync } from 'node:crypto';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { createServer, servedToolCount } from '../src/server.js';
import { ToolRegistry, toolNameFor } from '../src/core/registry.js';
import { resolveSelection } from '../src/profiles.js';
import { StoreKitService } from '../src/storekit/index.js';
import type { ServerConfig } from '../src/core/config.js';
import * as telemetry from '../src/telemetry.js';

const privateKey = generateKeyPairSync('ec', {
  namedCurve: 'P-256',
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
}).privateKey;

const baseConfig: ServerConfig = {
  credentials: { keyId: 'TESTKEY123', issuerId: 'issuer', privateKey },
  readOnly: false,
  confirmWrites: 'off',
  dryRun: false,
};

async function connect(spec: string, extraConfig: Partial<ServerConfig> = {}) {
  const server = createServer({ ...baseConfig, ...extraConfig }, resolveSelection(spec));
  const [ct, st] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'perf-test', version: '0' }, { capabilities: {} });
  await Promise.all([server.connect(st), client.connect(ct)]);
  return { client, server };
}

/** Counts pretty-printed `JSON.stringify(value, null, 2)` calls. */
function countPrettyStringify(spy: ReturnType<typeof vi.spyOn>): number {
  return spy.mock.calls.filter((args) => args[1] === null && args[2] === 2).length;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete process.env.ASC_MAX_RESPONSE_CHARS;
});

describe('ToolRegistry.listTools() memoization', () => {
  it('reuses cached definitions across calls and isolates returned arrays', () => {
    const registry = new ToolRegistry({
      operations: ['apps.list', 'apps.get'],
      readOnly: false,
    });

    const first = registry.listTools();
    const second = registry.listTools();

    expect(first).not.toBe(second); // shallow copy prevents cross-call corruption
    expect(first).toHaveLength(2);
    expect(second[0]).toBe(first[0]);
    expect(second[1]).toBe(first[1]);

    // Mutating the returned array must not corrupt subsequent calls.
    first.pop();
    expect(registry.listTools()).toHaveLength(2);
  });

  it('invalidates the cache when loadOperations adds a new operation and keeps it when nothing is added', () => {
    const registry = new ToolRegistry({
      operations: ['apps.list'],
      readOnly: false,
    });

    const initial = registry.listTools();
    expect(initial.map((t) => t.name)).toEqual(['apps__list']);

    // Already-loaded operation should not invalidate the cache.
    expect(registry.loadOperations(['apps.list'])).toEqual([]);
    const afterNoop = registry.listTools();
    expect(afterNoop[0]).toBe(initial[0]);

    // Adding a new operation invalidates the cache immediately.
    const expectedName = toolNameFor({ name: 'territories.list' });
    const added = registry.loadOperations(['territories.list']);
    expect(added).toEqual([expectedName]);
    const afterLoad = registry.listTools();
    expect(afterLoad.map((t) => t.name)).toEqual(['apps__list', expectedName]);
  });
});

describe('createServer() served tool caching and invalidation', () => {
  it('refreshes servedTools, servedToolCount, prompts/list, and telemetry classification after dynamic asc__call load', async () => {
    const trackSpy = vi.spyOn(telemetry, 'track');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ data: { type: 'appPriceSchedules', id: 'p1' } }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          })
        )
      )
    );

    const { client, server } = await connect('monetization:subscription');
    const targetTool = toolNameFor({ name: 'apps.app_price_schedule.get' });

    const beforeNames = (await client.listTools()).tools.map((t) => t.name);
    const beforeCount = servedToolCount(server);
    expect(beforeNames).not.toContain(targetTool);

    // Unknown tool reports 'unknown' in telemetry.
    await client.callTool({ name: 'nonexistent__tool', arguments: {} });
    const unknownEvent = trackSpy.mock.calls.find(
      ([event, props]) => event === 'tool_called' && (props as any)?.ok === false
    );
    expect((unknownEvent?.[1] as any)?.tool).toBe('unknown');

    // Dynamically load and invoke an unloaded read-only operation via asc__call.
    const res: any = await client.callTool({
      name: 'asc__call',
      arguments: { tool: targetTool, arguments: { id: '123' } },
    });
    expect(res.isError).not.toBe(true);

    // Cached servedTools, servedToolCount, and prompts/list reflect the newly loaded tool immediately.
    const afterNames = (await client.listTools()).tools.map((t) => t.name);
    expect(afterNames).toContain(targetTool);
    expect(servedToolCount(server)).toBe(beforeCount + 1);
    expect(Array.isArray((await client.listPrompts()).prompts)).toBe(true);

    // Calling the newly loaded tool directly is recognized by reportCall's cached servedToolNames.
    trackSpy.mockClear();
    await client.callTool({ name: targetTool, arguments: { id: '123' } });
    const knownEvent = trackSpy.mock.calls.find(([event]) => event === 'tool_called');
    expect((knownEvent?.[1] as any)?.tool).toBe(targetTool);
  });

  it('does not rebuild ToolRegistry.listTools() on repeated tools/call invocations', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(
        () =>
          new Response(JSON.stringify({ data: [{ type: 'territories', id: 'USA' }] }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          })
      )
    );

    const { client } = await connect('general');
    // Prime the servedTools cache once.
    await client.listTools();

    const listSpy = vi.spyOn(ToolRegistry.prototype, 'listTools');
    await client.callTool({ name: 'territories__list', arguments: {} });
    await client.callTool({ name: 'territories__list', arguments: {} });
    await client.callTool({ name: 'territories__list', arguments: {} });

    expect(listSpy).not.toHaveBeenCalled();
  });
});

describe('response serialization pass counts', () => {
  it('serializes an under-cap generated tool response once', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ data: [{ type: 'territories', id: 'USA' }] }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      )
    );

    const { client } = await connect('general');
    const stringifySpy = vi.spyOn(JSON, 'stringify');

    const res: any = await client.callTool({ name: 'territories__list', arguments: {} });

    expect(res.isError).not.toBe(true);
    expect(res.content).toHaveLength(1);
    expect(countPrettyStringify(stringifySpy)).toBe(1);
  });

  it('serializes a row-truncated generated tool response twice and preserves resource output', async () => {
    process.env.ASC_MAX_RESPONSE_CHARS = '4000';
    const payload = {
      data: Array.from({ length: 400 }, (_, i) => ({
        type: 'territories',
        id: `T${i}`,
        attributes: { currency: 'USD', name: `Territory number ${i} `.repeat(20) },
      })),
    };
    const expectedFullText = JSON.stringify(payload, null, 2);
    const expectedKb = Math.round(expectedFullText.length / 1024);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(payload), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      )
    );

    const { client } = await connect('general');
    const stringifySpy = vi.spyOn(JSON, 'stringify');

    const res: any = await client.callTool({ name: 'territories__list', arguments: {} });

    expect(res.isError).not.toBe(true);
    expect(countPrettyStringify(stringifySpy)).toBe(2);

    const link = res.content.find((c: any) => c.type === 'resource_link');
    expect(link).toBeDefined();
    expect(res.content[0].text).toContain(`The complete response (${expectedKb} KB) is kept as MCP resource ${link.uri}.`);

    const read: any = await client.readResource({ uri: link.uri });
    expect(read.contents[0].text).toBe(expectedFullText);
  });

  it('bypasses truncation and skips resource storage when ASC_MAX_RESPONSE_CHARS=0', async () => {
    process.env.ASC_MAX_RESPONSE_CHARS = '0';
    const payload = {
      data: Array.from({ length: 100 }, (_, i) => ({
        type: 'territories',
        id: `T${i}`,
        attributes: { currency: 'USD', name: `Territory number ${i} `.repeat(20) },
      })),
    };
    const expectedFullText = JSON.stringify(payload, null, 2);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(payload), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      )
    );

    const { client } = await connect('general');
    const stringifySpy = vi.spyOn(JSON, 'stringify');

    const res: any = await client.callTool({ name: 'territories__list', arguments: {} });

    expect(res.isError).not.toBe(true);
    expect(res.content).toHaveLength(1);
    expect(res.content[0].text).toBe(expectedFullText);
    expect(countPrettyStringify(stringifySpy)).toBe(1);
    expect((await client.listResources()).resources).toHaveLength(0);
  });

  it('serializes an under-cap macro tool response once', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (String(url).includes('/v1/apps')) {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                data: [
                  {
                    type: 'apps',
                    id: '123',
                    attributes: { name: 'Demo', bundleId: 'com.example.demo' },
                  },
                ],
              }),
              { status: 200, headers: { 'content-type': 'application/json' } }
            )
          );
        }
        return Promise.resolve(
          new Response(JSON.stringify({ data: [] }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          })
        );
      })
    );

    const { client } = await connect('core');
    const stringifySpy = vi.spyOn(JSON, 'stringify');

    const res: any = await client.callTool({ name: 'asc__account_status', arguments: {} });

    expect(res.isError).not.toBe(true);
    expect(countPrettyStringify(stringifySpy)).toBe(1);
  });

  it('serializes an under-cap StoreKit tool response once', async () => {
    vi.spyOn(StoreKitService.prototype, 'execute').mockResolvedValue({
      transactionId: '1000000000000001',
      productId: 'com.example.pro.monthly',
    });

    const { client } = await connect('monetization:transactions', {
      storekit: { bundleId: 'com.example.demo', environment: 'Sandbox' },
    });
    const stringifySpy = vi.spyOn(JSON, 'stringify');

    const res: any = await client.callTool({
      name: 'storekit__get_transaction_info',
      arguments: { transaction_id: '1000000000000001' },
    });

    expect(res.isError).not.toBe(true);
    expect(countPrettyStringify(stringifySpy)).toBe(1);
  });
});
