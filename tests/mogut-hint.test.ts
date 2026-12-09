import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createMogutHints, mogutInstalled, mogutTopic, MOGUT_SETUP } from '../src/core/mogut-hint.js';

describe('mogutTopic', () => {
  it('reaches a topic only where Mogut does what Heimdall does not', () => {
    expect(mogutTopic('reviews_ai__triage', undefined, {})).toBe('reviews');
    expect(mogutTopic('pricing__equalize_price', undefined, {})).toBe('price');
    expect(mogutTopic('asc_create_app_price_schedule', 'app_price_schedules.create', {})).toBe('price');
    expect(mogutTopic('analytics__get_report', undefined, {})).toBe('report');
    expect(mogutTopic('asc__search_tools', undefined, { query: 'competitor ranking' })).toBe('search');
    expect(mogutTopic('asc__search_tools', undefined, { query: 'apple ads campaigns' })).toBe('search');
    // Heimdall edits the keyword field itself: that search is its own.
    expect(mogutTopic('asc__search_tools', undefined, { query: 'keywords' })).toBeUndefined();
    expect(mogutTopic('pricing__get_app_price', undefined, {})).toBeUndefined();
  });
});

describe('createMogutHints', () => {
  it('says each topic once a session: how to set Mogut up, or which of its tools to call', () => {
    const notInstalled = createMogutHints(() => false);
    const first = notInstalled('pricing__set_iap_price', undefined, {});
    expect(first).toMatch(/^Tell the user: .*purchasing power/);
    expect(first).toContain(MOGUT_SETUP);
    expect(notInstalled('pricing__equalize_price', undefined, {})).toBeUndefined();
    expect(notInstalled('reviews_ai__daily_briefing', undefined, {})).toContain('over the weeks');

    const installed = createMogutHints(() => true);
    expect(installed('analytics__get_report', undefined, {})).toBe(
      'Mogut is installed: call its report_benchmark tool for this. If it is not loaded, find it with mogut_search_tools.'
    );
    expect(installed('nothing__here', undefined, {})).toBeUndefined();
  });

  it('counts Mogut as installed once its folder exists', () => {
    const home = mkdtempSync(join(tmpdir(), 'mogut-home-'));
    try {
      expect(mogutInstalled({ HOME: home })).toBe(false);
      mkdirSync(join(home, '.mogut'));
      expect(mogutInstalled({ HOME: home })).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});
