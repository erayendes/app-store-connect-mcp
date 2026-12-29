/**
 * Now and then, after something went well, a macOS alert asks for support.
 *
 * Only on a moment worth marking (the first release, the 100th change), at
 * most once a week, never on the day Heimdall was set up, never right after a
 * failed write and never while a run of writes or a confirmation is still
 * going. "Support" or "Don't show this again" ends it for good;
 * ASC_NO_FUNDING=1 turns it off. Every server on the machine shares one state
 * file, so counts add up across profiles and the week counts for all of them.
 */
import { execFile } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { stateDir } from './shared-config.js';
import { dialogOpen } from './native-confirm.js';
import { SUPPORT_URL } from '../clients.js';
import { telemetryEnabled, track } from '../telemetry.js';

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;
const QUIET_MS = 20_000;
const MAX_WAITS = 30;

export interface SupportState {
  firstUse?: number;
  lastShown?: number;
  off?: boolean;
  /** Scenarios already used: shown, or passed while the week was not up. */
  used: string[];
  counts: Record<string, number>;
}

/** What a finished tool call tells the counters. */
export interface SupportEvent {
  tool: string;
  /** The Apple operation behind a raw tool (`customer_review_responses.create`). */
  op?: string;
  /** The profiles that carry that operation. */
  profiles?: string[];
  args: Record<string, unknown>;
  result: unknown;
  /** An approved write that ran. */
  write: boolean;
}

type Ctx = Record<string, string | number | undefined>;
interface Hit { key: string; ctx: Ctx }

export interface Scenario {
  id: string;
  icon: string;
  title: string;
  body: string;
  helped: string;
}

interface Def {
  id: string;
  key: string;
  at: number;
  icon: string;
  title: (c: Ctx) => string;
  body: (c: Ctx) => string;
  helped: string;
}

const appVersion = (c: Ctx) => [c.app, c.version].filter(Boolean).join(' ') || 'Your version';
const plural = (n: unknown, one: string, many: string) => (Number(n) === 1 ? one : many);

// Order is priority: when two land on one call, the first is shown.
const DEFS: Def[] = [
  { id: 'release-1', key: 'release', at: 1, icon: 'paperplane', helped: 'with this release',
    title: () => 'Your first release is on its way',
    body: (c) => `${appVersion(c)} is in review. Heimdall did its part, and I hope it's approved fast.` },
  { id: 'release-5', key: 'release', at: 5, icon: 'paperplane', helped: 'with this release',
    title: () => 'Release five is on its way',
    body: (c) => `${appVersion(c)} is in review. Five releases together, and I hope this one goes through smoothly.` },
  { id: 'release-10', key: 'release', at: 10, icon: 'paperplane', helped: 'with this release',
    title: () => 'Release ten is on its way',
    body: (c) => `${appVersion(c)} makes ten releases with Heimdall. Thanks for the trust, and I hope this one's approved fast.` },
  { id: 'product-1', key: 'product', at: 1, icon: 'cart', helped: 'with this one',
    title: (c) => `Your first ${c.kind} is on its way`,
    body: (c) => `Your ${c.kind}${c.app ? ` for ${c.app}` : ''} is in review. I hope it's approved and sells well.` },
  { id: 'product-10', key: 'product', at: 10, icon: 'cart', helped: 'with this one',
    title: () => 'Ten in-app purchases',
    body: () => `That's the tenth in-app purchase or subscription you've sent with Heimdall. I hope they all sell well.` },
  { id: 'cpp-1', key: 'cpp', at: 1, icon: 'doc.richtext', helped: 'with this page',
    title: () => 'Your first custom page is on its way',
    body: (c) => `Your custom product page${c.app ? ` for ${c.app}` : ''} is in review. I hope it finds the right audience.` },
  { id: 'cpp-5', key: 'cpp', at: 5, icon: 'doc.richtext', helped: 'with this page',
    title: () => 'Custom page five is on its way',
    body: () => `Your fifth custom product page is in review. I hope all five do well.` },
  { id: 'cpp-10', key: 'cpp', at: 10, icon: 'doc.richtext', helped: 'with these pages',
    title: () => 'Ten custom pages',
    body: () => `That makes ten. Doing that by hand would take hours. I hope each one finds its audience.` },
  { id: 'campaign-1', key: 'campaign', at: 1, icon: 'calendar', helped: 'with this one',
    title: (c) => (c.kind === 'offer' ? 'Your first offer is set up' : 'Your first event is on its way'),
    body: (c) => (c.kind === 'offer'
      ? `${c.name ?? 'Your offer'} is ready. I hope it brings people back to your app.`
      : `Your in-app event${c.app ? ` for ${c.app}` : ''} is in review. I hope it brings people back to your app.`) },
  { id: 'campaign-5', key: 'campaign', at: 5, icon: 'calendar', helped: 'with this one',
    title: () => 'Five events and offers',
    body: () => `That makes five. I hope each one pays off.` },
  { id: 'campaign-10', key: 'campaign', at: 10, icon: 'calendar', helped: 'with these',
    title: () => 'Ten events and offers',
    body: () => `That makes ten. I hope your users enjoy every one.` },
  { id: 'price-1', key: 'price', at: 1, icon: 'tag', helped: 'with these prices',
    title: () => 'Prices set in every country',
    body: (c) => `${c.product ?? 'Your product'} now has a price in every country, set in one step. I hope the new prices bring in more.` },
  { id: 'i18n-1', key: 'i18n', at: 1, icon: 'globe', helped: 'with this translation',
    title: (c) => `Now in ${c.n} languages`,
    body: (c) => `${c.app ? `${c.app}'s` : 'Your'} store text is ready in ${c.n} languages. I hope it brings you new users in new countries.` },
  { id: 'upload-1', key: 'upload', at: 1, icon: 'photo.on.rectangle', helped: 'with this upload',
    title: () => 'Screenshots are up',
    body: (c) => `${plural(c.n, 'Your file is', `${c.n} files are`)} uploaded${c.app ? ` to ${c.app}` : ''}. I hope they turn visitors into downloads.` },
  { id: 'testflight-1', key: 'testflight', at: 1, icon: 'hammer', helped: 'with this build',
    title: (c) => `Build ${c.build} is with testers`,
    body: (c) => `It went to ${c.n} ${plural(c.n, 'group', 'groups')} in one step. I hope nobody finds a bug.` },
  { id: 'reply-1', key: 'reply', at: 1, icon: 'hammer', helped: 'with this reply',
    title: () => 'Your reply is posted',
    body: () => `You answered a customer review. I hope the user sees it and raises their rating.` },
  { id: 'developer-1', key: 'developer', at: 1, icon: 'hammer', helped: 'with this setup',
    title: (c) => `${c.item} is ready`,
    body: () => `It's set up, and you never had to open the Developer site. I hope code signing gives you no trouble for a while.` },
  { id: 'diagnose-1', key: 'diagnose', at: 1, icon: 'hammer', helped: 'with this fix',
    title: () => 'Found the failing step',
    body: (c) => `Heimdall found why ${c.workflow ?? 'your build'} failed. I hope the fix is quick and the next build passes.` },
  { id: 'preflight-10', key: 'preflight', at: 10, icon: 'hammer', helped: 'with these checks',
    title: () => 'Ten checks before review',
    body: (c) => `That's ten pre-submission checks with Heimdall. I hope ${c.app ?? 'your app'} goes through without a rejection.` },
  { id: 'write-50', key: 'write', at: 50, icon: 'cup.and.saucer', helped: 'with these changes',
    title: () => '50 changes',
    body: (c) => `You've made 50 changes with Heimdall since ${c.month}. I hope things are going well.` },
  { id: 'write-100', key: 'write', at: 100, icon: 'cup.and.saucer', helped: 'with these changes',
    title: () => '100 changes',
    body: (c) => `That's 100 changes since ${c.month}. Thanks, and I hope your apps keep growing.` },
];

// Shown only inside their window, so "one week" is never said on day 40.
const TIMED = [
  { id: 'week', from: 7, to: 14, writes: 10, title: 'One week with Heimdall', helped: 'this week',
    body: (n: number) => `${n} changes since you started. I hope you're settling in.` },
  { id: 'month', from: 30, to: 45, writes: 25, title: 'One month with Heimdall', helped: 'this month',
    body: (n: number) => `${n} changes so far. I hope Heimdall is part of your routine now.` },
];

const appName = (v: unknown): string | undefined =>
  typeof v === 'string' && v ? v.replace(/\s+\(\d+\)$/, '') : undefined;

const PAGE_TARGETS = new Set(['library', 'version', 'cpp', 'ppo', 'event', 'retention']);
const DEVELOPER_ITEMS: [RegExp, string][] = [
  [/^certificates\./, 'Your certificate'], [/^profiles\./, 'Your provisioning profile'],
  [/^bundle_id/, 'Your bundle ID'], [/^devices\./, 'Your device'],
];

/** The counters one finished call moves. */
export function hits(e: SupportEvent): Hit[] {
  const r = (e.result ?? {}) as Record<string, any>;
  if (r.ok === false) return [];
  const app = appName(r.app) ?? appName(e.args.app);
  const out: Hit[] = [];
  if (e.write) out.push({ key: 'write', ctx: {} });
  switch (e.tool) {
    case 'release__submit':
      if (e.write) out.push({ key: 'release', ctx: { app, version: r.version } });
      break;
    case 'release__submit_items': {
      if (!e.write) break;
      const types = new Set(((r.items ?? e.args.items ?? []) as { type?: string }[]).map((i) => i.type));
      if (types.has('inAppPurchaseVersion') || types.has('subscriptionVersion')) {
        out.push({ key: 'product', ctx: { app, kind: types.has('inAppPurchaseVersion') ? 'in-app purchase' : 'subscription' } });
      }
      if (types.has('appCustomProductPageVersion')) out.push({ key: 'cpp', ctx: { app } });
      if (types.has('appEvent')) out.push({ key: 'campaign', ctx: { app, kind: 'event' } });
      break;
    }
    case 'pricing__make_offer':
      if (e.write && e.args.undo !== true) out.push({ key: 'campaign', ctx: { kind: 'offer', name: e.args.name as string } });
      break;
    case 'pricing__equalize_price':
      if (e.write) out.push({ key: 'price', ctx: { product: e.args.product as string } });
      break;
    case 'metadata_ai__apply_localizations': {
      const n = Array.isArray(r.applied) ? r.applied.length : 0;
      if (e.write && n >= 5) out.push({ key: 'i18n', ctx: { app, n } });
      break;
    }
    case 'media__upload':
      if (e.write && PAGE_TARGETS.has(String(e.args.target))) {
        out.push({ key: 'upload', ctx: { app, n: Array.isArray(e.args.file_paths) ? e.args.file_paths.length : 1 } });
      }
      break;
    case 'testflight__assign_build_to_groups':
      if (e.write) out.push({ key: 'testflight', ctx: { build: e.args.build as string, n: Array.isArray(e.args.groups) ? e.args.groups.length : 1 } });
      break;
    case 'ci__diagnose_run':
      // Only when it found something to point at, not for a run that passed.
      if ((r.actions as any[] | undefined)?.some((a) => a?.issues?.length)) {
        out.push({ key: 'diagnose', ctx: { workflow: (e.args.workflow as string) ?? r.run?.workflow } });
      }
      break;
    case 'preflight__check_version':
      out.push({ key: 'preflight', ctx: { app } });
      break;
  }
  if (e.write && e.op === 'customer_review_responses.create') out.push({ key: 'reply', ctx: {} });
  if (e.write && e.op && e.profiles?.includes('provisioning')) {
    const item = DEVELOPER_ITEMS.find(([re]) => re.test(e.op!))?.[1] ?? 'Your Developer change';
    out.push({ key: 'developer', ctx: { item } });
  }
  return out;
}

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
const monthOf = (t: number) => new Date(t).toLocaleString('en-US', { month: 'long' });

/**
 * Counts the call into `state` and returns the scenario to show, if one is due
 * and allowed now. Every scenario this call reaches is used up, shown or not:
 * one that lands while the week is not up does not come back later, out of place.
 */
export function advance(state: SupportState, e: SupportEvent, now: number): Scenario | undefined {
  const moved = hits(e);
  if (!moved.length) return undefined;
  state.firstUse ??= now;
  const due: Scenario[] = [];
  for (const { key, ctx } of moved) {
    const n = (state.counts[key] = (state.counts[key] ?? 0) + 1);
    for (const d of DEFS) {
      if (d.key !== key || d.at !== n || state.used.includes(d.id)) continue;
      const c = { ...ctx, month: monthOf(state.firstUse) };
      due.push({ id: d.id, icon: d.icon, title: d.title(c), body: d.body(c), helped: d.helped });
    }
  }
  const writes = state.counts.write ?? 0;
  const days = (now - state.firstUse) / DAY_MS;
  for (const t of TIMED) {
    if (state.used.includes(t.id) || days < t.from || days >= t.to || writes < t.writes) continue;
    due.push({ id: t.id, icon: 'cup.and.saucer', title: t.title, body: t.body(writes), helped: t.helped });
  }
  if (!due.length) return undefined;
  due.sort((a, b) => order(a.id) - order(b.id));
  for (const s of due) state.used.push(s.id);
  if (state.off || sameDay(state.firstUse, now)) return undefined;
  if (state.lastShown !== undefined && now - state.lastShown < WEEK_MS) return undefined;
  return due[0];
}
const order = (id: string) => {
  const i = DEFS.findIndex((d) => d.id === id);
  return i === -1 ? DEFS.length + TIMED.findIndex((t) => t.id === id) : i;
};

/** The closing every alert ends with. */
export const closing = (s: Scenario) =>
  `Heimdall is free and built by one person. If it helped ${s.helped}, you can support it.`;

const statePath = (env: NodeJS.ProcessEnv) => join(stateDir(env), 'support.json');
export function readSupportState(env: NodeJS.ProcessEnv = process.env): SupportState {
  try {
    const s = JSON.parse(readFileSync(statePath(env), 'utf8'));
    return { used: [], counts: {}, ...s };
  } catch { return { used: [], counts: {} }; }
}
function writeState(state: SupportState, env: NodeJS.ProcessEnv): void {
  try {
    mkdirSync(dirname(statePath(env)), { recursive: true });
    writeFileSync(statePath(env), JSON.stringify(state));
  } catch { /* A read-only home only costs the alert. */ }
}

export type SupportAnswer = 'support' | 'later' | 'off' | 'unavailable';

const ICON = fileURLToPath(new URL('../../assets/brand/heimdall-icon-rounded-256.png', import.meta.url));
// The Heimdall frame (a black rounded square) with the moment's SF Symbol in
// white, so it reads as Heimdall's and never as a confirmation. The text
// arrives as arguments, never spliced into the script.
const SCRIPT = String.raw`ObjC.import('AppKit');
function run(argv) {
  const [title, body, symbol, fallback] = argv;
  const app = $.NSApplication.sharedApplication;
  app.setActivationPolicy($.NSApplicationActivationPolicyAccessory);
  const alert = $.NSAlert.alloc.init;
  alert.messageText = title;
  alert.informativeText = body;
  let sym = $.NSImage.imageWithSystemSymbolNameAccessibilityDescription(symbol, $());
  if (sym.isNil()) sym = $.NSImage.imageWithSystemSymbolNameAccessibilityDescription('cup.and.saucer', $());
  if (!sym.isNil()) {
    sym = sym.imageWithSymbolConfiguration($.NSImageSymbolConfiguration.configurationWithPointSizeWeight(28, $.NSFontWeightMedium));
    const S = 64, icon = $.NSImage.alloc.initWithSize($.NSMakeSize(S, S));
    icon.lockFocus;
    $.NSColor.blackColor.setFill;
    $.NSBezierPath.bezierPathWithRoundedRectXRadiusYRadius($.NSMakeRect(0, 0, S, S), 14, 14).fill;
    const w = sym.size.width, h = sym.size.height, white = $.NSImage.alloc.initWithSize(sym.size);
    white.lockFocus;
    sym.drawInRect($.NSMakeRect(0, 0, w, h));
    $.NSColor.whiteColor.set;
    $.NSRectFillUsingOperation($.NSMakeRect(0, 0, w, h), $.NSCompositingOperationSourceAtop);
    white.unlockFocus;
    white.drawInRect($.NSMakeRect((S - w) / 2, (S - h) / 2, w, h));
    icon.unlockFocus;
    alert.icon = icon;
  } else {
    const icon = $.NSImage.alloc.initWithContentsOfFile(fallback);
    if (!icon.isNil()) alert.icon = icon;
  }
  alert.addButtonWithTitle('Support');
  alert.addButtonWithTitle('Not now').keyEquivalent = '\u001b';
  alert.showsSuppressionButton = true;
  alert.suppressionButton.title = "Don't show this again";
  app.activateIgnoringOtherApps(true);
  const first = Number(alert.runModal) === Number($.NSAlertFirstButtonReturn);
  if (first) return 'support';
  return Number(alert.suppressionButton.state) === Number($.NSControlStateValueOn) ? 'off' : 'later';
}`;

export function showSupportAlert(s: Scenario): Promise<SupportAnswer> {
  return new Promise((resolve) => {
    execFile('osascript', ['-l', 'JavaScript', '-e', SCRIPT, s.title, `${s.body}\n\n${closing(s)}`, s.icon, ICON], (error, stdout) => {
      const out = stdout.trim();
      resolve(!error && (out === 'support' || out === 'later' || out === 'off') ? out : 'unavailable');
    });
  });
}

export interface SupportOptions {
  env?: NodeJS.ProcessEnv;
  /** False on a read-only server, off macOS, or with the native dialog turned off. */
  enabled: boolean;
  show?: (s: Scenario) => Promise<SupportAnswer>;
  open?: (url: string) => void;
  now?: () => number;
  busy?: () => boolean;
  quietMs?: number;
}

export function createSupport(opts: SupportOptions) {
  const env = opts.env ?? process.env;
  const now = opts.now ?? Date.now;
  const show = opts.show ?? showSupportAlert;
  const open = opts.open ?? ((url: string) => execFile('open', [url], () => {}));
  const busy = opts.busy ?? dialogOpen;
  const quiet = opts.quietMs ?? QUIET_MS;
  const on = opts.enabled && env.ASC_NO_FUNDING !== '1';
  let lastActivity = 0;
  let lastFailure = -Infinity;
  let pending: Scenario | undefined;

  // Waits until the run of calls and any confirmation are over, then asks once.
  const wait = (tries: number) => {
    const t = setTimeout(async () => {
      if (!pending) return;
      if (busy() || now() - lastActivity < quiet) {
        if (tries < MAX_WAITS) wait(tries + 1); else pending = undefined;
        return;
      }
      const s = pending;
      pending = undefined;
      if (now() - lastFailure < 60_000) return;
      const state = readSupportState(env);
      // Another server may have asked in the meantime.
      if (state.off || (state.lastShown !== undefined && now() - state.lastShown < WEEK_MS)) return;
      state.lastShown = now();
      writeState(state, env);
      track('support_alert_shown', { name: s.id });
      const answer = await show(s);
      track('support_alert_answered', { name: s.id, result: answer });
      if (answer === 'support') open(SUPPORT_URL);
      if (answer === 'support' || answer === 'off') {
        const latest = readSupportState(env);
        latest.off = true;
        writeState(latest, env);
      }
    }, quiet);
    t.unref?.();
  };

  return {
    record(e: SupportEvent): void {
      // The counters also feed the milestone statistic, so they run wherever that is on,
      // and the alert only where it is allowed.
      if (!on && !telemetryEnabled()) return;
      if (on) lastActivity = now();
      if (!hits(e).length) return;
      const state = readSupportState(env);
      const seen = state.used.length;
      const due = advance(state, e, now());
      writeState(state, env);
      // Every scenario this call reached, shown or not: the milestone is the moment, not the alert.
      for (const id of state.used.slice(seen)) track('milestone_reached', { name: id });
      if (on && due && now() - lastFailure >= 60_000 && !pending) {
        pending = due;
        wait(0);
      }
    },
    failed(): void {
      lastActivity = lastFailure = now();
    },
  };
}
