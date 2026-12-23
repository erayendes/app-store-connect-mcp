/**
 * sales_reports.list / finance_reports.list return Apple's response as a
 * gzipped TSV; the HTTP layer already turns that into an opaque
 * `{ contentType, base64 }` blob (src/core/http.ts). This suite covers the
 * runtime augmentation that lets a caller ask for `parse: true` and get
 * structured rows back instead — both the standalone module
 * (src/core/report-parsing.ts, testable with no HTTP and no registry) and its
 * wiring into ToolRegistry (src/core/registry.ts).
 *
 * No network, no Apple: every fixture is a TSV built and gzipped in-test.
 */
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { OPERATIONS } from '../src/generated/operations.js';
import { ToolRegistry, toMcpTool, toolNameFor } from '../src/core/registry.js';
import {
  augmentReportTableTool,
  maybeParseReportTable,
  parseGzippedTsv,
  REPORT_TABLE_OPERATIONS,
} from '../src/core/report-parsing.js';

const REPORT_OPS = [...REPORT_TABLE_OPERATIONS];

function gzipTsv(headers: string[], rows: string[][]): string {
  const lines = [headers.join('\t'), ...rows.map((r) => r.join('\t'))];
  const tsv = lines.join('\n') + '\n';
  return gzipSync(Buffer.from(tsv, 'utf-8')).toString('base64');
}

const SAMPLE_HEADERS = ['SKU', 'Units', 'Proceeds'];
const SAMPLE_ROWS: string[][] = [
  ['com.example.app.pro', '10', '9.99'],
  ['com.example.app.basic', '5', '4.99'],
  ['com.example.app.pro', '2', '9.99'],
];

const BLOB = {
  contentType: 'application/a-gzip',
  base64: gzipTsv(SAMPLE_HEADERS, SAMPLE_ROWS),
};

describe('report-parsing module (isolation, no HTTP/registry)', () => {
  it('knows about both report tools', () => {
    expect(REPORT_TABLE_OPERATIONS.has('sales_reports.list')).toBe(true);
    expect(REPORT_TABLE_OPERATIONS.has('finance_reports.list')).toBe(true);
  });

  describe('augmentReportTableTool', () => {
    it.each(REPORT_OPS)('adds parse and max_rows to %s', (opName) => {
      const op = OPERATIONS.find((o) => o.name === opName)!;
      const tool = toMcpTool(op);
      expect(tool.inputSchema.properties.parse).toMatchObject({ type: 'boolean' });
      expect(tool.inputSchema.properties.max_rows).toMatchObject({ type: 'number' });
      // Neither is required — parse defaults to false.
      expect(tool.inputSchema.required ?? []).not.toContain('parse');
      expect(tool.inputSchema.required ?? []).not.toContain('max_rows');
    });

    it('leaves an unrelated tool untouched', () => {
      const op = OPERATIONS.find((o) => o.name === 'apps.list')!;
      const before = toMcpTool(op);
      const after = augmentReportTableTool(before, op.name);
      expect(after).toEqual(before);
      expect(after.inputSchema.properties).not.toHaveProperty('parse');
      expect(after.inputSchema.properties).not.toHaveProperty('max_rows');
    });
  });

  describe('maybeParseReportTable', () => {
    it.each(REPORT_OPS)('passes the blob through byte-for-byte when parse is absent (%s)', async (opName) => {
      const result = await maybeParseReportTable(opName, {}, BLOB);
      expect(result).toEqual(BLOB);
    });

    it.each(REPORT_OPS)('passes the blob through byte-for-byte when parse is explicitly false (%s)', async (opName) => {
      const result = await maybeParseReportTable(opName, { parse: false }, BLOB);
      expect(result).toEqual(BLOB);
    });

    it('is a no-op for an operation it does not own, even with parse: true', async () => {
      const result = await maybeParseReportTable('apps.list', { parse: true }, BLOB);
      expect(result).toEqual(BLOB);
    });

    it.each(REPORT_OPS)('decodes headers and rows when parse is true (%s)', async (opName) => {
      const result = (await maybeParseReportTable(opName, { parse: true }, BLOB)) as any;
      expect(result.headers).toEqual(SAMPLE_HEADERS);
      expect(result.totalRows).toBe(3);
      expect(result.truncated).toBe(false);
      expect(result.rows).toEqual([
        { SKU: 'com.example.app.pro', Units: '10', Proceeds: '9.99' },
        { SKU: 'com.example.app.basic', Units: '5', Proceeds: '4.99' },
        { SKU: 'com.example.app.pro', Units: '2', Proceeds: '9.99' },
      ]);
      // Not the raw blob shape.
      expect(result.base64).toBeUndefined();
    });

    it('defaults max_rows to 200 and reports truncation past it', async () => {
      const headers = ['SKU', 'Units'];
      const rows = Array.from({ length: 250 }, (_, i) => [`sku-${i}`, String(i)]);
      const blob = { contentType: 'application/a-gzip', base64: gzipTsv(headers, rows) };

      const result = (await maybeParseReportTable('sales_reports.list', { parse: true }, blob)) as any;
      expect(result.totalRows).toBe(250);
      expect(result.rows).toHaveLength(200);
      expect(result.truncated).toBe(true);
    });

    it('honors a caller-supplied max_rows', async () => {
      const headers = ['SKU'];
      const rows = Array.from({ length: 10 }, (_, i) => [`sku-${i}`]);
      const blob = { contentType: 'application/a-gzip', base64: gzipTsv(headers, rows) };

      const result = (await maybeParseReportTable(
        'finance_reports.list',
        { parse: true, max_rows: 3 },
        blob
      )) as any;
      expect(result.totalRows).toBe(10);
      expect(result.rows).toHaveLength(3);
      expect(result.truncated).toBe(true);
      expect(result.rows.map((r: any) => r.SKU)).toEqual(['sku-0', 'sku-1', 'sku-2']);
    });

    it('does not report truncation when every row fits', async () => {
      const result = (await maybeParseReportTable(
        'sales_reports.list',
        { parse: true, max_rows: 1000 },
        BLOB
      )) as any;
      expect(result.truncated).toBe(false);
      expect(result.totalRows).toBe(3);
    });

    it('clamps max_rows to the hard cap of 1000', async () => {
      const headers = ['SKU'];
      const rows = Array.from({ length: 1500 }, (_, i) => [`sku-${i}`]);
      const blob = { contentType: 'application/a-gzip', base64: gzipTsv(headers, rows) };

      const result = (await maybeParseReportTable(
        'sales_reports.list',
        { parse: true, max_rows: 999_999 },
        blob
      )) as any;
      expect(result.rows).toHaveLength(1000);
      expect(result.totalRows).toBe(1500);
      expect(result.truncated).toBe(true);
    });

    it('falls back to a blob + parseError on corrupt gzip instead of throwing', async () => {
      const notGzip = { contentType: 'application/a-gzip', base64: Buffer.from('not actually gzip').toString('base64') };
      const result = (await maybeParseReportTable('sales_reports.list', { parse: true }, notGzip)) as any;

      await expect(maybeParseReportTable('sales_reports.list', { parse: true }, notGzip)).resolves.toMatchObject({
        base64: notGzip.base64,
        contentType: notGzip.contentType,
      });
      expect(result.parseError).toMatch(/gunzip|decode/i);
      // The original data is never lost.
      expect(result.base64).toBe(notGzip.base64);
      expect(result.contentType).toBe(notGzip.contentType);
      expect(result.headers).toBeUndefined();
    });

    it('passes an unexpected result shape through untouched (e.g. no base64 field)', async () => {
      const weird = { data: [] };
      const result = await maybeParseReportTable('sales_reports.list', { parse: true }, weird);
      expect(result).toEqual(weird);
    });

    it('reuses a pre-decompressed Buffer without gunzipping base64 again', async () => {
      const rawTsv = Buffer.from('SKU\tUnits\ncom.example.app\t42\n', 'utf-8');
      // Deliberately invalid base64 gzip: succeeds only if decompressed is reused.
      const blobWithUnreadableBase64 = { contentType: 'application/a-gzip', base64: 'not-gzip' };

      const result = (await maybeParseReportTable(
        'sales_reports.list',
        { parse: true },
        blobWithUnreadableBase64,
        rawTsv
      )) as any;

      expect(result).toEqual({
        headers: ['SKU', 'Units'],
        rows: [{ SKU: 'com.example.app', Units: '42' }],
        totalRows: 1,
        truncated: false,
      });
    });

    it('strips a leading UTF-8 BOM and handles CRLF, CR, blank lines, and missing trailing columns', async () => {
      const rawTsv =
        '\uFEFF\r\n' +
        'SKU\tUnits\tProceeds\r\n' +
        'sku-1\t10\t9.99\r' +
        '\r\n' +
        'sku-2\t5\n' +
        '\n' +
        'sku-3\t1\t0.99\r\n\r\n';
      const blob = {
        contentType: 'application/a-gzip',
        base64: gzipSync(Buffer.from(rawTsv, 'utf-8')).toString('base64'),
      };

      const result = (await maybeParseReportTable(
        'sales_reports.list',
        { parse: true, max_rows: 2 },
        blob
      )) as any;

      expect(result).toEqual({
        headers: ['SKU', 'Units', 'Proceeds'],
        rows: [
          { SKU: 'sku-1', Units: '10', Proceeds: '9.99' },
          { SKU: 'sku-2', Units: '5', Proceeds: '' },
        ],
        totalRows: 3,
        truncated: true,
      });
    });

    it('handles empty and header-only TSV payloads', async () => {
      const empty = await parseGzippedTsv(gzipSync(Buffer.from('\uFEFF\r\n\n', 'utf-8')));
      expect(empty).toEqual({ headers: [], rows: [], totalRows: 0, truncated: false });

      const headerOnly = await parseGzippedTsv(gzipSync(Buffer.from('SKU\tUnits\r\n', 'utf-8')));
      expect(headerOnly).toEqual({ headers: ['SKU', 'Units'], rows: [], totalRows: 0, truncated: false });
    });
  });
});

describe('report-table tools wired into ToolRegistry', () => {
  // A finished period is cached; each test answers with its own body, so each gets its own cache.
  beforeEach(() => { process.env.ASC_STATE_DIR = mkdtempSync(join(tmpdir(), 'report-')); });

  const REQUIRED_ARGS: Record<string, Record<string, string>> = {
    'sales_reports.list': {
      filter_vendorNumber: '123456',
      filter_reportType: 'SALES',
      filter_reportSubType: 'SUMMARY',
      filter_frequency: 'DAILY',
    },
    'finance_reports.list': {
      filter_vendorNumber: '123456',
      filter_reportType: 'FINANCIAL',
      filter_regionCode: 'WW',
      filter_reportDate: '2024-01',
    },
  };

  it.each(REPORT_OPS)('exposes parse/max_rows in the listed tool schema for %s', (opName) => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const tool = registry.listTools().find((t) => t.name === toolNameFor({ name: opName }))!;
    expect(tool).toBeDefined();
    expect(tool.inputSchema.properties).toHaveProperty('parse');
    expect(tool.inputSchema.properties).toHaveProperty('max_rows');
  });

  it.each(REPORT_OPS)('default (parse omitted) returns the blob unchanged for %s', async (opName) => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const http = { request: () => Promise.resolve({ ...BLOB }) };

    const result = await registry.execute(toolNameFor({ name: opName }), REQUIRED_ARGS[opName], http as never);
    expect(result).toEqual(BLOB);
  });

  it.each(REPORT_OPS)('parse: true returns structured rows for %s', async (opName) => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const http = { request: () => Promise.resolve({ ...BLOB }) };

    const result = (await registry.execute(
      toolNameFor({ name: opName }),
      { ...REQUIRED_ARGS[opName], parse: true },
      http as never
    )) as any;

    expect(result.headers).toEqual(SAMPLE_HEADERS);
    expect(result.totalRows).toBe(3);
    expect(result.truncated).toBe(false);
    expect(result.rows[0]).toEqual({ SKU: 'com.example.app.pro', Units: '10', Proceeds: '9.99' });
  });

  it('does not reject parse/max_rows as unknown parameters', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const http = { request: () => Promise.resolve({ ...BLOB }) };

    await expect(
      registry.execute(
        toolNameFor({ name: 'sales_reports.list' }),
        { ...REQUIRED_ARGS['sales_reports.list'], parse: true, max_rows: 50 },
        http as never
      )
    ).resolves.not.toThrow();
  });

  it('still rejects a genuinely unknown parameter on a report tool', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const http = { request: () => Promise.resolve({ ...BLOB }) };

    await expect(
      registry.execute(
        toolNameFor({ name: 'sales_reports.list' }),
        { ...REQUIRED_ARGS['sales_reports.list'], not_a_real_param: 'x' },
        http as never
      )
    ).rejects.toThrow(/Unknown parameter/);
  });

  it('surfaces a corrupt gzip as blob + parseError through the registry too', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const corrupt = { contentType: 'application/a-gzip', base64: Buffer.from('nope').toString('base64') };
    const http = { request: () => Promise.resolve(corrupt) };

    const result = (await registry.execute(
      toolNameFor({ name: 'finance_reports.list' }),
      { ...REQUIRED_ARGS['finance_reports.list'], parse: true },
      http as never
    )) as any;

    expect(result.parseError).toBeDefined();
    expect(result.base64).toBe(corrupt.base64);
  });

  it('serves a finished period from cache on the second read and still parses cleanly', async () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const request = vi.fn(() => Promise.resolve({ ...BLOB }));
    const http = { request };
    const args = { ...REQUIRED_ARGS['finance_reports.list'], parse: true };

    const first = (await registry.execute(toolNameFor({ name: 'finance_reports.list' }), args, http as never)) as any;
    const second = (await registry.execute(toolNameFor({ name: 'finance_reports.list' }), args, http as never)) as any;

    expect(request).toHaveBeenCalledTimes(1);
    expect(first).toEqual(second);
    expect(first.totalRows).toBe(3);
  });

  it('still parses cleanly on cache miss when report cache disk I/O fails', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'report-ro-'));
    const blockingFile = join(dir, 'not-a-dir');
    writeFileSync(blockingFile, 'occupied');
    process.env.ASC_STATE_DIR = blockingFile;

    const registry = new ToolRegistry({ operations: OPERATIONS.map((o) => o.name), readOnly: true });
    const http = { request: () => Promise.resolve({ ...BLOB }) };

    const result = (await registry.execute(
      toolNameFor({ name: 'finance_reports.list' }),
      { ...REQUIRED_ARGS['finance_reports.list'], parse: true },
      http as never
    )) as any;

    expect(result.headers).toEqual(SAMPLE_HEADERS);
    expect(result.totalRows).toBe(3);
    expect(result.parseError).toBeUndefined();
  });

  it('an unrelated tool never gains parse/max_rows in its schema', () => {
    const registry = new ToolRegistry({ operations: OPERATIONS.filter((o) => o.domain === 'apps').map((o) => o.name), readOnly: false });
    const tool = registry.listTools().find((t) => t.name === 'apps__list')!;
    expect(tool.inputSchema.properties).not.toHaveProperty('parse');
    expect(tool.inputSchema.properties).not.toHaveProperty('max_rows');
  });
});
