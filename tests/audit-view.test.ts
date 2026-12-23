/**
 * `audit`: the write log as a page. It is built from what the log already
 * masked, opened from disk, and must survive a torn line and a value that
 * tries to close its script.
 */
import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readAuditLog, renderAuditPage, runAudit } from '../src/audit-view.js';

const entry = (over: object = {}) => ({
  at: '2026-11-24T04:50:09.239Z', tool: 'pricing__equalize_price', risk: 'revenue',
  confirmation: 'macOS dialog', outcome: 'error', args: { app: 'Hydramic', price: '29.99' },
  error: 'Network error: fetch failed.', ...over,
});

describe('the audit page', () => {
  it('reads every whole line and skips a torn one', () => {
    const dir = mkdtempSync(join(tmpdir(), 'asc-audit-'));
    writeFileSync(join(dir, 'audit.jsonl'), `${JSON.stringify(entry())}\n{"at":"2026-11-24T05:00:00Z","tool":"x"}\n{"at": "torn`);
    expect(readAuditLog({ ASC_STATE_DIR: dir })).toHaveLength(2);
    expect(readAuditLog({ ASC_STATE_DIR: join(dir, 'missing') })).toEqual([]);
  });

  it('says what each tool does, and a value cannot close the script', () => {
    const page = renderAuditPage([entry({ error: '</script><script>alert(1)</script>' })]);
    const script = page.split('<script>')[1].split('</script>')[0];
    expect(() => new Function(script)).not.toThrow();
    expect(script).toContain('\\u003c/script>');
    expect(script).toMatch(/"what":"Set one anchor price/);
  });

  it('writes the page next to the log, readable only by this user, without opening it when asked', () => {
    const dir = mkdtempSync(join(tmpdir(), 'asc-audit-'));
    writeFileSync(join(dir, 'audit.jsonl'), `${JSON.stringify(entry())}\n`);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const path = runAudit({ open: false }, { ASC_STATE_DIR: dir });
    expect(path).toBe(join(dir, 'audit.html'));
    expect(readFileSync(path, 'utf8')).toContain('What Heimdall changed');
    if (process.platform !== 'win32') expect(statSync(path).mode & 0o777).toBe(0o600);
    vi.restoreAllMocks();
  });

  it('embeds accessible control border tokens and unified focus-visible outlines', () => {
    const page = renderAuditPage([entry()]);
    expect(page).toContain('--border-control: #767680;');
    expect(page.match(/--border-control:\s*#6b6b76;/g)).toHaveLength(2);
    expect(page).not.toMatch(/outline\s*:\s*none/i);
    expect(page).toContain('outline: 2px solid var(--accent);');
    expect(page).toContain('outline-offset: 2px;');
  });

  it('includes responsive reflow rules, focusable scroll wrapper styles, and a persistent live status region', () => {
    const page = renderAuditPage([entry()]);
    expect(page).toContain('.table-wrap { overflow-x: auto; max-width: 100%;');
    expect(page).toMatch(/\.table-wrap:focus-visible\s*\{[^}]*--accent[^}]*--accent-ring/);
    expect(page).toContain('@media (max-width: 640px)');
    expect(page).toContain('<p id="status" class="status" role="status" aria-live="polite" aria-atomic="true"></p>');
    expect(page.indexOf('id="status"')).toBeLessThan(page.indexOf('<div id="list"></div>'));
  });

  it('renders semantic table structure, keyboard-focusable wrapper, and polite live status updates', () => {
    interface MockNode {
      tag: string;
      className: string;
      textContent: string;
      value: string;
      attrs: Record<string, string>;
      children: MockNode[];
      listeners: Record<string, Array<() => void>>;
      appendChild(child: MockNode): MockNode;
      setAttribute(name: string, value: string): void;
      addEventListener(type: string, fn: () => void): void;
      dispatch(type: string): void;
      innerHTML: string;
    }
    const makeNode = (tag: string): MockNode => {
      const node: MockNode = {
        tag: tag.toLowerCase(),
        className: '',
        textContent: '',
        value: '',
        attrs: {},
        children: [],
        listeners: {},
        appendChild(child: MockNode) { node.children.push(child); return child; },
        setAttribute(name: string, val: string) { node.attrs[name] = String(val); },
        addEventListener(type: string, fn: () => void) { (node.listeners[type] ||= []).push(fn); },
        dispatch(type: string) { (node.listeners[type] || []).forEach((fn) => fn()); },
        get innerHTML() { return ''; },
        set innerHTML(_v: string) { node.children = []; },
      };
      return node;
    };
    const runPage = (entries: ReturnType<typeof entry>[]) => {
      const page = renderAuditPage(entries);
      const script = page.split('<script>')[1].split('</script>')[0];
      const nodes: Record<string, MockNode> = {
        app: makeNode('select'),
        day: makeNode('select'),
        outcome: makeNode('select'),
        status: makeNode('p'),
        list: makeNode('div'),
      };
      const doc = {
        getElementById: (id: string) => nodes[id] ?? null,
        createElement: (tag: string) => makeNode(tag),
      };
      class MockOption {
        tag = 'option';
        className = '';
        textContent: string;
        value: string;
        attrs: Record<string, string> = {};
        children: MockNode[] = [];
        listeners: Record<string, Array<() => void>> = {};
        innerHTML = '';
        constructor(text: string, value: string) {
          this.textContent = text;
          this.value = value;
        }
        appendChild(child: MockNode) { return child; }
        setAttribute() {}
        addEventListener() {}
        dispatch() {}
      }
      new Function('document', 'Option', script)(doc, MockOption);
      return nodes;
    };

    // Single write (singular status + semantic table + focusable region)
    const single = runPage([entry({ outcome: 'ok', error: undefined })]);
    expect(single.status.textContent).toBe('Showing 1 write.');
    expect(single.list.children).toHaveLength(1);
    const wrap = single.list.children[0];
    expect(wrap.tag).toBe('div');
    expect(wrap.className).toBe('table-wrap');
    expect(wrap.attrs).toEqual({ tabindex: '0', role: 'region', 'aria-label': 'Write log entries' });
    const table = wrap.children[0];
    expect(table.tag).toBe('table');
    const [caption, thead, tbody] = table.children;
    expect(caption.tag).toBe('caption');
    expect(caption.className).toBe('sr-only');
    expect(caption.textContent).toBe('Write log entries');
    expect(thead.tag).toBe('thead');
    expect(thead.children[0].tag).toBe('tr');
    const headers = thead.children[0].children;
    expect(headers.map((h) => h.textContent)).toEqual(['When', 'What', 'Change', 'Asked', 'Result']);
    expect(headers.every((h) => h.tag === 'th' && h.attrs.scope === 'col')).toBe(true);
    expect(tbody.tag).toBe('tbody');
    expect(tbody.children).toHaveLength(1);

    // Multiple writes + filtering + filtered empty state
    const multi = runPage([
      entry({ at: '2026-11-24T04:50:09.239Z', outcome: 'error' }),
      entry({ at: '2026-11-25T06:10:00.000Z', outcome: 'ok', error: undefined, args: { app: 'OtherApp' } }),
    ]);
    expect(multi.status.textContent).toBe('Showing 2 writes.');
    expect(multi.list.children[0].children[0].children[2].children).toHaveLength(2);

    multi.outcome.value = 'ok';
    multi.outcome.dispatch('change');
    expect(multi.status.textContent).toBe('Showing 1 of 2 writes.');
    expect(multi.list.children[0].children[0].children[2].children).toHaveLength(1);

    multi.outcome.value = 'not run';
    multi.outcome.dispatch('change');
    expect(multi.status.textContent).toBe('Showing 0 of 2 writes.');
    expect(multi.list.children).toHaveLength(1);
    expect(multi.list.children[0].tag).toBe('p');
    expect(multi.list.children[0].className).toBe('empty');
    expect(multi.list.children[0].textContent).toBe('No writes match these filters.');

    // Empty log state (no .table-wrap tab stop)
    const empty = runPage([]);
    expect(empty.status.textContent).toBe('0 writes in the log.');
    expect(empty.list.children).toHaveLength(1);
    expect(empty.list.children[0].tag).toBe('p');
    expect(empty.list.children[0].className).toBe('empty');
    expect(empty.list.children[0].textContent).toBe('Heimdall has not been asked to change anything yet.');
  });
});
