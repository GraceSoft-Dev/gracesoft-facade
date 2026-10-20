import { describe, expect, it } from 'vitest';
import { contrast, readTokens, TokenResolver, type Theme } from '../helpers/tokens';

const tokens = readTokens();
const themes: Theme[] = ['light', 'dark'];

const SURFACES = ['--gs-bg', '--gs-bg-alt', '--gs-surface', '--gs-surface-hover'];

/** [foreground, background, minimum ratio] */
function pairs(): [string, string, number][] {
  const list: [string, string, number][] = [];
  for (const bg of SURFACES) {
    for (const fg of ['--gs-text', '--gs-text-muted', '--gs-accent-text', '--gs-accent-text-hover'])
      list.push([fg, bg, 4.5]);
    for (const fg of ['--gs-text-disabled', '--gs-border-strong', '--gs-focus-ring'])
      list.push([fg, bg, 3]);
    for (const s of ['success', 'warning', 'danger', 'info'])
      list.push([`--gs-${s}-text`, bg, 4.5]);
  }
  list.push(['--gs-accent-contrast', '--gs-accent', 4.5]);
  list.push(['--gs-accent-contrast', '--gs-accent-hover', 4.5]);
  list.push(['--gs-accent-contrast', '--gs-accent-active', 4.5]);
  list.push(['--gs-text', '--gs-surface-active', 4.5]);
  list.push(['--gs-danger-contrast', '--gs-danger-active', 4.5]);
  list.push(['--gs-accent-text', '--gs-accent-subtle', 4.5]);
  list.push(['--gs-text', '--gs-accent-subtle', 4.5]);
  list.push(['--gs-text-muted', '--gs-accent-subtle', 4.5]);
  list.push(['--gs-text-muted', '--gs-surface-active', 3]);
  list.push(['--gs-text-inverse', '--gs-text', 4.5]);
  for (const s of ['success', 'warning', 'danger', 'info']) {
    list.push([`--gs-${s}-contrast`, `--gs-${s}`, 4.5]);
    list.push([`--gs-${s}-text`, `--gs-${s}-subtle`, 4.5]);
    list.push(['--gs-text', `--gs-${s}-subtle`, 4.5]);
    // Coloured cards, tables, rows and empty states put muted text on tinted backgrounds.
    list.push(['--gs-text-muted', `--gs-${s}-subtle`, 4.5]);
  }
  list.push(['--gs-danger-contrast', '--gs-danger-hover', 4.5]);
  return list;
}

describe('tokens.css', () => {
  it('defines a light and a dark value for every themed role token', () => {
    const themed = [
      ...SURFACES,
      '--gs-surface-active',
      '--gs-overlay',
      '--gs-border',
      '--gs-border-strong',
      '--gs-text',
      '--gs-text-muted',
      '--gs-text-disabled',
      '--gs-text-inverse',
      '--gs-accent-contrast',
      '--gs-accent-text',
      '--gs-accent-text-hover',
      '--gs-accent-subtle',
      '--gs-accent-border',
      '--gs-shadow-color',
      '--gs-shadow-color-strong',
      ...['success', 'warning', 'danger', 'info'].flatMap((s) =>
        ['subtle', 'text', 'border'].map((k) => `--gs-${s}-${k}`),
      ),
    ];
    for (const name of themed) expect(tokens.get(name), name).toMatch(/^light-dark\(/);
    // Fills (accent, semantic) are deliberately identical in both themes; their pairs are checked below.
  });

  for (const theme of themes) {
    describe(`${theme} theme`, () => {
      const r = new TokenResolver(tokens, theme);
      it.each(pairs())('%s on %s ≥ %s:1', (fg, bg, min) => {
        expect(contrast(r.color(fg), r.color(bg))).toBeGreaterThanOrEqual(min);
      });
    });
  }

  describe('product accent override keeps contrast', () => {
    // Representative product accents that meet the documented rule:
    // at least 4.5:1 against Black 100 (#e5e5e5), i.e. roughly 5.6:1 against white.
    const accents = ['#115e59', '#9d174d', '#1d4ed8', '#7c2d12', '#166534'];

    it('rejects an accent that only meets 4.5:1 on white', () => {
      const r = new TokenResolver(tokens, 'light', { '--gs-accent': '#0f766e' });
      expect(contrast(r.color('--gs-accent-text'), r.color('--gs-surface-hover'))).toBeLessThan(
        4.5,
      );
    });
    for (const accent of accents) {
      for (const theme of themes) {
        it(`${accent} (${theme})`, () => {
          const r = new TokenResolver(tokens, theme, { '--gs-accent': accent });
          for (const [fg, bg, min] of pairs().filter(([f, b]) =>
            [f, b].some((x) => x.startsWith('--gs-accent') || x === '--gs-focus-ring'),
          )) {
            expect(contrast(r.color(fg), r.color(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(
              min,
            );
          }
        });
      }
    }
  });

  it('keeps raw colour values out of role tokens', () => {
    for (const [name, value] of tokens) {
      if (/^--gs-(white|purple|black|green|amber|red|blue)(-\d+)?$/.test(name)) continue;
      if (name.startsWith('--gs-shadow-color') || name === '--gs-overlay') continue;
      expect(value, name).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    }
  });
});
