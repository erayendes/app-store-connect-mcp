import { ConfigError } from './errors.js';
import { PACKAGE } from '../clients.js';
import { readKeychainPassword } from './keychain.js';
import { readSharedConfig, type ReviewsBrand } from './shared-config.js';
import type { JwtCredentials } from './jwt.js';
import type { RateLimitOptions } from './rate-limit.js';

export interface ServerConfig {
  credentials: JwtCredentials;
  /** Required by the sales and finance report endpoints. */
  vendorNumber?: string;
  /** The In-App Purchase key that signs offers. Read from disk or the Keychain only when a tool signs. */
  iapKey?: { keyId: string; privateKey?: string; keychainRef?: string; path?: string };
  /** The API key came from the environment, so what setup saved is not read. */
  credentialsFromEnv?: boolean;
  /** App Store Server API (StoreKit 2) settings. */
  storekit?: {
    /** Optional: the app a StoreKit call goes to when it names none. */
    bundleId?: string;
    appAppleId?: number;
    environment: 'Sandbox' | 'Production';
    /** Paths to Apple's DER root certificates; enables verified decoding. */
    appleRootCerts?: string[];
  };
  /** Blocks every mutating tool. */
  readOnly: boolean;
  /**
   * When to ask the user to confirm (via MCP elicitation) before a mutating
   * tool runs. `strong` is the default — see the note at the assignment.
   */
  confirmWrites: 'off' | 'strong' | 'all';
  /**
   * When the client cannot show a confirmation prompt, ask in a macOS dialog
   * instead of refusing (core/native-confirm.ts). On unless
   * ASC_NATIVE_CONFIRM=0; unset in a hand-built config means off.
   */
  nativeConfirm?: boolean;
  /**
   * Fold the core profile's tools (app lookup, tool search, the media macros)
   * into this profile server. For a channel that runs one process and so
   * cannot register ASC-Core next to it; everywhere else core is its own server.
   */
  withCore?: boolean;
  /**
   * Override the API origin (ASC_BASE_URL) — for tests against a local
   * fixture server. Host-pinning then pins to this origin instead of Apple's.
   */
  baseUrl?: string;
  /**
   * Writes never reach Apple: each mutating call returns what WOULD have been
   * sent (method, path, query, body, risk) after passing validation. Reads run
   * normally. For CI and agent rehearsals.
   */
  dryRun: boolean;
  /**
   * Lowers the proactive pacing budget below Apple's own ceiling.
   *
   * The limiter counts per process, and each process assumes it is the only
   * client of the key. That holds for one editor; it does not hold for a team
   * key driving several agents at once, where the processes together burn the
   * hourly quota and block the humans sharing it.
   */
  rateLimit?: RateLimitOptions;
  /** Optional brand settings for the reviews-AI draft tools (ASC_REVIEWS_*, then setup's answer). */
  reviewsBrand?: ReviewsBrand;
  /**
   * Optional allowlist of directories that `media__upload` may read local files
   * from (`ASC_UPLOAD_DIR`, comma-separated). When set, files whose canonical
   * `realpath` falls outside these directories are rejected.
   */
  uploadDirs?: string[];
}

/**
 * Whether a server's arguments make it read-only: `--read-only`, or the same
 * with `=true` / `=1`. `=false`, `=0` and anything else do not. One rule for
 * the server and for setup, which reads it off client configs to decide how
 * ASC-Core is registered — a reading that differs from the server's would
 * register core more open than the profile it serves beside.
 */
export function readOnlyFromArgs(args: readonly unknown[]): boolean {
  return args.some((a) => a === '--read-only' || a === '--read-only=true' || a === '--read-only=1');
}

/**
 * `ASC_READ_ONLY` as the server reads it: on for "true", "1" and "yes" in any
 * case, off for everything else ("false", "0", "no", empty). A JSON config may
 * hold a boolean or a number; a client passes it on as its text, so `true` and
 * `1` read as on and `false` as off. Wider than the "true" alone it once was,
 * which only ever makes a server stricter.
 */
export function readOnlyFromEnv(value: unknown): boolean {
  if (value === true || value === 1) return true;
  return typeof value === 'string' && ['true', '1', 'yes'].includes(value.trim().toLowerCase());
}

function parseList(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  const items = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : undefined;
}

export function loadConfig(
  argv: string[] = process.argv.slice(2),
  options: { allowMissingCredentials?: boolean } = {}
): ServerConfig {
  const env = process.env;

  const flag = (name: string) => argv.includes(`--${name}`);
  const option = (name: string): string | undefined => {
    const inline = argv.find((a) => a.startsWith(`--${name}=`));
    if (inline) return inline.slice(name.length + 3);
    const idx = argv.indexOf(`--${name}`);
    if (idx !== -1 && argv[idx + 1] && !argv[idx + 1].startsWith('--')) {
      return argv[idx + 1];
    }
    return undefined;
  };

  // The environment wins outright; the shared file (written by `setup`) fills
  // in only when the env carries no credentials at all, so one stray env var
  // can't silently mix two accounts.
  const envHasCreds = Boolean(
    env.ASC_KEY_ID || env.ASC_ISSUER_ID || env.ASC_PRIVATE_KEY ||
    env.ASC_PRIVATE_KEY_KEYCHAIN || env.ASC_PRIVATE_KEY_PATH
  );
  const shared = envHasCreds ? undefined : readSharedConfig(env);

  const keyId = env.ASC_KEY_ID ?? shared?.keyId;
  const issuerId = env.ASC_ISSUER_ID ?? shared?.issuerId;
  const privateKeyPath = env.ASC_PRIVATE_KEY_PATH ?? shared?.privateKeyPath;
  const keychainRef = env.ASC_PRIVATE_KEY_KEYCHAIN ?? shared?.privateKeyKeychain;
  // Resolve the key from the Keychain unless an inline PEM already wins.
  // Precedence: ASC_PRIVATE_KEY > keychain reference > file path.
  const privateKey =
    env.ASC_PRIVATE_KEY ?? (keychainRef ? readKeychainPassword(keychainRef) : undefined);

  const missing: string[] = [];
  if (!keyId) missing.push('ASC_KEY_ID');
  if (!issuerId) missing.push('ASC_ISSUER_ID');
  if (!privateKeyPath && !privateKey) {
    missing.push('ASC_PRIVATE_KEY_PATH (or ASC_PRIVATE_KEY, or ASC_PRIVATE_KEY_KEYCHAIN)');
  }

  if (missing.length && !options.allowMissingCredentials) {
    throw new ConfigError(
      `Missing required configuration: ${missing.join(', ')}.\n` +
        `Either run "npx -y ${PACKAGE} setup" once (shared by every profile), or ` +
        `create an API key at https://appstoreconnect.apple.com/access/integrations/api ` +
        `and set these as environment variables in your MCP client config.`
    );
  }

  const bundleId = env.ASC_BUNDLE_ID ?? shared?.bundleId;

  // A zero or a typo would silently stall every request, so only a positive
  // number counts; anything else falls back to Apple's documented ceiling.
  const positive = (raw: string | undefined) => {
    const n = Number(raw);
    return raw && Number.isFinite(n) && n > 0 ? n : undefined;
  };
  const requestsPerHour = positive(env.ASC_RATE_LIMIT_PER_HOUR);
  const requestsPerMinute = positive(env.ASC_RATE_LIMIT_PER_MINUTE);

  return {
    credentials: {
      keyId: keyId ?? '',
      issuerId: issuerId ?? '',
      privateKeyPath,
      privateKey,
    },
    credentialsFromEnv: envHasCreds,
    iapKey: env.ASC_IAP_KEY_ID || env.ASC_IAP_PRIVATE_KEY || env.ASC_IAP_PRIVATE_KEY_KEYCHAIN || env.ASC_IAP_PRIVATE_KEY_PATH
      ? {
          keyId: env.ASC_IAP_KEY_ID ?? '',
          privateKey: env.ASC_IAP_PRIVATE_KEY,
          keychainRef: env.ASC_IAP_PRIVATE_KEY_KEYCHAIN,
          path: env.ASC_IAP_PRIVATE_KEY_PATH,
        }
      : shared?.iapKeyId
        ? { keyId: shared.iapKeyId, keychainRef: shared.iapPrivateKeyKeychain, path: shared.iapPrivateKeyPath }
        : undefined,
    vendorNumber: env.ASC_VENDOR_NUMBER ?? shared?.vendorNumber,
    // Always present: the StoreKit tools look the app up per call, so a bundle
    // ID is only a default now, not the switch that turns them on.
    storekit: {
          bundleId,
          appAppleId: env.ASC_APP_APPLE_ID
            ? Number(env.ASC_APP_APPLE_ID)
            : shared?.appAppleId,
          // Production unless asked otherwise: a transaction ID a customer
          // sends is a Production one, and setup always defaulted to it.
          environment:
            (env.ASC_ENVIRONMENT ?? shared?.environment) === 'Sandbox'
              ? 'Sandbox'
              : 'Production',
          // Apple's DER root certificates, which the App Store Server Library
          // asks the caller for rather than shipping. Comma-separated paths, or
          // one directory. Unset means the StoreKit reads keep handing back the
          // signed envelope — the honest default, since decoding without
          // verifying would present unverified data as fact.
          appleRootCerts: parseList(env.ASC_APPLE_ROOT_CERTS),
        },
    // Flag, then env, then setup's answer: each can only make it stricter.
    readOnly: readOnlyFromArgs(argv) || readOnlyFromEnv(env.ASC_READ_ONLY) || shared?.writeMode === 'readOnly',
    // `strong` by default: ask on the four levels the risk manifest calls
    // revenue, destructive, infrastructure and access, and stay out of the way
    // on the rest.
    //
    // The two extremes were both tried and both wrong. On by default fired on
    // every write, and a client that declares elicitation but cannot render the
    // form answers `decline` — indistinguishable, in the protocol, from a user
    // refusing — so ordinary writes came back as "you refused" on those
    // clients. Off by default made the misfire go away by removing the guard
    // from the writes that move money and hand out Admin, which is the one
    // place it was worth its cost. This keeps it where the blast radius is.
    confirmWrites:
      flag('confirm') || env.ASC_CONFIRM_WRITES === 'true' || env.ASC_CONFIRM_WRITES === '1'
        ? 'all'
        : flag('no-confirm') ||
            env.ASC_CONFIRM_WRITES === 'false' ||
            env.ASC_CONFIRM_WRITES === '0'
          ? 'off'
          : shared?.writeMode === 'all'
            ? 'all'
            : 'strong',
    nativeConfirm: env.ASC_NATIVE_CONFIRM !== '0' && env.ASC_NATIVE_CONFIRM !== 'false',
    withCore: flag('with-core'),
    baseUrl: env.ASC_BASE_URL || undefined,
    dryRun: flag('dry-run') || env.ASC_DRY_RUN === 'true' || env.ASC_DRY_RUN === '1',
    rateLimit:
      requestsPerHour || requestsPerMinute ? { requestsPerHour, requestsPerMinute } : undefined,
    reviewsBrand:
      env.ASC_REVIEWS_BRAND_VOICE || env.ASC_REVIEWS_BANNED_PHRASES || env.ASC_REVIEWS_SUPPORT_URL
        ? {
            voice: env.ASC_REVIEWS_BRAND_VOICE || undefined,
            bannedPhrases: parseList(env.ASC_REVIEWS_BANNED_PHRASES),
            supportUrl: env.ASC_REVIEWS_SUPPORT_URL || undefined,
          }
        : shared?.reviewsBrand,
    uploadDirs: parseList(env.ASC_UPLOAD_DIR),
  };
}
