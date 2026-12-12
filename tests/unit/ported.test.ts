// V2-M5: the files ported from gracesoft-facade-static stay in step with the vendored snapshot,
// and every --gs-* custom property the built CSS reads is defined somewhere.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');

describe('ported static CSS', () => {
  it('matches vendor/facade-static (run node scripts/port-static.mjs)', async () => {
    // @ts-expect-error: plain ESM script without types
    const { port } = await import('../../scripts/port-static.mjs');
    const out: Record<string, string> = await port();
    expect(Object.keys(out).length).toBeGreaterThan(25);
    for (const [file, css] of Object.entries(out))
      expect(readFileSync(resolve(root, file), 'utf8'), `${file} is stale`).toBe(css);
  });
});

describe('dist/ print and grain', () => {
  const css = readFileSync(resolve(root, 'dist/components.css'), 'utf8');

  it('prints light, without chrome, only in @media print', () => {
    const print = css.slice(css.indexOf('@layer facade.print {'));
    expect(print).toMatch(/@media print \{[\s\S]*color-scheme: light !important/);
    expect(print.slice(0, print.indexOf('@media print'))).not.toMatch(/display|color/);
  });

  it('loads the grain tile as a file, never as a data: URI', () => {
    expect(css).not.toContain('data:image');
    expect(css).toMatch(/url\(["']?\.?\/?grain\.svg/);
    expect(readFileSync(resolve(root, 'dist/grain.svg'), 'utf8')).toContain('feTurbulence');
  });
});

describe('dist/facade.css', () => {
  const css = readFileSync(resolve(root, 'dist/facade.css'), 'utf8');
  // Properties a component sets inline or per instance, read with a fallback.
  const defined = new Set([...css.matchAll(/(--gs-[\w-]+)\s*:/g)].map((m) => m[1]));

  it('defines every --gs-* property it reads without a fallback', () => {
    const missing = new Set<string>();
    for (const m of css.matchAll(/var\(\s*(--gs-[\w-]+)\s*\)/g))
      if (!defined.has(m[1])) missing.add(m[1]);
    expect([...missing]).toEqual([]);
  });

  it('declares the Facade layer order first', () => {
    expect(css).toMatch(
      /^\/\*![^\n]*\*\/\n@layer facade\.reset, facade\.tokens, facade\.base, facade\.components, facade\.utilities, facade\.print;/,
    );
  });
});

describe('cascade layers in dist/', () => {
  /** Top-level statements outside any block: only layer, @property and @font-face may live there. */
  const topLevel = (css: string) => {
    const out: string[] = [];
    let depth = 0;
    let start = 0;
    const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (c === '{') {
        if (depth === 0) out.push(src.slice(start, i).trim());
        depth++;
      } else if (c === '}') {
        depth--;
        if (depth === 0) start = i + 1;
      } else if (c === ';' && depth === 0) {
        out.push(src.slice(start, i).trim());
        start = i + 1;
      }
    }
    return out.filter(Boolean);
  };

  for (const file of ['tokens.css', 'components.css', 'utilities.css', 'facade.css', 'fonts.css'])
    it(`${file} has no unlayered rules`, () => {
      const css = readFileSync(resolve(root, 'dist', file), 'utf8');
      const stray = topLevel(css).filter((s) => !/^@(layer|property|font-face)\b/.test(s));
      expect(stray).toEqual([]);
    });

  it('keeps utilities.css out of facade.css (V2-D6)', () => {
    const facade = readFileSync(resolve(root, 'dist/facade.css'), 'utf8');
    expect(facade).not.toContain('@layer facade.utilities {');
    expect(readFileSync(resolve(root, 'dist/utilities.css'), 'utf8')).toContain(
      '@layer facade.utilities {',
    );
  });
});
