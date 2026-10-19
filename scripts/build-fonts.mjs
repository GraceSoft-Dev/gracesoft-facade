// Vendors the three brand fonts as subset variable .woff2 files and writes src/fonts/fonts.css.
// Source TTFs live in _internal-docs/fonts (official Google Fonts releases, SIL OFL 1.1).
// Run after changing source fonts or subsets: `pnpm build:fonts`. Output is committed.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';
import subsetFont from 'subset-font';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = resolve(root, '_internal-docs/fonts');
const outDir = resolve(root, 'src/fonts/files');

// Same ranges as Fontsource / Google Fonts.
const SUBSETS = {
  latin:
    'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
  'latin-ext':
    'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF',
};

// Local fallback fonts, measured with the same method as the web fonts. If the font file is not
// installed (e.g. on Linux), the recorded width from a Windows measurement is used.
const FALLBACKS = {
  Arial: { file: 'arial.ttf', avgWidth: 0.4401 },
  'Times New Roman': { file: 'times.ttf', avgWidth: 0.3988 },
  'Courier New': { file: 'cour.ttf', avgWidth: 0.6001 },
};

// English letter frequencies (incl. space), used to weight average glyph width like Capsize does.
const FREQ = {
  ' ': 0.18,
  e: 0.102,
  t: 0.075,
  a: 0.065,
  o: 0.062,
  i: 0.057,
  n: 0.057,
  s: 0.053,
  r: 0.05,
  h: 0.049,
  l: 0.033,
  d: 0.033,
  u: 0.023,
  c: 0.022,
  m: 0.02,
  f: 0.018,
  w: 0.017,
  g: 0.016,
  y: 0.016,
  p: 0.015,
  b: 0.012,
  v: 0.008,
  k: 0.006,
  x: 0.0015,
  j: 0.0012,
  q: 0.0008,
  z: 0.0006,
};

function avgWidth(font) {
  let sum = 0;
  let weight = 0;
  for (const [ch, w] of Object.entries(FREQ)) {
    sum += font.glyphForCodePoint(ch.codePointAt(0)).advanceWidth * w;
    weight += w;
  }
  return sum / weight / font.unitsPerEm;
}

for (const fb of Object.values(FALLBACKS)) {
  const path = resolve(process.env.WINDIR ?? 'C:/Windows', 'Fonts', fb.file);
  if (existsSync(path)) fb.avgWidth = Number(avgWidth(fontkit.openSync(path)).toFixed(4));
}

const FONTS = [
  {
    family: 'Montserrat',
    slug: 'montserrat',
    dir: 'Montserrat',
    files: {
      normal: 'Montserrat-VariableFont_wght.ttf',
      italic: 'Montserrat-Italic-VariableFont_wght.ttf',
    },
    weight: '100 900',
    fallback: 'Arial',
  },
  {
    family: 'Playfair Display',
    slug: 'playfair-display',
    dir: 'Playfair_Display',
    files: {
      normal: 'PlayfairDisplay-VariableFont_wght.ttf',
      italic: 'PlayfairDisplay-Italic-VariableFont_wght.ttf',
    },
    weight: '400 900',
    fallback: 'Times New Roman',
  },
  {
    family: 'Source Code Pro',
    slug: 'source-code-pro',
    dir: 'Source_Code_Pro',
    files: {
      normal: 'SourceCodePro-VariableFont_wght.ttf',
      italic: 'SourceCodePro-Italic-VariableFont_wght.ttf',
    },
    weight: '200 900',
    fallback: 'Courier New',
  },
];

/** Expand "U+0000-00FF, U+0131" into a string of characters for the subsetter. */
function rangeToText(range) {
  let text = '';
  for (const part of range.split(',')) {
    const [a, b] = part.trim().replace('U+', '').split('-');
    const start = parseInt(a, 16);
    const end = b ? parseInt(b, 16) : start;
    for (let cp = start; cp <= end; cp++) text += String.fromCodePoint(cp);
  }
  return text;
}

/** Metric overrides so the fallback font occupies the same box as the web font (reduces CLS). */
function fallbackMetrics(font, fallbackName) {
  const upm = font.unitsPerEm;
  const sizeAdjust = avgWidth(font) / FALLBACKS[fallbackName].avgWidth;
  const pct = (n) => `${(n * 100).toFixed(2)}%`;
  return {
    sizeAdjust: pct(sizeAdjust),
    ascent: pct(font.ascent / upm / sizeAdjust),
    descent: pct(Math.abs(font.descent) / upm / sizeAdjust),
    lineGap: pct(font.lineGap / upm / sizeAdjust),
  };
}

const faces = [];
const fallbacks = [];

for (const f of FONTS) {
  for (const [style, file] of Object.entries(f.files)) {
    const buffer = readFileSync(resolve(srcDir, f.dir, file));
    for (const [subset, range] of Object.entries(SUBSETS)) {
      const name = `${f.slug}-${subset}-${style}.woff2`;
      const out = await subsetFont(buffer, rangeToText(range), { targetFormat: 'woff2' });
      writeFileSync(resolve(outDir, name), out);
      console.log(`${name.padEnd(42)} ${(out.length / 1024).toFixed(1)} KiB`);
      faces.push(`@font-face {
  font-family: '${f.family}';
  font-style: ${style};
  font-weight: ${f.weight};
  font-display: swap;
  src: url('./fonts/${name}') format('woff2');
  unicode-range: ${range};
}`);
    }
  }
  const m = fallbackMetrics(fontkit.openSync(resolve(srcDir, f.dir, f.files.normal)), f.fallback);
  fallbacks.push(`@font-face {
  font-family: '${f.family} Fallback';
  src: local('${f.fallback}');
  size-adjust: ${m.sizeAdjust};
  ascent-override: ${m.ascent};
  descent-override: ${m.descent};
  line-gap-override: ${m.lineGap};
}`);
}

const css = `/*
 * GraceSoft Facade: self-hosted fonts (layer 2).
 * Generated by scripts/build-fonts.mjs. Do not edit by hand.
 * Montserrat, Playfair Display and Source Code Pro: SIL Open Font License 1.1 (see fonts/OFL.txt).
 * Variable fonts, subset to Latin + Latin Extended. Served from the product's own origin only.
 */

${faces.join('\n\n')}

/* Metric-adjusted local fallbacks: keep layout stable while the web fonts load. */

${fallbacks.join('\n\n')}
`;
writeFileSync(resolve(root, 'src/fonts/fonts.css'), css);

// One licence file covering all three families.
const ofl = FONTS.map((f) => {
  const text = readFileSync(resolve(srcDir, f.dir, 'OFL.txt'), 'utf8').replace(/\r\n/g, '\n');
  return `==== ${f.family} ====\n\n${text.trim()}\n`;
}).join('\n\n');
writeFileSync(resolve(outDir, 'OFL.txt'), ofl);

console.log('fonts.css and OFL.txt written');
