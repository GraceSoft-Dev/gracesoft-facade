// Contrast audit for the 2.x colour roles (both themes), the per-product accent scale, and the
// 1.x aliases in compat-v1.css. A failing pair is a build failure (V2-M1).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrast, readTokens, TokenResolver, type Theme } from '../helpers/tokens';

const tokens = readTokens();
const themes: Theme[] = ['light', 'dark'];
const STATUS = ['error', 'warning', 'success', 'info'];
/** Surfaces a control or its edge can rest on, then those plus the hover state. */
const RESTING = [
  ...['desk', 'bg', 'bg-alt', 'bg-quiet'],
  ...['surface', 'surface-raised', 'surface-float', 'surface-quiet'],
];
const SURFACES = [...RESTING, 'surface-hover'];
const CARDS = ['yellow', 'pink', 'blue', 'green'].map((x) => `card-${x}`);
const CODE = ['keyword', 'string', 'number', 'function', 'tag', 'comment', 'punctuation'];
const c = (role: string) => `--gs-color-${role}`;

type Pair = [fg: string, bg: string, min: number];

/** Static's audit list (tools/contrast.mjs), plus the focus ring on kanban cards. */
function pairs(): Pair[] {
  const list: Pair[] = [];
  const on = (fg: string, bgs: string[], min: number) => {
    for (const bg of bgs) list.push([c(fg), c(bg), min]);
  };
  const subtle = STATUS.map((s) => `${s}-subtle`);
  on('text', [...SURFACES, 'surface-inset', 'accent-subtle', ...subtle, ...CARDS], 4.5);
  on('text-muted', [...SURFACES, 'surface-inset', ...CARDS], 4.5);
  on('placeholder', ['surface-inset', 'surface'], 4.5);
  on('text-disabled', [...SURFACES, 'surface-inset'], 3);
  for (const fg of ['accent', 'accent-hover']) on(fg, [...SURFACES, 'accent-subtle'], 4.5);
  on('link', SURFACES, 4.5);
  on('on-accent', ['accent-fill', 'accent-fill-hover'], 4.5);
  on('accent-fill', [...RESTING, 'surface-inset'], 3);
  on('focus-ring', [...SURFACES, 'surface-inset', ...CARDS], 3);
  on('border-strong', RESTING, 3);
  on('border-field', [...RESTING, 'surface-inset'], 3);
  on('on-highlight', ['highlight'], 4.5);
  on('selection-text', ['selection-bg'], 4.5);
  for (const t of CODE) on(`code-${t}`, ['surface-inset', 'surface', 'surface-hover', 'bg'], 4.5);
  for (const s of STATUS) {
    on(s, [...SURFACES, `${s}-subtle`], 4.5);
    on(`${s}-border`, ['bg', 'bg-alt', 'surface', 'surface-raised'], 3);
    on(`${s}-fill`, ['bg', 'bg-alt', 'surface', 'surface-inset'], 3);
    on(`on-${s}`, [`${s}-fill`], 4.5);
  }
  return list;
}

const isAccentPair = ([fg, bg]: Pair) =>
  [fg, bg].some((t) => /accent|focus-ring|selection/.test(t));

describe('2.x colour roles', () => {
  it('gives every surface, text, border, accent and status role a light and a dark value', () => {
    const themed = [
      ...SURFACES.map(c),
      ...['border', 'border-strong', 'border-field', 'text', 'text-muted', 'text-disabled'].map(c),
      ...['accent', 'accent-hover', 'accent-subtle', 'focus-ring', 'selection-bg'].map(c),
      ...['backdrop', 'shadow'].map(c),
      ...STATUS.flatMap((s) => [s, `${s}-subtle`, `${s}-border`, `${s}-fill`, `on-${s}`].map(c)),
    ];
    for (const name of themed) expect(tokens.get(name), name).toMatch(/^light-dark\(/);
  });

  for (const theme of themes) {
    describe(`${theme} theme`, () => {
      const r = new TokenResolver(tokens, theme);
      it.each(pairs())('%s on %s ≥ %s:1', (fg, bg, min) => {
        expect(contrast(r.color(fg), r.color(bg))).toBeGreaterThanOrEqual(min);
      });
    });
  }

  it('keeps raw colour values in the primitives (and overlays) only', () => {
    for (const [name, value] of tokens) {
      if (/^--gs-color-(white|paper|stabilo|purple|black|green|amber|red|blue)(-\d+)?$/.test(name))
        continue;
      expect(value, name).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    }
  });

  it('builds roles from the accent scale, not from purple directly', () => {
    for (const role of ['accent', 'accent-hover', 'accent-fill', 'accent-subtle', 'focus-ring'])
      expect(tokens.get(c(role)), role).not.toMatch(/purple/);
  });
});

describe('per-product accent scale (V2-D9)', () => {
  // A product re-points --gs-color-accent-{shade}. These meet the documented rule.
  const scales: Record<string, Record<string, string>> = {
    teal: {
      50: '#f0fdfa',
      100: '#ccfbf1',
      200: '#99f6e4',
      300: '#5eead4',
      600: '#115e59',
      700: '#134e4a',
      800: '#134e4a',
      950: '#042f2e',
    },
    pink: {
      50: '#fdf2f8',
      100: '#fce7f3',
      200: '#fbcfe8',
      300: '#f9a8d4',
      600: '#9d174d',
      700: '#831843',
      800: '#831843',
      950: '#500724',
    },
    blue: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      600: '#1d4ed8',
      700: '#1e40af',
      800: '#1e3a8a',
      950: '#172554',
    },
  };
  const override = (scale: Record<string, string>) =>
    Object.fromEntries(Object.entries(scale).map(([k, v]) => [c(`accent-${k}`), v]));

  for (const [name, scale] of Object.entries(scales)) {
    for (const theme of themes) {
      it(`${name} (${theme})`, () => {
        const r = new TokenResolver(tokens, theme, override(scale));
        for (const [fg, bg, min] of pairs().filter(isAccentPair))
          expect(contrast(r.color(fg), r.color(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
      });
    }
  }

  it('keeps dark primary buttons visible on the page (D6, WCAG 1.4.11)', () => {
    const r = new TokenResolver(tokens, 'dark');
    expect(contrast(r.color(c('accent-fill')), r.color(c('bg')))).toBeGreaterThanOrEqual(3);
  });

  it('rejects a 600 shade that only meets 4.5:1 on white', () => {
    const r = new TokenResolver(tokens, 'light', override({ ...scales.teal, 600: '#0f766e' }));
    expect(contrast(r.color(c('accent')), r.color(c('surface-hover')))).toBeLessThan(4.5);
  });
});

describe('1.x aliases (compat-v1.css)', () => {
  const map = JSON.parse(
    readFileSync(resolve(import.meta.dirname, '../../scripts/migration-map.json'), 'utf8'),
  );

  it('defines every 1.x token', () => {
    for (const name of Object.keys(map.tokens)) expect(tokens.has(name), name).toBe(true);
  });

  it('points every alias at a 2.x token that exists', () => {
    for (const [name, row] of Object.entries<{ to: string | null }>(map.tokens))
      if (row.to) expect(tokens.has(row.to), `${name} → ${row.to}`).toBe(true);
  });

  // The pairs 1.x components were built on still pass through the aliases.
  const v1: Pair[] = [];
  for (const bg of ['--gs-bg', '--gs-bg-alt', '--gs-surface', '--gs-surface-hover']) {
    for (const fg of ['--gs-text', '--gs-text-muted', '--gs-accent-text', '--gs-accent-text-hover'])
      v1.push([fg, bg, 4.5]);
    for (const s of ['success', 'warning', 'danger', 'info']) v1.push([`--gs-${s}-text`, bg, 4.5]);
  }
  v1.push(['--gs-accent-contrast', '--gs-accent', 4.5]);
  v1.push(['--gs-accent-contrast', '--gs-accent-hover', 4.5]);
  v1.push(['--gs-accent-contrast', '--gs-accent-active', 4.5]);
  v1.push(['--gs-text', '--gs-surface-active', 4.5]);
  v1.push(['--gs-text-inverse', '--gs-text', 4.5]);
  v1.push(['--gs-danger-contrast', '--gs-danger-hover', 4.5]);
  v1.push(['--gs-danger-contrast', '--gs-danger-active', 4.5]);
  for (const s of ['success', 'warning', 'danger', 'info']) {
    v1.push([`--gs-${s}-contrast`, `--gs-${s}`, 4.5]);
    v1.push([`--gs-${s}-text`, `--gs-${s}-subtle`, 4.5]);
    v1.push(['--gs-text-muted', `--gs-${s}-subtle`, 4.5]);
  }
  for (const theme of themes) {
    const r = new TokenResolver(tokens, theme);
    it.each(v1)(`${theme}: %s on %s ≥ %s:1`, (fg, bg, min) => {
      expect(contrast(r.color(fg), r.color(bg))).toBeGreaterThanOrEqual(min);
    });
  }
});
