import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { advance, closing, createSupport, hits, readSupportState, type SupportAnswer, type SupportEvent, type SupportState } from '../src/core/support.js';
import { track } from '../src/telemetry.js';

vi.mock('../src/telemetry.js', () => ({ track: vi.fn(), telemetryEnabled: () => false }));

const DAY = 86_400_000;
const T0 = new Date('2026-12-01T10:00:00').getTime();
const fresh = (): SupportState => ({ used: [], counts: {} });
const write = (tool: string, extra: Partial<SupportEvent> = {}): SupportEvent =>
  ({ tool, args: {}, result: {}, write: true, ...extra });

describe('support: what a call counts', () => {
  it('counts a release, and by kind what release__submit_items sent', () => {
    expect(hits(write('release__submit', { result: { app: 'Ask Quran (123)', version: '2.4' } })))
      .toEqual([{ key: 'write', ctx: {} }, { key: 'release', ctx: { app: 'Ask Quran', version: '2.4' } }]);
    const items = hits(write('release__submit_items', { result: { items: [{ type: 'subscriptionVersion' }, { type: 'appCustomProductPageVersion' }, { type: 'appEvent' }] } }));
    expect(items.map((h) => h.key)).toEqual(['write', 'product', 'cpp', 'campaign']);
    expect(items[1].ctx.kind).toBe('subscription');
  });

  it('counts nothing for a macro that stopped part-way', () => {
    expect(hits(write('release__submit', { result: { ok: false } }))).toEqual([]);
  });

  it('knows a review reply and a Developer change by their operation', () => {
    expect(hits(write('x', { op: 'customer_review_responses.create' })).map((h) => h.key)).toEqual(['write', 'reply']);
    const dev = hits(write('x', { op: 'certificates.create', profiles: ['provisioning'] }));
    expect(dev[1]).toEqual({ key: 'developer', ctx: { item: 'Your certificate' } });
  });

  it('counts a diagnosis only when it points at an issue, and only page uploads', () => {
    const run = (issues: unknown[]) => hits({ tool: 'ci__diagnose_run', args: { workflow: 'Release' }, result: { actions: [{ issues }] }, write: false });
    expect(run([])).toEqual([]);
    expect(run([{ message: 'x' }])).toEqual([{ key: 'diagnose', ctx: { workflow: 'Release' } }]);
    expect(hits(write('media__upload', { args: { target: 'build_upload_file' } })).map((h) => h.key)).toEqual(['write']);
    expect(hits(write('media__upload', { args: { target: 'version', file_paths: ['a', 'b'] } }))[1]).toEqual({ key: 'upload', ctx: { app: undefined, n: 2 } });
  });
});

describe('support: when it asks', () => {
  it('never on the day Heimdall was first used, and that moment does not come back', () => {
    const s = fresh();
    expect(advance(s, write('release__submit'), T0)).toBeUndefined();
    expect(s.used).toContain('release-1');
    expect(advance(s, write('release__submit'), T0 + DAY)).toBeUndefined();
  });

  it('shows the first release the next day, then waits a week', () => {
    const s = fresh();
    advance(s, write('pricing__set_subscription_price'), T0);
    const first = advance(s, write('release__submit', { result: { app: 'Ask Quran (1)', version: '2.4' } }), T0 + DAY)!;
    expect(first.title).toBe('Your first release is on its way');
    expect(first.body).toMatch(/^Ask Quran 2\.4 is in review\./);
    expect(closing(first)).toBe('Heimdall is free and built by one person. If it helped with this release, you can support it.');
    s.lastShown = T0 + DAY;
    s.counts.cpp = 0;
    expect(advance(s, write('release__submit_items', { result: { items: [{ type: 'appCustomProductPageVersion' }] } }), T0 + 3 * DAY)).toBeUndefined();
    expect(s.used).toContain('cpp-1');
  });

  it('picks by priority when one call reaches two moments, and uses up both', () => {
    const s = { ...fresh(), firstUse: T0, counts: { write: 49 } };
    const due = advance(s, write('release__submit'), T0 + 2 * DAY)!;
    expect(due.id).toBe('release-1');
    expect(s.used).toEqual(['release-1', 'write-50']);
  });

  it('says "one week" only inside its window, and never once turned off', () => {
    const s = { ...fresh(), firstUse: T0, counts: { write: 9 } };
    expect(advance(s, write('x'), T0 + 8 * DAY)?.title).toBe('One week with Heimdall');
    const late = { ...fresh(), firstUse: T0, counts: { write: 9 } };
    expect(advance(late, write('x'), T0 + 20 * DAY)).toBeUndefined();
    const off = { ...fresh(), firstUse: T0, off: true };
    expect(advance(off, write('release__submit'), T0 + DAY)).toBeUndefined();
  });
});

describe('support: the alert', () => {
  afterEach(() => vi.useRealTimers());

  const setup = (answer: SupportAnswer) => {
    vi.useFakeTimers();
    const env = { ASC_STATE_DIR: mkdtempSync(join(tmpdir(), 'support-')) };
    let clock = T0 + DAY;
    const show = vi.fn(async (): Promise<SupportAnswer> => answer);
    const open = vi.fn();
    const support = createSupport({ env, enabled: true, show, open, now: () => clock, busy: () => false, quietMs: 1000 });
    // The first use is a day before, so the setup day rule does not apply.
    support.record(write('x'));
    const s = readSupportState(env);
    s.firstUse = T0;
    s.used = [];
    writeFileSync(join(env.ASC_STATE_DIR, 'support.json'), JSON.stringify(s));
    return { env, show, open, support, tick: (ms: number) => { clock += ms; return vi.advanceTimersByTimeAsync(ms); } };
  };

  it('waits for the calls to stop, opens the page on Support and never asks again', async () => {
    const { env, show, open, support, tick } = setup('support');
    support.record(write('release__submit'));
    await tick(500);
    expect(show).not.toHaveBeenCalled();
    await tick(1500);
    expect(show).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledWith('https://buymeacoffee.com/erayendes');
    expect(readSupportState(env).off).toBe(true);
  });

  it('stays quiet after a failed write, and "Not now" leaves it on', async () => {
    const a = setup('later');
    a.support.failed();
    a.support.record(write('release__submit'));
    await a.tick(5000);
    expect(a.show).not.toHaveBeenCalled();
    vi.useRealTimers();
    const b = setup('later');
    b.support.record(write('release__submit'));
    await b.tick(5000);
    expect(b.show).toHaveBeenCalledOnce();
    expect(readSupportState(b.env).off).toBeUndefined();
  });

  it('reports that it was shown, then what the user chose', async () => {
    for (const answer of ['support', 'later', 'off', 'unavailable'] as const) {
      const { show, support, tick } = setup(answer);
      vi.mocked(track).mockClear();
      let choose!: (a: typeof answer) => void;
      show.mockImplementation(() => new Promise((resolve) => { choose = resolve; }));
      support.record(write('release__submit'));
      const alerts = () => vi.mocked(track).mock.calls.filter(([name]) => name.startsWith('support_alert'));
      expect(alerts()).toEqual([]);
      await tick(2000);
      expect(alerts()).toEqual([['support_alert_shown', { name: 'release-1' }]]);
      choose(answer);
      await tick(0);
      expect(alerts()[1]).toEqual(['support_alert_answered', { name: 'release-1', result: answer }]);
      vi.useRealTimers();
    }
  });

  it('does nothing when off by env', () => {
    const show = vi.fn();
    const support = createSupport({ env: { ASC_NO_FUNDING: '1', ASC_STATE_DIR: mkdtempSync(join(tmpdir(), 'support-')) }, enabled: true, show });
    support.record(write('release__submit'));
    expect(show).not.toHaveBeenCalled();
  });
});
