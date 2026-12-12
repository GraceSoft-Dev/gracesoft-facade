// V2-M1 / checklist §1: every token in gracesoft-facade-static (vendored snapshot) has a 2.x
// counterpart behind the --gs- prefix with the same value. Colours are compared resolved, in
// both themes, because Facade's roles read the per-product accent scale in between.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readTokenCss, readTokens, TokenResolver, type Theme } from '../helpers/tokens';

const vendor = resolve(import.meta.dirname, '../../vendor/facade-static');
const staticTokens = readTokens(readTokenCss(resolve(vendor, 'styles/tokens.css')));
const tokens = readTokens();

/** Static names that would collide with 1.x colour tokens (docs/PROGRESS-V2.md). */
const RENAMED: Record<string, string> = {
  '--border': '--gs-stroke',
  '--border-strong': '--gs-stroke-strong',
  '--border-field': '--gs-stroke-field',
  '--focus-ring': '--gs-focus-outline',
};
const toV2 = (name: string) => RENAMED[name] ?? `--gs-${name.slice(2)}`;

/** Facade adds metric-matched fallback faces after the first family; the rest is static's. */
const FONT_STACKS = new Set(['--font-sans', '--font-serif', '--font-mono']);

/** Shipped as a file (dist/grain.svg), so strict CSPs need no `img-src data:`; see grain.css. */
const DIFFERS = new Set(['--grain-texture']);

const prefixVars = (value: string) =>
  value.replace(/var\((--[\w-]+)/g, (_m, n: string) => `var(${toV2(n)}`);

function normalise(value: string): string {
  return value
    .replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, '#$1$2$3')
    .replace(/\/\s*(0?\.\d+)\)/g, (_m, a: string) => `/ ${Math.round(Number(a) * 100)}%)`)
    .replace(/\s+/g, ' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/,\s*/g, ', ')
    .toLowerCase()
    .trim();
}

const isColour = (name: string) => name.startsWith('--color-');

describe('token parity with gracesoft-facade-static', () => {
  it('reads the vendored snapshot', () => {
    const source = JSON.parse(readFileSync(resolve(vendor, 'SOURCE.json'), 'utf8'));
    expect(source.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(staticTokens.size).toBeGreaterThan(250);
  });

  it('has a 2.x counterpart for every static token', () => {
    const missing = [...staticTokens.keys()].filter((n) => !tokens.has(toV2(n)));
    expect(missing).toEqual([]);
  });

  it('matches every non-colour value', () => {
    for (const [name, value] of staticTokens) {
      if (isColour(name) || DIFFERS.has(name)) continue;
      const ours = tokens.get(toV2(name))!;
      if (FONT_STACKS.has(name)) {
        const first = (s: string) => s.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
        expect(first(ours), name).toBe(first(value));
        continue;
      }
      expect(normalise(ours), name).toBe(normalise(prefixVars(value)));
    }
  });

  for (const theme of ['light', 'dark'] as Theme[]) {
    it(`resolves every colour to the same value (${theme})`, () => {
      const theirs = new TokenResolver(staticTokens, theme);
      const ours = new TokenResolver(tokens, theme);
      for (const name of [...staticTokens.keys()].filter(isColour))
        expect(ours.color(toV2(name)), name).toEqual(theirs.color(name));
    });
  }
});

describe('generated token files', () => {
  it('match scripts/tokens/tokens.config.mjs and the migration map', async () => {
    // @ts-expect-error: plain ESM script without types
    const { generate } = await import('../../scripts/tokens/generate.mjs');
    const out: Record<string, string> = await generate();
    const root = resolve(import.meta.dirname, '../..');
    for (const [file, css] of Object.entries(out))
      expect(readFileSync(resolve(root, file), 'utf8'), `${file} is stale`).toBe(css);
  });
});

describe('fluid type hits the spec at each tier start', () => {
  /** Evaluates clamp/min/max of rem + vw at a viewport width (px). */
  const px = (expr: string, vw: number) =>
    Function(
      'clamp',
      'min',
      'max',
      `return ${expr.replace(/(-?[\d.]+)rem/g, '($1*16)').replace(/(-?[\d.]+)vw/g, `($1*${vw}/100)`)}`,
    )(
      (lo: number, v: number, hi: number) => Math.min(Math.max(v, lo), hi),
      Math.min,
      Math.max,
    ) as number;
  const spec = {
    display: [40, 56, 72, 88],
    h1: [34, 44, 56, 64],
    h2: [28, 36, 44, 48],
    h3: [24, 30, 36, 40],
    h4: [20, 24, 28, 30],
    h5: [18, 20, 22, 24],
    h6: [16, 16, 18, 18],
    body: [16, 16, 18, 18],
    button: [15, 15, 16, 16],
  };
  for (const [role, sizes] of Object.entries(spec)) {
    it(role, () => {
      const expr = tokens.get(`--gs-text-${role}-size-base`)!;
      expect(tokens.get(`--gs-text-${role}-size`)).toBe(`var(--gs-text-${role}-size-base)`);
      [320, 640, 1024, 1440].forEach((vw, i) => expect(px(expr, vw)).toBeCloseTo(sizes[i], 1));
    });
  }
});
