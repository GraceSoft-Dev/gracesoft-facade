// docs/FEATURES.md must mention every public function, constant, CLI command and data attribute.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');
const doc = readFileSync(resolve(root, 'docs/FEATURES.md'), 'utf8');
const mentioned = (name: string) => new RegExp(`\`[^\`]*\\b${name}\\b[^\`]*\``).test(doc);

describe('docs/FEATURES.md', () => {
  it('documents every facade.js export', async () => {
    document.documentElement.setAttribute('data-gs-no-auto-init', '');
    const mod = await import('../../src/js/index');
    expect(Object.keys(mod).filter((k) => !mentioned(k))).toEqual([]);
  });

  it('documents every server and icons export', async () => {
    const server = await import('@gracesoft-dev/facade/server');
    const icons = await import('@gracesoft-dev/facade/icons');
    const keys = [...Object.keys(server), ...Object.keys(icons)];
    expect(keys.filter((k) => !mentioned(k))).toEqual([]);
  });

  it('documents every CLI command', () => {
    const cli = readFileSync(resolve(root, 'bin/facade.mjs'), 'utf8');
    const commands = [...cli.matchAll(/command === '(\w+)'/g)].map((m) => m[1]);
    expect(commands.length).toBeGreaterThanOrEqual(4);
    for (const c of commands) expect(doc, c).toContain(`facade ${c}`);
  });

  it('documents every data-gs-* attribute the code reads', () => {
    const files = readdirSync(resolve(root, 'src/js')).filter((f) => f.endsWith('.ts'));
    const attrs = new Set<string>();
    for (const f of files) {
      for (const m of readFileSync(resolve(root, 'src/js', f), 'utf8').matchAll(/data-gs-[a-z-]+/g))
        attrs.add(m[0]);
    }
    // Internal markers that products never write themselves.
    attrs.delete('data-gs-announcer');
    expect([...attrs].filter((a) => !doc.includes(a))).toEqual([]);
  });

  it('documents every Blade component', () => {
    const dir = resolve(root, 'adapters/blade/resources/views/components');
    const components = readdirSync(dir).map((f) => f.replace('.blade.php', ''));
    expect(components.filter((c) => !doc.includes(`<x-gs::${c}`))).toEqual([]);
  });
});
