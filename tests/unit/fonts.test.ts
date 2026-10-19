import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as fontkit from 'fontkit';
import { describe, expect, it } from 'vitest';

const fontsDir = resolve(import.meta.dirname, '../../src/fonts');
const css = readFileSync(resolve(fontsDir, 'fonts.css'), 'utf8');
const faces = css.match(/@font-face\s*{[^}]+}/g) ?? [];
const webFaces = faces.filter((f) => f.includes('url('));

describe('fonts.css', () => {
  it('declares normal + italic, latin + latin-ext faces for all three families', () => {
    for (const family of ['Montserrat', 'Playfair Display', 'Source Code Pro']) {
      expect(webFaces.filter((f) => f.includes(`'${family}'`))).toHaveLength(4);
    }
  });

  it('uses font-display: swap on every web font face', () => {
    for (const face of webFaces) expect(face).toContain('font-display: swap');
  });

  it('only references local files that exist', () => {
    const urls = [...css.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
    expect(urls.length).toBe(12);
    for (const url of urls) {
      expect(url).toMatch(/^\.\/fonts\/[\w-]+\.woff2$/);
      expect(existsSync(resolve(fontsDir, 'files', url.replace('./fonts/', '')))).toBe(true);
    }
    expect(css).not.toMatch(/https?:\/\//);
  });

  it('defines metric-adjusted fallbacks', () => {
    for (const family of ['Montserrat', 'Playfair Display', 'Source Code Pro']) {
      const face = faces.find((f) => f.includes(`'${family} Fallback'`));
      expect(face).toMatch(/size-adjust: [\d.]+%/);
      expect(face).toMatch(/ascent-override/);
    }
  });

  it('ships OFL.txt for all three families', () => {
    const ofl = readFileSync(resolve(fontsDir, 'files/OFL.txt'), 'utf8');
    expect(ofl).toContain('SIL OPEN FONT LICENSE Version 1.1');
    for (const family of ['Montserrat', 'Playfair Display', 'Source Code Pro'])
      expect(ofl).toContain(`==== ${family} ====`);
  });

  it.each(['montserrat', 'playfair-display', 'source-code-pro'])(
    '%s latin-ext subset covers ā, ő, ł and latin covers é, ü',
    (slug) => {
      for (const style of ['normal', 'italic']) {
        const ext = fontkit.openSync(resolve(fontsDir, `files/${slug}-latin-ext-${style}.woff2`));
        const latin = fontkit.openSync(resolve(fontsDir, `files/${slug}-latin-${style}.woff2`));
        for (const ch of 'āőł') expect(ext.hasGlyphForCodePoint(ch.codePointAt(0)!)).toBe(true);
        for (const ch of 'éü') expect(latin.hasGlyphForCodePoint(ch.codePointAt(0)!)).toBe(true);
        // Variable: keeps the weight axis.
        expect(Object.keys(latin.variationAxes)).toContain('wght');
      }
    },
  );
});
