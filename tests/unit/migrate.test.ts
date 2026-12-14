// @vitest-environment node
// V2-M10: `facade migrate` rewrites 1.x tokens to 2.x from scripts/migration-map.json.
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error -- plain ESM script without types
import { checkSource } from '../../scripts/check.mjs';
// @ts-expect-error -- plain ESM script without types
import { main, migrateSource } from '../../scripts/migrate.mjs';

interface Result {
  text: string;
  changes: { line: number; from: string; to: string }[];
  notes: { line: number; message: string }[];
}
const migrate = (s: string) => migrateSource(s) as Result;
const root = resolve(import.meta.dirname, '../..');

describe('facade migrate', () => {
  it('rewrites 1.x tokens in CSS', () => {
    const { text, changes } = migrate(
      '.x { color: var(--gs-text); padding: var(--gs-space-4); border-radius: var(--gs-radius-md); }',
    );
    expect(text).toBe(
      '.x { color: var(--gs-color-text); padding: var(--gs-space-s); border-radius: var(--gs-radius-m); }',
    );
    expect(changes.map((c) => c.to)).toEqual(['--gs-color-text', '--gs-space-s', '--gs-radius-m']);
  });

  it('rewrites tokens in markup and scripts, not look-alikes', () => {
    const { text } = migrate(
      `<div style="--x: var(--gs-space-4)"></div><script>getComputedStyle(el).getPropertyValue('--gs-text-muted')</script>--gs-space-40`,
    );
    expect(text).toContain('var(--gs-space-s)');
    expect(text).toContain("'--gs-color-text-muted'");
    expect(text).toContain('--gs-space-40'); // not a 1.x token: left alone
  });

  it('is idempotent', () => {
    const css = readFileSync(resolve(root, 'vendor/facade-static/styles/facade.css'), 'utf8')
      .replace(/--(?=[a-z])/g, '--gs-')
      .concat('\n.y { color: var(--gs-brand); gap: var(--gs-space-6); }');
    const once = migrate(css).text;
    expect(migrate(once).changes).toEqual([]);
    expect(migrate(once).text).toBe(once);
  });

  it('leaves 1.x-only tokens alone and says why', () => {
    const { text, notes } = migrate('.b:hover { background: var(--gs-danger-hover); }');
    expect(text).toContain('--gs-danger-hover');
    expect(notes[0].message).toMatch(/no 2\.x token/);
  });

  it('points classes with a 2.x pattern at it, once per class', () => {
    const { notes } = migrate('<button class="gs-btn">A</button><button class="gs-btn">B</button>');
    expect(notes).toHaveLength(1);
    expect(notes[0].message).toMatch(/^\.gs-btn still works; 2\.x:/);
  });

  it('migrates the 1.x playground into pages that pass facade check', () => {
    // The committed sources, not playground/components: that is generated, so CI doesn't have it yet.
    const dir = resolve(root, 'playground/src/sections');
    const pages = readdirSync(dir).filter((f) => f.endsWith('.html'));
    expect(pages.length).toBeGreaterThan(5);
    const problems: { rule: string; severity: string }[] = pages.flatMap((p) =>
      checkSource(migrate(readFileSync(join(dir, p), 'utf8')).text, p),
    );
    // Zero errors (exit criterion); warnings only point at 2.x patterns, never at a 1.x token.
    expect(problems.filter((p) => p.severity === 'error')).toEqual([]);
    expect(problems.filter((p) => p.rule === 'deprecated-token')).toEqual([]);
  });

  it('CLI writes files, and --dry-run does not', () => {
    const dir = mkdtempSync(join(tmpdir(), 'facade-migrate-'));
    const file = join(dir, 'app.css');
    writeFileSync(file, '.a { color: var(--gs-text); }');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      expect(main(['--dry-run', dir])).toBe(0);
      expect(readFileSync(file, 'utf8')).toContain('--gs-text)');
      expect(main([dir])).toBe(0);
      expect(readFileSync(file, 'utf8')).toBe('.a { color: var(--gs-color-text); }');
      expect(main([])).toBe(2);
    } finally {
      log.mockRestore();
      vi.spyOn(console, 'error').mockRestore();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
