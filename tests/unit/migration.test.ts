// V2-M0: every public v1 name (frozen in _internal-docs/api-v1.json) has a row in
// scripts/migration-map.json, so nothing in 1.x silently disappears in 2.0.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');
const api = JSON.parse(readFileSync(resolve(root, '_internal-docs/api-v1.json'), 'utf8'));
const map = JSON.parse(readFileSync(resolve(root, 'scripts/migration-map.json'), 'utf8'));

const categories = [
  'tokens',
  'componentTokens',
  'classes',
  'attributes',
  'jsExports',
  'serverExports',
  'events',
  'storageKeys',
  'cli',
  'blade',
] as const;

describe('migration map (v1 → v2)', () => {
  it('was taken from the 1.x API', () => {
    expect(api.version).toMatch(/^1\./);
    expect(map.from).toBe(api.version);
  });

  for (const cat of categories) {
    it(`maps every v1 ${cat} entry`, () => {
      const missing = (api[cat] as string[]).filter((name) => !(name in map[cat]));
      expect(missing).toEqual([]);
    });
  }

  it('gives every token either a v2 name or a value', () => {
    for (const [name, row] of Object.entries<{ to: string | null; value?: string }>(map.tokens)) {
      expect(row.to ?? row.value, name).toBeTruthy();
      if (row.to) expect(row.to, name).toMatch(/^--gs-[\w-]+$/);
    }
  });

  it('renames danger to error', () => {
    expect(map.tokens['--gs-danger-text'].to).toBe('--gs-color-error');
    expect(map.tokens['--gs-danger'].to).toBe('--gs-color-error-fill');
  });
});
