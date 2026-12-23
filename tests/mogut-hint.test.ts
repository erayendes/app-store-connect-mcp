import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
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

  it('counts Mogut as installed only where an MCP client has it registered', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mogut-clients-'));
    const file = (name: string, text: string) => {
      writeFileSync(join(dir, name), text);
      return join(dir, name);
    };
    try {
      // A leftover ~/.mogut is not an install: nothing is registered.
      mkdirSync(join(dir, '.mogut'));
      const none = file('none.json', JSON.stringify({ mcpServers: { 'ASC-Core': { command: 'npx' } } }));
      expect(mogutInstalled([none, join(dir, 'missing.json'), file('broken.json', '{')])).toBe(false);
      // Claude Code keeps per-project servers inside ~/.claude.json.
      expect(mogutInstalled([file('claude.json', JSON.stringify({ projects: { '/p': { mcpServers: { mogut: { command: 'npx', args: ['-y', 'mogut'] } } } } }))])).toBe(true);
      expect(mogutInstalled([file('vscode.json', JSON.stringify({ servers: { mogut: { command: 'mogut' } } }))])).toBe(true);
      expect(mogutInstalled([file('config.toml', '[mcp_servers.mogut]\ncommand = "npx"\n')])).toBe(true);
      // The word alone, as a value, is not an entry.
      expect(mogutInstalled([file('other.json', JSON.stringify({ note: 'mogut', mcpServers: {} }))])).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
