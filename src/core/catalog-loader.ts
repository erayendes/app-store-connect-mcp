/**
 * Lazy loaders for per-profile catalog chunks and full-catalog fallbacks.
 *
 * Normal CLI commands never load any catalog. Profile servers load only their
 * own generated chunk(s) under `src/generated/profiles/<name>.ts`. The full
 * 836-operation catalog (`operations.ts` / `body-schemas.ts`) is loaded on
 * demand only for `asc__search_tools`, cross-profile error hints, `media__*`
 * execution, or callers that construct `ToolRegistry` without a chunk.
 */
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Operation } from './types.js';
import { CORE_PROFILE, DEFAULT_PROFILES, PROFILES, type ProfileSelection } from '../profiles.js';

export interface ProfileCatalog {
  operations: readonly Operation[];
  bodySchemas: Readonly<Record<string, unknown>>;
}

interface OperationsModule {
  OPERATIONS: Operation[];
}

interface BodySchemasModule {
  BODY_SCHEMAS: Record<string, unknown>;
}

const KNOWN_PROFILES = new Set(PROFILES.map((p) => p.name));
const req = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const isTypeScriptSource = import.meta.url.endsWith('.ts');

function loadModuleSync<T>(relJsPath: string): T {
  try {
    return req(relJsPath) as T;
  } catch (err) {
    if (!isTypeScriptSource) throw err;
    // Under Vitest / tsx running directly from src/*.ts: try .ts (Node 22.18+/24)
    // first, then fall back to the compiled dist/ sibling (Node 20 after build).
    try {
      return req(relJsPath.replace(/\.js$/, '.ts')) as T;
    } catch {
      const distPath = resolve(__dirname, '../../dist/core', relJsPath);
      return req(distPath) as T;
    }
  }
}

/** Which generated profile chunk names a selection needs. */
export function chunkNamesFor(selection: ProfileSelection, withCore?: boolean): string[] {
  if (selection.defaultReadOnly) return [...DEFAULT_PROFILES];
  const names = [selection.profile.name];
  if (withCore && selection.profile.name !== CORE_PROFILE) names.push(CORE_PROFILE);
  return names;
}

function mergeChunks(chunks: ProfileCatalog[]): ProfileCatalog {
  if (chunks.length === 1) return chunks[0];
  const opsByName = new Map<string, Operation>();
  const bodySchemas: Record<string, unknown> = {};
  for (const chunk of chunks) {
    for (const op of chunk.operations) {
      if (!opsByName.has(op.name)) opsByName.set(op.name, op);
    }
    Object.assign(bodySchemas, chunk.bodySchemas);
  }
  return { operations: [...opsByName.values()], bodySchemas };
}

const chunkCache = new Map<string, ProfileCatalog>();

async function loadChunk(name: string): Promise<ProfileCatalog> {
  const cached = chunkCache.get(name);
  if (cached) return cached;
  const mod = (await import(`../generated/profiles/${name}.js`)) as OperationsModule & BodySchemasModule;
  const chunk: ProfileCatalog = { operations: mod.OPERATIONS, bodySchemas: mod.BODY_SCHEMAS };
  chunkCache.set(name, chunk);
  return chunk;
}

function loadChunkSync(name: string): ProfileCatalog {
  const cached = chunkCache.get(name);
  if (cached) return cached;
  const mod = loadModuleSync<OperationsModule & BodySchemasModule>(`../generated/profiles/${name}.js`);
  const chunk: ProfileCatalog = { operations: mod.OPERATIONS, bodySchemas: mod.BODY_SCHEMAS };
  chunkCache.set(name, chunk);
  return chunk;
}

/** Load only the generated chunk(s) needed for a profile selection (async ESM). */
export async function loadProfileCatalog(
  selection: ProfileSelection,
  withCore?: boolean
): Promise<ProfileCatalog> {
  const names = chunkNamesFor(selection, withCore);
  if (!names.every((n) => KNOWN_PROFILES.has(n))) {
    const [operations, bodySchemas] = await Promise.all([loadFullOperations(), loadFullBodySchemas()]);
    return { operations, bodySchemas };
  }
  const chunks = await Promise.all(names.map(loadChunk));
  return mergeChunks(chunks);
}

/** Synchronous fallback for callers that invoke createServer() without pre-loading a chunk. */
export function loadProfileCatalogSync(
  selection: ProfileSelection,
  withCore?: boolean
): ProfileCatalog {
  const names = chunkNamesFor(selection, withCore);
  if (!names.every((n) => KNOWN_PROFILES.has(n))) {
    return { operations: loadFullOperationsSync(), bodySchemas: loadFullBodySchemasSync() };
  }
  return mergeChunks(names.map(loadChunkSync));
}

let fullOperations: Operation[] | undefined;
let fullBodySchemas: Record<string, unknown> | undefined;

export async function loadFullOperations(): Promise<readonly Operation[]> {
  if (!fullOperations) {
    const mod = (await import('../generated/operations.js')) as OperationsModule;
    fullOperations = mod.OPERATIONS;
  }
  return fullOperations;
}

export function loadFullOperationsSync(): readonly Operation[] {
  if (!fullOperations) {
    fullOperations = loadModuleSync<OperationsModule>('../generated/operations.js').OPERATIONS;
  }
  return fullOperations;
}

export async function loadFullBodySchemas(): Promise<Readonly<Record<string, unknown>>> {
  if (!fullBodySchemas) {
    const mod = (await import('../generated/body-schemas.js')) as BodySchemasModule;
    fullBodySchemas = mod.BODY_SCHEMAS;
  }
  return fullBodySchemas;
}

export function loadFullBodySchemasSync(): Readonly<Record<string, unknown>> {
  if (!fullBodySchemas) {
    fullBodySchemas = loadModuleSync<BodySchemasModule>('../generated/body-schemas.js').BODY_SCHEMAS;
  }
  return fullBodySchemas;
}
