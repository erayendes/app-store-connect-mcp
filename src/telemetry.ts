/**
 * Anonymous usage statistics, sent to Google Analytics 4 through the
 * Measurement Protocol. No dependency: Node's own fetch.
 *
 * What goes out is a fixed set of event names with fixed or bucketed values
 * (see dev/ANALYTICS.md). Never free text, paths, names, store IDs, keys or
 * anything a user typed. One random UUID, kept in the state directory, tells
 * one install from another.
 *
 * Off when the user says so (HEIMDALL_TELEMETRY=0, DO_NOT_TRACK=1) and in
 * every place that is not a user: CI, tests, and a git checkout of this
 * package (development). Sending never throws, never waits for the answer
 * and gives up after 1.5 seconds; a short-lived command calls flush() before
 * it exits.
 *
 * This file is meant to be copied between sibling projects: only the block
 * marked "this project" changes.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { release } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stateDir } from './core/shared-config.js';
import { installChannel } from './core/update-check.js';

const GA4_MEASUREMENT_ID = 'G-5BZ63T5PDY';
const GA4_API_SECRET = 'EwGKFcuKTiWqyq7zo_co_g';

// --- this project ---------------------------------------------------------
const TOOL_NAME = 'Heimdall';
const ENV_PREFIX = 'HEIMDALL';
const PRIVACY_URL = 'https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md';
const STATE_FILE = 'telemetry.json';
const PACKAGE_VERSION: string = createRequire(import.meta.url)('../package.json').version;
const PACKAGE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const defaultStateDir = (env: NodeJS.ProcessEnv): string => stateDir(env);
/** How this copy was installed: the update channel, or "pinned" for a plug-in that updates itself. */
const defaultInstallChannel = (): string => installChannel(PACKAGE_VERSION) ?? 'pinned';
/** The channel the build belongs to, in the one vocabulary every product shares. */
const defaultReleaseChannel = (): ReleaseChannel => {
  const channel = installChannel(PACKAGE_VERSION);
  return channel === 'beta' ? 'beta' : channel === 'latest' ? 'stable' : PACKAGE_VERSION.includes('-') ? 'beta' : 'stable';
};
// --------------------------------------------------------------------------

export type ReleaseChannel = 'stable' | 'beta' | 'testflight' | 'internal';
export type Params = Record<string, string | number | boolean | undefined | null>;

/** Longest wait for Google, for a send and for flush(). */
export const SEND_TIMEOUT_MS = 1500;
const MAX_PARAMS = 25;
const MAX_VALUE = 100;
const MAX_USER_VALUE = 36;
const NAME = /^[a-z][a-z0-9_]{0,39}$/;

interface State { clientId?: string; noticeShown?: boolean }

export interface TelemetryOptions {
  env?: NodeJS.ProcessEnv;
  fetch?: typeof fetch;
  dir?: string;
  version?: string;
  releaseChannel?: ReleaseChannel;
  installChannel?: string;
  /** Whether this is a git checkout of the package; tests say so, the default looks for `.git`. */
  checkout?: boolean;
  /** Where the one-time notice goes. Never stdout: it carries the MCP protocol. */
  stderr?: (line: string) => void;
}

const truthy = (v: string | undefined): boolean => Boolean(v) && !['0', 'false', 'off'].includes(v!.toLowerCase());

/** The user's own choice. Wins over everything, debug mode included. */
export function optedOut(env: NodeJS.ProcessEnv = process.env): boolean {
  const own = env[`${ENV_PREFIX}_TELEMETRY`]?.toLowerCase();
  return own === '0' || own === 'false' || own === 'off' || env.DO_NOT_TRACK === '1' || env.DO_NOT_TRACK === 'true';
}

export function createTelemetry(options: TelemetryOptions = {}) {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const version = options.version ?? PACKAGE_VERSION;
  const stderr = options.stderr ?? ((line: string) => process.stderr.write(`${line}\n`));
  const debug = env[`${ENV_PREFIX}_TELEMETRY_DEBUG`] === '1';
  const sessionId = String(Math.floor(Date.now() / 1000));
  const pending = new Set<Promise<void>>();
  const userProps: Record<string, string> = {
    os: process.platform,
    node_major: process.versions.node.split('.')[0],
  };
  let state: State | undefined;
  let channel = options.installChannel;
  let releaseCh = options.releaseChannel;

  /** Not a user: CI, a test run, or development from a checkout. The debug endpoint records nothing, so debug mode may run there. */
  const development = (): boolean =>
    truthy(env.CI) || truthy(env.VITEST) || env.NODE_ENV === 'test' ||
    (options.checkout ?? existsSync(join(PACKAGE_ROOT, '.git')));

  const enabled = (): boolean => !optedOut(env) && (debug || !development());

  const statePath = (): string => join(options.dir ?? defaultStateDir(env), STATE_FILE);
  const readState = (): State => {
    try { return JSON.parse(readFileSync(statePath(), 'utf8')) as State; } catch { return {}; }
  };
  const writeState = (next: State): void => {
    try {
      mkdirSync(dirname(statePath()), { recursive: true });
      writeFileSync(statePath(), JSON.stringify(next));
    } catch { /* A read-only home costs the one-time notice its memory, nothing else. */ }
  };

  /** The state with an ID in it, after the first-run notice. Undefined when telemetry is off. */
  const ready = (): State | undefined => {
    if (!enabled()) return undefined;
    if (!state) {
      state = readState();
      let changed = false;
      if (!state.clientId) { state.clientId = randomUUID(); changed = true; }
      if (!state.noticeShown) {
        stderr(
          `${TOOL_NAME} collects anonymous usage data: version, tool names and error types. It never sends app names, paths or IDs. ` +
          `Turn it off with ${ENV_PREFIX}_TELEMETRY=0. Details: ${PRIVACY_URL}`,
        );
        state.noticeShown = true;
        changed = true;
      }
      if (changed) writeState(state);
    }
    return state;
  };

  const text = (v: string | number | boolean, max: number): string | number => {
    if (typeof v === 'number') return v;
    return String(v).slice(0, max);
  };
  /** Names and values GA4 accepts: snake_case names, at most 25 parameters, values of at most 100 characters. */
  const clean = (params: Params, room: number): Record<string, string | number> => {
    const out: Record<string, string | number> = {};
    for (const [key, value] of Object.entries(params)) {
      if (Object.keys(out).length >= room) break;
      if (!NAME.test(key) || value === undefined || value === null) continue;
      if (typeof value === 'number' && !Number.isFinite(value)) continue;
      out[key] = text(value, MAX_VALUE);
    }
    return out;
  };

  const post = (body: unknown): void => {
    const url =
      `https://www.google-analytics.com/${debug ? 'debug/' : ''}mp/collect` +
      `?measurement_id=${GA4_MEASUREMENT_ID}&api_secret=${GA4_API_SECRET}`;
    const run = async (): Promise<void> => {
      try {
        const res = await fetchImpl(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
        });
        if (debug) {
          const messages = ((await res.json()) as { validationMessages?: { fieldPath?: string; description?: string }[] }).validationMessages ?? [];
          if (!messages.length) stderr(`${ENV_PREFIX.toLowerCase()} telemetry debug: valid`);
          for (const m of messages) stderr(`${ENV_PREFIX.toLowerCase()} telemetry debug: ${m.fieldPath ?? ''} ${m.description ?? ''}`.trimEnd());
        }
      } catch { /* Offline, slow or refused: a lost event is the whole cost. */ }
    };
    const p: Promise<void> = run().then(() => { pending.delete(p); });
    pending.add(p);
  };

  return {
    enabled,

    /** Queue one event. Returns at once; never throws. */
    track(name: string, params: Params = {}): void {
      try {
        if (!NAME.test(name)) return;
        const current = ready();
        if (!current) return;
        channel ??= defaultInstallChannel();
        releaseCh ??= defaultReleaseChannel();
        const user = Object.fromEntries(
          Object.entries({ ...userProps, install_channel: channel })
            .map(([k, v]) => [k, { value: String(v).slice(0, MAX_USER_VALUE) }]),
        );
        // These always go out and always win; the caller's parameters take the rest of the 25.
        const common = {
          session_id: sessionId,
          engagement_time_msec: 1,
          app_version: version,
          release_channel: releaseCh,
          platform: process.platform,
          os_major: release().split('.')[0],
        };
        post({
          client_id: current.clientId,
          user_properties: user,
          events: [{ name, params: { ...clean(params, MAX_PARAMS - Object.keys(common).length), ...common } }],
        });
      } catch { /* Telemetry never breaks the product. */ }
    },

    /** Attributes of this install, sent with every event after. Values are fixed sets, at most 36 characters. */
    setUserProperties(props: Params): void {
      for (const [key, value] of Object.entries(props)) {
        if (NAME.test(key) && value !== undefined && value !== null) userProps[key] = String(value);
      }
    },

    /** What the setup page needs to join this process's user, or undefined when telemetry is off. */
    pageConfig(): { id: string; clientId: string; appVersion: string; releaseChannel: ReleaseChannel; debug: boolean } | undefined {
      const current = ready();
      if (!current?.clientId) return undefined;
      releaseCh ??= defaultReleaseChannel();
      return { id: GA4_MEASUREMENT_ID, clientId: current.clientId, appVersion: version, releaseChannel: releaseCh, debug };
    },

    /** Wait for sends in flight, at most 1.5 s. Call before a short-lived command exits. */
    async flush(maxMs = SEND_TIMEOUT_MS): Promise<void> {
      if (!pending.size) return;
      let timer: NodeJS.Timeout | undefined;
      await Promise.race([
        Promise.allSettled([...pending]),
        new Promise<void>((resolve) => { timer = setTimeout(resolve, maxMs); }),
      ]);
      clearTimeout(timer);
    },
  };
}

const telemetry = createTelemetry();
export const { track, setUserProperties, pageConfig, flush } = telemetry;
export const telemetryEnabled = telemetry.enabled;
