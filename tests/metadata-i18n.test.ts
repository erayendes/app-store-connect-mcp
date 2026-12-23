/**
 * The rule these three tools exist to hold: nothing writes on its own
 * judgement.
 *
 * The reason is ASO rather than caution. The keyword field is a search-ranking
 * input, and the right Turkish keywords are not a translation of the right
 * English ones — they are what Turkish users type. A tool that renders English
 * keywords into Turkish and writes them has replaced a ranking decision with a
 * language exercise, and nobody finds out until the installs do not arrive.
 *
 * So the tests that matter here are the refusals: the audit reports and stops,
 * the draft will not guess which languages to touch, and the write takes its
 * values from the user's file rather than from anything a model produced.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import {
  METADATA_I18N_TOOLS,
  METADATA_I18N_WRITE_TOOLS,
  executeMetadataI18nTool,
  parseDelimited,
} from '../src/tools/metadata-i18n.js';
import { AscApiError } from '../src/core/errors.js';
import { ASK_BY_DEFAULT } from '../src/core/risk.js';
import { createServer } from '../src/server.js';
import { resolveSelection } from '../src/profiles.js';
import type { ServerConfig } from '../src/core/config.js';

const LOCALES = [
  { id: 'l-en', locale: 'en-US', description: 'An app.', keywords: 'quran,islam', whatsNew: 'Fixes.' },
  { id: 'l-tr', locale: 'tr', description: '', keywords: 'kuran', whatsNew: 'Düzeltmeler.' },
];

function fakeHttp(overrides: { locales?: typeof LOCALES } = {}) {
  const calls: Array<{ method: string; path: string; body?: unknown }> = [];
  const rows = overrides.locales ?? LOCALES;
  const get = async (path: string) => {
    if (path === '/v1/apps') {
      return { data: [{ id: '663', attributes: { name: 'Ask Quran', bundleId: 'com.milowda.askquranai' } }] };
    }
    if (path.includes('/appStoreVersionLocalizations')) {
      return { data: rows.map((l) => ({ id: l.id, attributes: l })) };
    }
    if (path.includes('/appStoreVersions')) {
      return { data: [{ id: 'v-320', attributes: { versionString: '3.2.0', appStoreState: 'PREPARE_FOR_SUBMISSION' } }] };
    }
    return { data: [] };
  };
  const request = async (method: string, path: string, opts?: { body?: unknown }) => {
    calls.push({ method, path, body: opts?.body });
    return { data: {} };
  };
  return { calls, http: { get, request } as never };
}

const run = (name: string, args: Record<string, unknown>, http: never, dryRun = false) =>
  executeMetadataI18nTool(name, args, { http, dryRun }) as Promise<any>;

describe('metadata_ai__audit_localizations', () => {
  it('reports the gap and tells the model not to close it', async () => {
    const { http, calls } = fakeHttp();
    const res = await run('metadata_ai__audit_localizations', { app: 'Ask Quran' }, http);

    expect(res.structuredContent.findings).toContainEqual({
      locale: 'tr',
      field: 'description',
      problem: 'empty here, filled in elsewhere',
    });
    // The instruction is the guarantee. A report that ends "shall I fill these
    // in?" is how an audit turns into a write.
    expect(res.content[0].text).toContain('Do not offer to fill anything in');
    expect(calls).toEqual([]);
  });

  it('says nothing about a field no language uses', async () => {
    // promotionalText is empty everywhere, which is a decision. Flagging it on
    // every locale every run is how a report gets ignored.
    const { http } = fakeHttp();
    const res = await run('metadata_ai__audit_localizations', { app: 'Ask Quran' }, http);
    expect(res.structuredContent.fieldsInUse).not.toContain('promotionalText');
    expect(res.structuredContent.findings.map((f: any) => f.field)).not.toContain('promotionalText');
  });

  it('catches a value Apple would reject', async () => {
    const { http } = fakeHttp({
      locales: [{ ...LOCALES[0], keywords: 'x'.repeat(101) }, LOCALES[1]],
    });
    const res = await run('metadata_ai__audit_localizations', { app: 'Ask Quran' }, http);
    expect(res.structuredContent.findings.map((f: any) => f.problem).join()).toContain('101 characters');
  });
});

describe('metadata_ai__draft_translation', () => {
  it('refuses to guess which languages to draft', async () => {
    const { http } = fakeHttp();
    await expect(
      run('metadata_ai__draft_translation', { app: 'Ask Quran', from_locale: 'en-US', to_locales: [] }, http)
    ).rejects.toThrow(/never inferred/i);
  });

  it('returns a draft and says it wrote nothing', async () => {
    const { http, calls } = fakeHttp();
    const res = await run(
      'metadata_ai__draft_translation',
      { app: 'Ask Quran', from_locale: 'en-US', to_locales: ['tr'] },
      http
    );
    expect(res.structuredContent.source.description).toBe('An app.');
    // What the target already has, so a draft can say "replacing" rather than
    // "filling in" — the difference between the two is whether someone's work
    // is about to be overwritten.
    expect(res.structuredContent.existing.tr).toBeDefined();
    expect(res.content[0].text).toContain('Do not write them');
    expect(calls).toEqual([]);
  });

  it('says a keyword translation is a starting point, not an answer', async () => {
    const { http } = fakeHttp();
    const res = await run(
      'metadata_ai__draft_translation',
      { app: 'Ask Quran', from_locale: 'en-US', to_locales: ['tr'], fields: ['keywords'] },
      http
    );
    expect(res.content[0].text).toContain('search-ranking input');
  });
});

describe('metadata_ai__apply_localizations', () => {
  const withFile = (contents: string, name = 'meta.csv') => {
    const path = join(mkdtempSync(join(tmpdir(), 'heimdall-i18n-')), name);
    writeFileSync(path, contents, 'utf8');
    return path;
  };

  it('writes the file’s values verbatim', async () => {
    const { http, calls } = fakeHttp();
    const file = withFile('locale,keywords\ntr,"kuran, namaz, dua"\n');
    const res = await run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: file }, http);

    expect(calls).toHaveLength(1);
    expect(calls[0].method).toBe('PATCH');
    expect((calls[0].body as any).data.attributes.keywords).toBe('kuran, namaz, dua');
    expect(res.applied).toEqual([{ locale: 'tr', fields: ['keywords'] }]);
  });

  it('sends nothing at all when one locale is over the limit', async () => {
    // A 409 on the eleventh locale leaves ten already written and no way to
    // tell from the error which ones landed.
    const { http, calls } = fakeHttp();
    const file = withFile(`locale,keywords\nen-US,short\ntr,${'x'.repeat(101)}\n`);
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: file }, http)
    ).rejects.toThrow(/over Apple's limit of 100/);
    expect(calls).toEqual([]);
  });

  it('names a locale that does not exist rather than creating it', async () => {
    const { http, calls } = fakeHttp();
    const file = withFile('locale,description\nde-DE,Eine App.\n');
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: file }, http)
    ).rejects.toThrow(/no such localization/);
    expect(calls).toEqual([]);
  });

  it('rehearses under dry-run', async () => {
    const { http, calls } = fakeHttp();
    const file = withFile('locale,description\ntr,Bir uygulama.\n');
    const res = await run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: file }, http, true);
    expect(res.dryRun).toBe(true);
    expect(calls).toEqual([]);
  });

  it('names which locales landed when Apple rejects one part-way', async () => {
    // Validation is all-or-nothing, but Apple is not: these are N independent
    // PATCHes with no transaction across them. The description used to claim
    // a rejection "cannot leave ten already changed", which was false — what
    // matters is that the error says where to resume from.
    const calls: string[] = [];
    const rows = [
      { id: 'l-en', locale: 'en-US', description: 'A.', keywords: 'k', whatsNew: 'w' },
      { id: 'l-tr', locale: 'tr', description: 'B.', keywords: 'k', whatsNew: 'w' },
      { id: 'l-de', locale: 'de-DE', description: 'C.', keywords: 'k', whatsNew: 'w' },
    ];
    const http: any = {
      get: async (path: string) => {
        if (path === '/v1/apps') return { data: [{ id: '663', attributes: { name: 'Ask Quran' } }] };
        if (path.includes('/appStoreVersionLocalizations'))
          return { data: rows.map((l) => ({ id: l.id, attributes: l })) };
        if (path.includes('/appStoreVersions'))
          return { data: [{ id: 'v', attributes: { versionString: '3.2.0' } }] };
        return { data: [] };
      },
      request: async (_m: string, path: string) => {
        calls.push(path);
        if (path.includes('l-de')) throw new Error('Apple said no');
        return { data: {} };
      },
    };
    const file = withFile('locale,keywords\nen-US,a\ntr,b\nde-DE,c\n');
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: file }, http)
    ).rejects.toThrow(/written: en-US, tr/);
    expect(calls).toHaveLength(3);
  });

  it('keeps Apple\'s status rather than reporting a 403 as retryable', async () => {
    // Status 0 means "never reached Apple", which AscApiError reads as
    // retryable. Flattening a 403 to 0 tells the caller to try again at
    // something that will fail identically every time.
    const rows = [{ id: 'l-tr', locale: 'tr', description: 'B.', keywords: 'k', whatsNew: 'w' }];
    const http: any = {
      get: async (path: string) => {
        if (path === '/v1/apps') return { data: [{ id: '663', attributes: { name: 'Ask Quran' } }] };
        if (path.includes('/appStoreVersionLocalizations'))
          return { data: rows.map((l) => ({ id: l.id, attributes: l })) };
        if (path.includes('/appStoreVersions'))
          return { data: [{ id: 'v', attributes: { versionString: '3.2.0' } }] };
        return { data: [] };
      },
      request: async () => {
        throw new AscApiError('forbidden', 403, [{ code: 'FORBIDDEN' }], 'req-1');
      },
    };
    const file = withFile('locale,keywords\ntr,b\n');
    const err = await run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: file }, http)
      .then(() => null, (e) => e);
    expect(err.status).toBe(403);
    expect(err.retryable).toBe(false);
    expect(err.requestId).toBe('req-1');
  });

  it('says a locale\'s outcome is unknown when the request never answered', async () => {
    // The HTTP layer reports a write that got no response as "may or may not
    // have been processed". Calling that "Apple rejected it" and "nothing was
    // written" would be two false claims about the one locale nobody knows.
    const rows = [
      { id: 'l-en', locale: 'en-US', description: 'A.', keywords: 'k', whatsNew: 'w' },
      { id: 'l-tr', locale: 'tr', description: 'B.', keywords: 'k', whatsNew: 'w' },
    ];
    const http: any = {
      get: async (path: string) => {
        if (path === '/v1/apps') return { data: [{ id: '663', attributes: { name: 'Ask Quran' } }] };
        if (path.includes('/appStoreVersionLocalizations'))
          return { data: rows.map((l) => ({ id: l.id, attributes: l })) };
        if (path.includes('/appStoreVersions'))
          return { data: [{ id: 'v', attributes: { versionString: '3.2.0' } }] };
        return { data: [] };
      },
      request: async (_m: string, path: string) => {
        if (path.includes('l-tr')) throw new AscApiError('Network error: fetch failed', 0);
        return { data: {} };
      },
    };
    const file = withFile('locale,keywords\nen-US,a\ntr,b\n');
    const err = await run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: file }, http)
      .then(() => null, (e) => e);
    expect(err.message).toMatch(/unknown/);
    expect(err.message).toMatch(/unknown: tr/);
    expect(err.message).not.toMatch(/rejected/);
    expect(err.message).toContain('written: en-US');
  });

  it('is the only one of the three that can write', () => {
    expect([...METADATA_I18N_WRITE_TOOLS]).toEqual(['metadata_ai__apply_localizations']);
    const readOnly = METADATA_I18N_TOOLS.filter((t) => t.annotations?.readOnlyHint === true).map((t) => t.name);
    expect(readOnly).toEqual(['metadata_ai__audit_localizations', 'metadata_ai__draft_translation']);
  });
});

describe('the file a non-programmer hands back', () => {
  it('reads a description with commas and newlines in it', () => {
    // The whole reason for quoting: this is what a real description looks like,
    // and it is edited in a spreadsheet.
    const parsed = parseDelimited('locale,description\ntr,"Bir, iki\nüç"\n');
    expect(parsed.tr.description).toBe('Bir, iki\nüç');
  });

  it('reads a doubled quote as one', () => {
    expect(parseDelimited('locale,description\ntr,"a ""b"" c"\n').tr.description).toBe('a "b" c');
  });

  it('skips a cell left empty rather than blanking the field', () => {
    // An empty cell in a spreadsheet means "I did not touch this", not "make
    // it empty". Writing '' would delete a description someone wrote.
    const parsed = parseDelimited('locale,description,keywords\ntr,,kuran\n');
    expect(parsed.tr).toEqual({ keywords: 'kuran' });
  });

  it('takes JSON too, since half of these files come from a script', () => {
    expect(parseDelimited('{"tr":{"keywords":"kuran"}}').tr.keywords).toBe('kuran');
  });

  it('says what is wrong with a file that has no locale column without echoing file content', () => {
    const err = (() => {
      try {
        parseDelimited('INERT_CANARY_ALPHA_7f3a9c=placeholder-value\n');
        return null;
      } catch (e) {
        return e as Error;
      }
    })();
    expect(err).toBeInstanceOf(AscApiError);
    expect(err!.message).toMatch(/"locale" column/);
    expect(err!.message).not.toContain('INERT_CANARY_ALPHA_7f3a9c');
    expect(err!.message).not.toContain('placeholder-value');
  });

  it('rejects unterminated quoted strings without merging lines or leaking content', () => {
    const input = 'prefix="INERT_CANARY_ALPHA_7f3a9c\nsecond_line=INERT_CANARY_BETA_2d8e4b';
    const err = (() => {
      try {
        parseDelimited(input);
        return null;
      } catch (e) {
        return e as Error;
      }
    })();
    expect(err).toBeInstanceOf(AscApiError);
    expect(err!.message).toMatch(/unterminated quoted/i);
    expect(err!.message).not.toContain('INERT_CANARY_ALPHA_7f3a9c');
    expect(err!.message).not.toContain('INERT_CANARY_BETA_2d8e4b');
  });

  it('rejects malformed JSON with a generic error that does not echo file content', () => {
    const err = (() => {
      try {
        parseDelimited('{"INERT_CANARY_ALPHA_7f3a9c": broken}');
        return null;
      } catch (e) {
        return e as Error;
      }
    })();
    expect(err).toBeInstanceOf(AscApiError);
    expect(err!.message).toMatch(/valid JSON/i);
    expect(err!.message).not.toContain('INERT_CANARY_ALPHA_7f3a9c');
    expect(err!.message).not.toContain('broken');
  });

  it('handles UTF-8 BOM and empty files cleanly', () => {
    expect(parseDelimited('\uFEFFlocale,keywords\ntr,kuran\n').tr.keywords).toBe('kuran');
    expect(parseDelimited('\uFEFF{"tr":{"keywords":"kuran"}}').tr.keywords).toBe('kuran');
    expect(() => parseDelimited('')).toThrow(/empty/i);
    expect(() => parseDelimited('\uFEFF   \n')).toThrow(/empty/i);
  });
});

describe('file reading hardening in metadata_ai__apply_localizations', () => {
  const mkDir = () => mkdtempSync(join(tmpdir(), 'heimdall-i18n-harden-'));

  it('rejects relative file paths', async () => {
    const { http } = fakeHttp();
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: 'meta.csv' }, http)
    ).rejects.toThrow(/absolute path/i);
  });

  it('rejects files without a .csv or .json extension', async () => {
    const { http } = fakeHttp();
    const dir = mkDir();
    const envFile = join(dir, 'secrets.env');
    writeFileSync(envFile, 'INERT_CANARY_ALPHA_7f3a9c=placeholder-value\n', 'utf8');
    const err = await run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: envFile }, http)
      .then(() => null, (e) => e as Error);
    expect(err).toBeInstanceOf(AscApiError);
    expect(err!.message).toMatch(/\.csv or \.json/i);
    expect(err!.message).not.toContain('INERT_CANARY_ALPHA_7f3a9c');
  });

  it('rejects non-regular files such as directories', async () => {
    const { http } = fakeHttp();
    const dir = join(mkDir(), 'not-a-file.csv');
    mkdirSync(dir);
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: dir }, http)
    ).rejects.toThrow(/not a regular file|EISDIR|Could not read/i);
  });

  it('rejects oversized files exceeding the 1 MiB cap', async () => {
    const { http } = fakeHttp();
    const dir = mkDir();
    const bigFile = join(dir, 'huge.csv');
    writeFileSync(bigFile, 'locale,description\ntr,' + 'a'.repeat(1024 * 1024 + 16), 'utf8');
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: bigFile }, http)
    ).rejects.toThrow(/exceeds the 1048576-byte limit/i);
  });

  it.skipIf(process.platform === 'win32')('rejects symlinks to /dev/null and FIFOs without hanging', async () => {
    const { http } = fakeHttp();
    const dir = mkDir();

    const devLink = join(dir, 'devnull.csv');
    symlinkSync('/dev/null', devLink);
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: devLink }, http)
    ).rejects.toThrow(/not a regular file/i);

    const fifo = join(dir, 'pipe.fifo');
    execFileSync('mkfifo', [fifo]);
    const fifoLink = join(dir, 'pipe-link.csv');
    symlinkSync(fifo, fifoLink);
    await expect(
      run('metadata_ai__apply_localizations', { app: 'Ask Quran', file_path: fifoLink }, http)
    ).rejects.toThrow(/not a regular file/i);
  });
});

describe('confirmation gating for metadata_ai__apply_localizations', () => {
  const privateKey = generateKeyPairSync('ec', {
    namedCurve: 'P-256',
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  }).privateKey;

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const baseConfig = (overrides: Partial<ServerConfig> = {}): ServerConfig => ({
    credentials: { keyId: 'TESTKEY123', issuerId: 'issuer', privateKey },
    readOnly: false,
    confirmWrites: 'strong',
    dryRun: false,
    nativeConfirm: false,
    ...overrides,
  });

  async function connectDistribution(options: { dryRun?: boolean; elicit?: boolean } = {}) {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ data: [] }), { status: 200, headers: { 'content-type': 'application/json' } }))
    );
    const [ct, st] = InMemoryTransport.createLinkedPair();
    const server = createServer(baseConfig({ dryRun: options.dryRun ?? false }), resolveSelection('distribution'));
    await server.connect(st);
    const prompts: string[] = [];
    const client = new Client(
      { name: 'metadata-i18n-gate-test', version: '0' },
      { capabilities: options.elicit ? { elicitation: { form: {} } } : {} }
    );
    if (options.elicit) {
      client.setRequestHandler('elicitation/create', async (req) => {
        prompts.push(String(req.params.message));
        return { action: 'cancel' };
      });
    }
    await client.connect(ct);
    return { client, server, prompts };
  }

  it('is listed in ASK_BY_DEFAULT so default strong mode gates it', () => {
    expect(ASK_BY_DEFAULT.has('metadata_ai__apply_localizations')).toBe(true);
  });

  it('prompts with the target file_path in default strong mode before reading disk', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'heimdall-i18n-gate-'));
    const canary = join(dir, 'canary.csv');
    writeFileSync(canary, 'INERT_CANARY_ALPHA_7f3a9c=placeholder-value\n', 'utf8');

    const { client, server, prompts } = await connectDistribution({ elicit: true });
    try {
      const res: any = await client.callTool({
        name: 'metadata_ai__apply_localizations',
        arguments: { app: 'Ask Quran', file_path: canary },
      });
      const text = String(res.content?.[0]?.text ?? '');
      expect(prompts).toHaveLength(1);
      expect(prompts[0]).toContain(canary);
      expect(text).toMatch(/cancelled|not confirmed/i);
      expect(text).not.toContain('INERT_CANARY_ALPHA_7f3a9c');
    } finally {
      await client.close();
      await server.close();
    }
  });

  it('fails closed in default strong mode when no confirmation mechanism is available', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'heimdall-i18n-gate-'));
    const canary = join(dir, 'canary.csv');
    writeFileSync(canary, 'INERT_CANARY_ALPHA_7f3a9c=placeholder-value\n', 'utf8');

    const { client, server } = await connectDistribution({ elicit: false });
    try {
      const res: any = await client.callTool({
        name: 'metadata_ai__apply_localizations',
        arguments: { app: 'Ask Quran', file_path: canary },
      });
      const text = String(res.content?.[0]?.text ?? '');
      expect(res.isError).toBe(true);
      expect(text).toMatch(/blocked/i);
      expect(text).not.toContain('INERT_CANARY_ALPHA_7f3a9c');
    } finally {
      await client.close();
      await server.close();
    }
  });

  it('does not bypass confirmation in --dry-run mode', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'heimdall-i18n-gate-'));
    const canary = join(dir, 'canary.csv');
    writeFileSync(canary, 'prefix="INERT_CANARY_ALPHA_7f3a9c\nsecond_line=INERT_CANARY_BETA_2d8e4b', 'utf8');

    const { client, server, prompts } = await connectDistribution({ dryRun: true, elicit: true });
    try {
      const res: any = await client.callTool({
        name: 'metadata_ai__apply_localizations',
        arguments: { app: 'Ask Quran', file_path: canary },
      });
      const text = String(res.content?.[0]?.text ?? '');
      expect(prompts).toHaveLength(1);
      expect(prompts[0]).toContain(canary);
      expect(text).toMatch(/cancelled|not confirmed/i);
      expect(text).not.toContain('INERT_CANARY_ALPHA_7f3a9c');
      expect(text).not.toContain('INERT_CANARY_BETA_2d8e4b');
    } finally {
      await client.close();
      await server.close();
    }
  });
});
