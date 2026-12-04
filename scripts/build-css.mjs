// Assembles the CSS layers into dist/.
// - tokens.css, fonts.css: copied as-is (fonts are copied alongside)
// - components.css: every component file inlined into one stylesheet
// - facade.css: tokens + fonts + components, for no-build consumers
// - tailwind.css: Tailwind v4 entry that imports the files above and maps tokens via @theme
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = (p) => resolve(root, 'src', p);
const dist = (p) => resolve(root, 'dist', p);

const banner = (name) =>
  `/*! @gracesoft-dev/facade — ${name} · https://github.com/GraceSoft-Dev/gracesoft-facade */\n`;

/** Recursively inline relative `@import "./x.css";` statements. */
function inline(file, seen = new Set()) {
  if (seen.has(file)) return '';
  seen.add(file);
  const css = readFileSync(file, 'utf8');
  return css.replace(/@import\s+["'](\.{1,2}\/[^"']+)["']\s*;/g, (_m, rel) =>
    inline(resolve(dirname(file), rel), seen).trim(),
  );
}

mkdirSync(dist('fonts'), { recursive: true });

const tokens = inline(src('tokens/tokens.css'));
const utilities = readFileSync(src('utilities/utilities.css'), 'utf8');
const fonts = readFileSync(src('fonts/fonts.css'), 'utf8');
const components = inline(src('components/index.css'));
const tailwind = readFileSync(src('tailwind/tailwind.css'), 'utf8');

writeFileSync(dist('tokens.css'), banner('tokens') + tokens);
writeFileSync(dist('fonts.css'), banner('fonts') + fonts);
writeFileSync(dist('utilities.css'), banner('utilities') + utilities);
writeFileSync(dist('components.css'), banner('components') + components);
writeFileSync(dist('facade.css'), banner('facade') + [tokens, fonts, components].join('\n'));
writeFileSync(dist('tailwind.css'), banner('tailwind') + tailwind);
writeFileSync(
  dist('tailwind-theme.css'),
  banner('tailwind-theme') + readFileSync(src('tailwind/theme.css'), 'utf8'),
);

cpSync(src('fonts/files'), dist('fonts'), { recursive: true });

console.log('CSS layers written to dist/');
