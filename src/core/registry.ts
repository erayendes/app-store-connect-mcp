import { MACRO_COVERED, PROFILE_DATA } from '../generated/profiles-data.js';
import { CORE_SPEC, serverName } from '../clients.js';
/**
 * Turns generated operations into MCP tool definitions and executes them.
 */
import type { JSONValue } from '@modelcontextprotocol/server';
import type { Operation } from './types.js';
import type { AscHttpClient, Query } from './http.js';
import {
  loadFullBodySchemasSync,
  loadFullOperations,
  loadFullOperationsSync,
} from './catalog-loader.js';
import { AscApiError } from './errors.js';
import { resolveApp } from './resolve-app.js';
import { validateBody } from './validate.js';
import type { RiskLevel } from './risk.js';
import {
  augmentReportTableTool,
  isReportTableOperation,
  maybeParseReportTable,
  REPORT_TABLE_EXTRA_PARAMS,
} from './report-parsing.js';
import { cachedReport, cacheReport } from './report-cache.js';

export interface RegistryOptions {
  /** Load exactly these operations (dotted names), plus `extraOperations`. */
  operations: string[];
  readOnly: boolean;
  /**
   * Fallback values for required query params, keyed by Apple's parameter name.
   * Lets a caller configure `ASC_VENDOR_NUMBER` once instead of repeating it on
   * every sales and finance report call.
   */
  paramDefaults?: Record<string, string>;
  /**
   * Operations (dotted names) exposed beside `operations`. Profiles
   * inject `apps.list`/`apps.get` here: nearly every call needs an app ID, so
   * a profile without them cannot start a conversation.
   */
  extraOperations?: string[];
  /**
   * The "not loaded here" remedy sentence for one operation: profile mode
   * points at the sibling MCP server (`use the ASC-Monetization server`).
   */
  missingToolHint?: (op: Operation) => string | undefined;
  /** Mutating calls stop after validation and return what WOULD have been sent. */
  dryRun?: boolean;
  /** What to do about a refused write; the default is restarting without --read-only. */
  readOnlyRemedy?: string;
  /** Pre-loaded operation definitions (e.g. from a profile chunk); falls back to full catalog when omitted. */
  catalogOperations?: readonly Operation[];
  /** Pre-loaded request body schemas (e.g. from a profile chunk); falls back to full catalog when omitted. */
  catalogBodySchemas?: Readonly<Record<string, unknown>>;
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, JSONValue>;
    required?: string[];
  };
  /**
   * Shape of `structuredContent` for tools that return it (e.g. the
   * reviews-ai tools). Optional pass-through: unset for every tool that
   * still returns plain JSON text, as before.
   */
  outputSchema?: {
    type: 'object';
    properties: Record<string, JSONValue>;
    required?: string[];
  };
  annotations?: {
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
  };
}

/** MCP tool names must match ^[a-zA-Z0-9_-]{1,128}$ — dots are not allowed. */
export function encodeToolName(name: string): string {
  return name.replace(/\./g, '__');
}

export function decodeToolName(name: string): string {
  return name.replace(/__/g, '.');
}

/**
 * The Anthropic Messages API is stricter than the MCP spec: tool names must
 * match ^[a-zA-Z0-9_.-]{1,64}$. The MCP spec allows up to 128 chars, so deeply
 * nested resource names like
 * `app_store_version_experiment_treatments__..._localizations__list_ids` (103
 * chars) pass MCP validation but make Claude reject the ENTIRE request with a
 * 400 — every tool in the batch becomes uncallable, not just the long one.
 *
 * A client also puts its own prefix in front: Antigravity and Cursor register
 * `mcp_<server>_<tool>`, Claude Code and Codex `mcp__<server>__<tool>`, and the
 * whole string must fit 64 or the tool is disabled (#241). So the public name
 * is shortened with a fixed list of abbreviations and by dropping the parent a
 * nested segment repeats, then checked against the longest prefix its servers
 * give it. A name still over that is truncated with a deterministic hash, which
 * a test keeps from happening to any served tool.
 */
const API_TOOL_NAME_LIMIT = 64;

/**
 * Whole words of a resource name and what they become, applied in this order
 * (longer phrases first) to every generated operation, so one resource is
 * spelled one way everywhere. A trailing plural `s` is kept: `versions` -> `vers`.
 * Add an entry when a new resource does not fit; never remove one, it renames tools.
 */
const ABBREVIATIONS: ReadonlyArray<readonly [string, string]> = [
  ['external_beta', 'ext_beta'],
  ['internal_beta', 'int_beta'],
  ['sandbox_testers_clear_purchase_history_request', 'sandbox_clear_history_request'],
  ['challenges_minimum_platform_versions', 'min_platforms'],
  ['boolean_rule_results', 'bool_results'],
  ['number_rule_results', 'num_results'],
  ['beta_recruitment_criterion_compatible_build_check', 'recruitment_build_check'],
  ['game_center', 'gc'],
  ['in_app_purchase', 'iap'],
  ['app_store_version', 'asv'],
  ['localization', 'loc'],
  ['leaderboard', 'lb'],
  ['matchmaking', 'mm'],
  ['subscription', 'sub'],
  ['alternative_distribution', 'alt_dist'],
  ['custom_product_page', 'cpp'],
  ['experiment', 'exp'],
  ['availabilities', 'avails'],
  ['availability', 'avail'],
  ['one_time_use', 'otu'],
  ['background_asset', 'bg_asset'],
  ['app_store_review', 'review'],
  ['app_clip', 'clip'],
  ['default_experience', 'default'],
  ['encryption_declaration', 'encr_decl'],
  ['territories', 'terrs'],
  ['territory', 'terr'],
  ['equalization', 'equal'],
  ['automatic', 'auto'],
  ['beta_feedback', 'feedback'],
  ['version', 'ver'],
];
const ABBREVIATION_RULES = ABBREVIATIONS.map(([full, short]) => [new RegExp(`(^|_)${full}(s?)(?=_|$)`, 'g'), `$1${short}$2`] as const);

const abbreviate = (segment: string): string =>
  ABBREVIATION_RULES.reduce((s, [rule, short]) => s.replace(rule, short), segment);

function hashToolName(name: string): string {
  let h = 5381;
  for (let i = 0; i < name.length; i++) {
    h = ((h * 33) ^ name.charCodeAt(i)) >>> 0;
  }
  return h.toString(36).padStart(7, '0').slice(0, 6);
}

export function shortenToolName(name: string, max = API_TOOL_NAME_LIMIT): string {
  if (name.length <= max) return name;
  const suffix = '_' + hashToolName(name);
  return name.slice(0, max - suffix.length) + suffix;
}

const singular = (s: string): string => (s.endsWith('ies') ? s.slice(0, -3) + 'y' : s.replace(/s$/, ''));

/**
 * `asvs.asv_locs.list` -> `asvs__locs__list`: a nested segment drops the
 * parent it repeats.
 */
export function compressToolName(name: string): string {
  const segments = name.split('.');
  return segments
    .map((seg, i) => {
      if (i === 0) return seg;
      const prefix = [singular(segments[i - 1]) + '_', segments[i - 1] + '_'].find(
        (p) => seg.startsWith(p) && seg.length > p.length
      );
      return prefix ? seg.slice(prefix.length) : seg;
    })
    .join('__');
}

let longestPrefix: Map<string, number> | undefined;

/** The room left for an operation's name under the longest `mcp__<server>__` it is served behind. */
export function toolNameBudget(opName: string): number {
  if (!longestPrefix) {
    const prefix = (profile: string) => `mcp__${serverName(profile)}__`.length;
    const longest = Math.max(...PROFILE_DATA.map((p) => prefix(p.name)));
    longestPrefix = new Map([['', longest]]);
    for (const p of PROFILE_DATA) {
      // `--with-core` folds ASC-Core into any profile's server.
      const length = p.name === CORE_SPEC ? longest : prefix(p.name);
      for (const s of p.subProfiles) {
        for (const op of s.operations) longestPrefix.set(op, Math.max(longestPrefix.get(op) ?? 0, length));
      }
    }
  }
  return API_TOOL_NAME_LIMIT - (longestPrefix.get(opName) ?? longestPrefix.get('')!);
}

/** The public tool name the client sees: MCP-safe and short enough for a client's server prefix. */
const publicNames = new Map<string, string>();

export function toolNameFor(op: { name: string }): string {
  // Search calls this for every operation on every query.
  let name = publicNames.get(op.name);
  if (name === undefined) publicNames.set(op.name, (name = shortenToolName(readableToolName(op.name), toolNameBudget(op.name))));
  return name;
}

/** The abbreviated, compressed name before any hash truncation. */
export function readableToolName(opName: string): string {
  return compressToolName(opName.split('.').map(abbreviate).join('.'));
}

/** True for the public name, the dotted name, or the long name used before names were compressed. */
export function isToolNameOf(op: { name: string }, raw: string): boolean {
  return raw === op.name || raw === toolNameFor(op) || legacyToolNames(op).includes(raw);
}

/** The names a tool had before 3.4.1: the full encoded name and, over 64, its hash-cut form. */
export function legacyToolNames(op: { name: string }): string[] {
  const old = encodeToolName(op.name);
  return [old, shortenToolName(old)];
}

/**
 * JSON Schema property keys sent to the Anthropic API must match
 * ^[a-zA-Z0-9_.-]{1,64}$. Apple query params like `filter[platform]` or
 * `fields[apps]` contain brackets, which the API rejects (400) for the whole
 * request. We expose a sanitized key in the schema and map it back to the real
 * Apple param name at execution time.
 */
export function encodeParamName(name: string): string {
  return name.replace(/[^a-zA-Z0-9_.-]+/g, '_').replace(/_+$/, '');
}

/**
 * Levels whose consequence the method cannot carry.
 *
 * `risk` is stamped on every mutating operation, but until now it reached the
 * model in only three places: dry-run output, `asc__describe`, and the
 * `--confirm` prompt — and `--confirm` has been off by default since 2.0.1. The
 * one signal that always shipped, `destructiveHint`, meant exactly
 * `method === 'DELETE'`. So in a plain `tools/list`, 100 non-DELETE writes at
 * revenue, release, infrastructure or access were indistinguishable from
 * `beta_groups.create`: `app_price_schedules.create`,
 * `app_store_version_release_requests.create`, `apps.promoted_purchases.replace`
 * all read as "not read-only", full stop.
 *
 * `destructive` is deliberately absent. It is the one level a model can already
 * infer — the method is in the description, the annotation says so, and
 * `REVERSIBILITY.destructive` only restates it. The other four say something
 * the schema cannot: that the call moves money, ships a release, changes who
 * has access, or can break signing.
 */
const ANNOUNCED_RISKS: ReadonlySet<RiskLevel> = new Set<RiskLevel>([
  'revenue',
  'release',
  'infrastructure',
  'access',
]);

/**
 * Whether this operation's `{id}` is an app's — the one path parameter the
 * server will resolve from a name or bundle ID.
 */
/** Collection reads take Apple's `links.next` cursor; nothing else does. */
function paginates(op: Operation): boolean {
  return op.method === 'GET' && op.name.endsWith('.list');
}

function appRootedId(op: { path: string }): boolean {
  return /^\/v\d+\/apps\/\{id\}/.test(op.path);
}

function describeOperation(op: Operation): string {
  // The endpoint is appended so the model can reason about REST semantics
  // (and so a human reading the tool list can cross-reference Apple's docs).
  const base = `${op.description} [${op.method} ${op.path}]`;
  // The level name only. `REVERSIBILITY[level]` is the obvious thing to append
  // and it is the wrong thing: 89 of monetization's 191 tools are `revenue`, so
  // the sentence would ship verbatim 89 times in one tool list — 1970 tokens to
  // say one thing, the same mistake as the identical summary that once rode on
  // all 240 `.list` tools. The elaboration belongs where it is read once, at
  // the moment of decision, and confirm.ts already prints it there.
  //
  // Appended here rather than in the generator so `op.description` stays
  // Apple's text — AXIS1 measures that.
  return announcesRisk(op) ? `${base} ${op.risk!.toUpperCase()}-level write.` : base;
}

/**
 * A Game Center relationship replace is `destructive` and a PATCH, so the
 * method does not say it there and the level has to.
 */
function announcesRisk(op: Operation): boolean {
  if (!op.risk) return false;
  return ANNOUNCED_RISKS.has(op.risk) || (op.risk === 'destructive' && op.method !== 'DELETE');
}

export function toMcpTool(
  op: Operation,
  paramDefaults?: Record<string, string>,
  bodySchemas?: Readonly<Record<string, unknown>>
): McpToolDefinition {
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const param of op.pathParams) {
    properties[param] =
      param === 'id'
        ? // "Resource identifier." was dropped for costing 783 tools a token
          // each to restate the parameter's own name. Leaving it empty went
          // too far: on a delete or a relationship read, `id` is the only
          // parameter, so an undescribed one is a tool that documents nothing
          // about its input. This says where the value comes from, which the
          // name does not. See task-7-report.md and AI-217.
          // Every word here is paid 678 times, so it says the one thing the
          // parameter name cannot: where the value comes from.
          //
          // The 46 app-rooted operations say more, because they accept more:
          // the server resolves a name or bundle ID here (see resolvePathValue),
          // and a tool that takes one without saying so is a tool nobody hands
          // one to.
          appRootedId(op)
          ? {
              type: 'string',
              description:
                'App name, bundle ID (com.example.app) or numeric Apple ID.',
            }
          : { type: 'string', description: 'ID from the matching list call.' }
        : { type: 'string', description: `Path parameter "${param}".` };
    required.push(param);
  }

  for (const q of op.queryParams) {
    const schema: Record<string, unknown> = {
      type: q.type === 'array' ? 'array' : q.type,
      description: q.description || `Query parameter "${q.name}".`,
    };
    if (q.type === 'array') schema.items = { type: 'string' };
    if (q.enum?.length) {
      if (q.type === 'array') {
        (schema.items as Record<string, unknown>).enum = q.enum;
      } else {
        schema.enum = q.enum;
      }
    }
    // A server-configured default covers the param, so don't force the model to
    // invent a value it has no way of knowing (e.g. the vendor number).
    const defaulted = paramDefaults?.[q.name];
    if (defaulted) {
      schema.description = `${schema.description} Defaults to the server's configured value.`;
    } else if (q.required) {
      required.push(encodeParamName(q.name));
    }

    properties[encodeParamName(q.name)] = schema;
  }

  if (op.hasBody) {
    const schema = op.bodyRef ? (bodySchemas ?? loadFullBodySchemasSync())[op.bodyRef] : undefined;
    properties.body = schema
      ? {
          description: `JSON:API request body (Apple schema: ${op.bodyRef}).`,
          ...(schema as Record<string, unknown>),
        }
      : {
          // No resolvable schema in the spec — keep the generic shape hint.
          type: 'object',
          description:
            `JSON:API request body. Shape: {"data": {"type": "...", "attributes": {...}, ` +
            `"relationships": {...}}}.` +
            (op.bodyRef ? ` Apple schema: ${op.bodyRef}.` : ''),
        };
    if (op.method === 'POST' || op.method === 'PATCH') required.push('body');
  }

  // Pagination cursor for collection endpoints. Kept short deliberately: this
  // one description was repeated verbatim on all 240 `.list` tools — see
  // task-7-report.md for the measured cost.
  if (paginates(op)) {
    properties.next_url = {
      type: 'string',
      description: 'Absolute links.next URL from a previous response.',
    };
  }

  const tool: McpToolDefinition = {
    name: toolNameFor(op),
    description: describeOperation(op),
    inputSchema: {
      type: 'object',
      // Every value above is a JSON literal or a generated JSON schema.
      properties: properties as Record<string, JSONValue>,
      ...(required.length ? { required } : {}),
    },
    annotations: {
      readOnlyHint: op.readOnly,
      // MCP reads this as "may perform destructive updates", not "is a DELETE".
      // Moving existing subscribers to a new price and handing someone Admin
      // are destructive updates that happen to be a POST and a PATCH; a client
      // that gates on this hint was previously waving them through.
      destructiveHint: op.method === 'DELETE' || announcesRisk(op),
      idempotentHint: op.method === 'GET' || op.method === 'PATCH' || op.method === 'DELETE',
    },
  };

  // Runtime-only augmentation for sales_reports.list / finance_reports.list —
  // see ./report-parsing.ts for why this happens here instead of in the
  // generator. A no-op for every other operation.
  return augmentReportTableTool(tool, op.name);
}

export class ToolRegistry {
  private readonly ops = new Map<string, Operation>();
  /** Public tool name (what Claude sends) -> operation. */
  private readonly byToolName = new Map<string, Operation>();
  /** A name from before 3.4.1 -> operation, so saved prompts and logs keep working. */
  private readonly byLegacyName = new Map<string, Operation>();
  private readonly catalogOperations?: readonly Operation[];
  private readonly catalogBodySchemas?: Readonly<Record<string, unknown>>;

  constructor(private readonly options: RegistryOptions) {
    this.catalogOperations = options.catalogOperations;
    this.catalogBodySchemas = options.catalogBodySchemas;
    const wanted = new Set([...options.operations, ...(options.extraOperations ?? [])]);
    const source = this.catalogOperations ?? loadFullOperationsSync();
    for (const op of source) if (wanted.has(op.name)) this.add(op);
  }

  /** Returns the public tool name if the operation was added, undefined if filtered out. */
  private add(op: Operation): string | undefined {
    if (MACRO_COVERED[op.name]) return undefined;
    if (this.options.readOnly && !op.readOnly) return undefined;
    this.ops.set(op.name, op);

    const toolName = toolNameFor(op);
    const clash = this.byToolName.get(toolName);
    if (clash && clash.name !== op.name) {
      // Two distinct operations collapsed to the same 64-char name. Fail
      // loudly at startup rather than silently shadowing one of them.
      throw new Error(`Tool name collision on "${toolName}": ${clash.name} vs ${op.name}`);
    }
    this.byToolName.set(toolName, op);
    for (const name of legacyToolNames(op)) this.byLegacyName.set(name, op);
    return toolName;
  }

  /**
   * Add operations after construction. MCP lets a server revise its tool list
   * mid-session (`notifications/tools/list_changed`), which is the only way a
   * profile could stay small and still reach the rest on demand. Returns the
   * public names actually added — already-loaded and filtered-out ones are
   * skipped, so the caller can report exactly what appeared.
   */
  loadOperations(names: string[]): string[] {
    const wanted = new Set(names.filter((n) => !this.ops.has(n)));
    if (!wanted.size) return [];
    const added: string[] = [];
    const source = this.catalogOperations ?? loadFullOperationsSync();
    for (const op of source) {
      if (!wanted.has(op.name)) continue;
      const toolName = this.add(op);
      if (toolName) added.push(toolName);
    }
    return added;
  }

  get size(): number {
    return this.ops.size;
  }

  listTools(): McpToolDefinition[] {
    return [...this.ops.values()].map((op) =>
      toMcpTool(op, this.options.paramDefaults, this.catalogBodySchemas)
    );
  }

  get(name: string): Operation | undefined {
    // The public name, the dotted name, or a name from before 3.4.1.
    return this.byToolName.get(name) ?? this.ops.get(name) ?? this.byLegacyName.get(name);
  }

  /** Domains at least one loaded operation belongs to. */
  loadedDomains(): string[] {
    return [...new Set([...this.ops.values()].map((o) => o.domain))].sort();
  }


  /**
   * An app named where an Apple ID belongs.
   *
   * The macros have always taken an app the way a person says one — a name, a
   * bundle ID, the numeric id — and the generated tools took only the number.
   * So the same request either worked or 404'd depending on which tool the
   * model reached for, and the model had no way to know: `apps__update` says
   * "id", and `com.example.app` is a perfectly reasonable thing to put there.
   *
   * Narrow on purpose. Only a path segment that literally reads `apps` and only
   * a value that is not already numeric, which is a value Apple was going to
   * reject anyway — so this converts a certain failure into a lookup, and never
   * changes the meaning of a call that would have worked. An ambiguous name is
   * an error rather than a guess, because picking the first of two apps is the
   * exact accident this is meant to prevent.
   */
  private async resolvePathValue(
    http: AscHttpClient,
    path: string,
    param: string,
    value: string
  ): Promise<string> {
    if (/^\d+$/.test(value)) return value;
    const segments = path.split('/');
    const owner = segments[segments.indexOf(`{${param}}`) - 1];
    if (owner !== 'apps') return value;
    return (await resolveApp(http, value)).id;
  }

  /**
   * The argument checks that need no network: run by execute, and by the
   * server before a write's preview or approval, so a call the tool's schema
   * does not allow is refused before anyone is asked about it.
   */
  checkArgs(name: string, args: Record<string, unknown>): void {
    const op = this.get(name);
    if (!op) return;
    // An argument nobody recognises used to be dropped without a word, and the
    // call would succeed on whatever was left. `apps.list` with a misspelled
    // `filter[bundleId]` returns the account's first app, cheerfully, and every
    // write that follows lands on the wrong app. Apple's own docs spell the
    // parameter with brackets, so a model that has read them types exactly the
    // name that gets discarded. Both forms are accepted now, and anything still
    // unrecognised stops the call instead of quietly changing its meaning.
    const knownArgs = new Set<string>([
      'body',
      ...(paginates(op) ? ['next_url'] : []),
      ...op.pathParams,
      ...op.queryParams.flatMap((q) => [q.name, encodeParamName(q.name)]),
      // parse/max_rows are runtime-only additions (see ./report-parsing.ts),
      // not part of the generated operation's own query params.
      ...(isReportTableOperation(op.name) ? REPORT_TABLE_EXTRA_PARAMS : []),
    ]);
    const unknown = Object.keys(args).filter((k) => !knownArgs.has(k));
    if (unknown.length) {
      const accepted = op.queryParams.map((q) => encodeParamName(q.name));
      throw new AscApiError(
        `Unknown parameter${unknown.length === 1 ? '' : 's'} for ${name}: ${unknown.join(', ')}.` +
          (accepted.length
            ? ` This operation accepts: ${accepted.join(', ')}.`
            : ' This operation takes no query parameters.') +
          ` Apple's bracketed spelling (filter[x]) works too.`,
        0
      );
    }

  }

  async execute(
    name: string,
    args: Record<string, unknown>,
    http: AscHttpClient
  ): Promise<unknown> {
    const op = this.get(name);
    if (!op) {
      // A missing tool has three very different causes and the caller cannot
      // tell them apart. Each one points at a different fix.
      const match = (ops: readonly Operation[]) =>
        ops.find((o) => isToolNameOf(o, name) || o.name === decodeToolName(name));
      const known =
        (this.catalogOperations ? match(this.catalogOperations) : undefined) ??
        match(await loadFullOperations());
      if (!known) throw new AscApiError(`Unknown tool: ${name}`, 0);
      if (MACRO_COVERED[known.name]) throw new AscApiError(`Use ${MACRO_COVERED[known.name]} on ASC-Core; it replaces ${name}.`, 0);

      if (this.options.readOnly && !known.readOnly) {
        throw new AscApiError(
          `Tool "${name}" mutates App Store Connect and the server is running in read-only mode. ` +
            (this.options.readOnlyRemedy ?? `Restart without --read-only to use it.`),
          0
        );
      }
      throw new AscApiError(
        `Tool "${name}" is not loaded on this server.` +
          `${this.options.missingToolHint?.(known) ? ` ${this.options.missingToolHint(known)}` : ''}`,
        0
      );
    }

    if (this.options.readOnly && !op.readOnly) {
      throw new AscApiError(
        `Tool "${name}" mutates App Store Connect and the server is running in read-only mode.` +
          (this.options.readOnlyRemedy ? ` ${this.options.readOnlyRemedy}` : ''),
        0
      );
    }

    this.checkArgs(name, args);

    let path = op.path;
    for (const param of op.pathParams) {
      const value = args[param];
      if (value === undefined || value === null || value === '') {
        throw new AscApiError(`Missing required parameter "${param}" for ${name}.`, 0);
      }
      // encodeURIComponent leaves dots alone, and URL resolution then treats
      // "." and ".." as directory steps: `apps__get(id: "..")` went out as
      // GET /v1/ instead of failing. The host is pinned, so no token leaves
      // Apple, but the call still lands on an operation nobody chose.
      if (value === '.' || value === '..') {
        throw new AscApiError(
          `Parameter "${param}" for ${name} must be a resource ID, not "${value}".`,
          0
        );
      }
      const resolved = await this.resolvePathValue(http, op.path, param, String(value));
      path = path.replace(`{${param}}`, encodeURIComponent(resolved));
    }

    // Pagination follows Apple's cursor only for the list this call names:
    // the cursor's path must be the path just built from the call's own
    // arguments, so a page can never be a different endpoint or resource.
    const nextUrl = args.next_url;
    if (typeof nextUrl === 'string' && nextUrl) {
      let cursorPath: string;
      try {
        cursorPath = new URL(nextUrl).pathname;
      } catch {
        throw new AscApiError(`next_url for ${name} is not an absolute URL. Pass links.next from the previous page.`, 0);
      }
      if (cursorPath !== path) {
        throw new AscApiError(
          `next_url for ${name} points at ${cursorPath}, not ${path}. Pass links.next from the previous page of this same list.`,
          0
        );
      }
      const paginated = await http.request(op.method, nextUrl, { accept: op.accept });
      return maybeParseReportTable(op.name, args, paginated);
    }

    const query: Query = {};
    for (const q of op.queryParams) {
      // The model supplies args under the sanitized schema key; the Apple API
      // needs the real param name (e.g. `filter[platform]`). Apple's own
      // spelling is accepted as well — it is what the docs and the parameter
      // description both show.
      const value =
        args[encodeParamName(q.name)] ??
        args[q.name] ??
        this.options.paramDefaults?.[q.name];
      if (value === undefined || value === null || value === '') {
        // Apple answers 400 for these anyway; say so in terms the caller can act on.
        if (q.required) {
          throw new AscApiError(
            `Missing required parameter "${encodeParamName(q.name)}" (Apple: "${q.name}") for ${name}.`,
            0
          );
        }
        continue;
      }
      query[q.name] = value as Query[string];
    }

    // Validate the body against the generated schema before anything leaves
    // the machine — a typo'd field or wrong enum comes back with a field path
    // instead of an opaque Apple 409.
    if (op.hasBody && op.bodyRef && args.body !== undefined) {
      const schema = (this.catalogBodySchemas ?? loadFullBodySchemasSync())[op.bodyRef];
      if (schema) {
        const problems = validateBody(schema, args.body);
        if (problems.length) {
          throw new AscApiError(
            `Invalid request body for ${name} (nothing was sent to Apple):\n` +
              problems.map((p) => `  - ${p}`).join('\n'),
            0
          );
        }
      }
    }

    // Dry run: everything up to and including validation ran, so the caller
    // knows the request is well-formed — but nothing leaves the machine.
    if (this.options.dryRun && !op.readOnly) {
      return {
        dryRun: true,
        note: 'Dry-run mode: this write was validated but NOT sent to Apple.',
        wouldSend: {
          method: op.method,
          path,
          ...(Object.keys(query).length ? { query } : {}),
          ...(op.hasBody && args.body !== undefined ? { body: args.body } : {}),
        },
        risk: op.risk ?? 'low',
      };
    }

    const report = isReportTableOperation(op.name);
    const account = String((http as { account?: string }).account ?? '');
    let result = report ? cachedReport(account, path, query) : undefined;
    if (result === undefined) {
      result = await http.request(op.method, path, {
        query: Object.keys(query).length ? query : undefined,
        body: op.hasBody ? args.body : undefined,
        accept: op.accept,
      });
      if (report) cacheReport(account, path, query, result);
    }
    return maybeParseReportTable(op.name, args, result);
  }
}
