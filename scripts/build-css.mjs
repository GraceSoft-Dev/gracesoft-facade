// Assembles the CSS into dist/, every rule in a Facade cascade layer (V2-M5):
//
//   @layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities,
//     facade.print;
//
// - tokens.css      design tokens (facade.tokens)
// - fonts.css       self-hosted @font-face (fonts are copied alongside; not layered: no cascade)
// - components.css  reset, elements, components, print (facade.reset / .base / .components / .print)
// - facade.css      tokens + fonts + components, for no-build consumers
// - utilities.css   opt-in utility classes (facade.utilities); never with Tailwind (V2-D6)
// - grain.svg       the paper-grain tile components.css loads where grain is on
// - tailwind.css    Tailwind v4 bridge: Tailwind's theme + utilities (no Preflight) around Facade
// - tailwind-theme.css   the @theme mapping on its own
//
// Every file goes through Lightning CSS with the browserslist targets in package.json (V2-D13):
// invalid CSS fails the build; output stays readable (not minified).
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import browserslist from 'browserslist';
import { browserslistToTargets, transform } from 'lightningcss';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = (p) => resolve(root, 'src', p);
const dist = (p) => resolve(root, 'dist', p);
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const targets = browserslistToTargets(browserslist(pkg.browserslist));

export const LAYERS =
  '@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities, facade.print;';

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

/** `@property` registrations are global: keep them outside the layer block. */
function layer(name, css) {
  const props = [];
  const body = css.replace(/@property\s+[\w-]+\s*\{[^}]*\}/g, (m) => {
    props.push(m);
    return '';
  });
  return `${props.join('\n')}\n@layer ${name} {\n${body}\n}\n`;
}

/** Print rules, kept in @media print; @page can't be nested in it, so it goes first. */
function print(css) {
  const page = [];
  const body = css.replace(/@page\s*\{[^}]*\}/g, (m) => {
    page.push(m);
    return '';
  });
  return `${page.join('\n')}\n@media print {\n${body}\n}`;
}

function lightning(name, code) {
  const { code: out, warnings } = transform({
    filename: name,
    code: Buffer.from(code),
    targets,
    minify: false,
    errorRecovery: false,
  });
  for (const w of warnings) console.warn(`lightningcss ${name}: ${w.message}`);
  return out.toString();
}

// Lightning CSS drops the layer-order statement as redundant within one file; restate it so the
// order holds whichever Facade file a page loads first.
const write = (name, css) => writeFileSync(dist(name), banner(name.replace('.css', '')) + css);
const ordered = (css) => `${LAYERS}\n${css}`;

mkdirSync(dist('fonts'), { recursive: true });

const tokens = lightning(
  'tokens.css',
  LAYERS + layer('facade.tokens', inline(src('tokens/tokens.css'))),
);
const fonts = lightning('fonts.css', readFileSync(src('fonts/fonts.css'), 'utf8'));
const components = lightning(
  'components.css',
  [
    LAYERS,
    layer('facade.reset', inline(src('base/reset.css'))),
    layer(
      'facade.base',
      ['native', 'elements', 'facade'].map((f) => inline(src(`base/${f}.css`))).join('\n'),
    ),
    layer('facade.components', inline(src('components/index.css'))),
    layer(
      'facade.print',
      print(
        ['base/print.css', 'base/print-facade.css']
          .map((file) => readFileSync(src(file), 'utf8'))
          .join('\n'),
      ),
    ),
  ].join('\n'),
);
const utilities = lightning(
  'utilities.css',
  LAYERS + layer('facade.utilities', readFileSync(src('utilities/utilities.css'), 'utf8')),
);

write('tokens.css', ordered(tokens));
write('fonts.css', fonts);
write('components.css', ordered(components));
write('utilities.css', ordered(utilities));
write('facade.css', ordered([tokens, fonts, components].join('\n')));
// The bridge files are Tailwind input (@theme, @custom-variant), not plain CSS: copied as-is.
write('tailwind.css', readFileSync(src('tailwind/tailwind.css'), 'utf8'));
write('tailwind-theme.css', readFileSync(src('tailwind/theme.css'), 'utf8'));

cpSync(src('fonts/files'), dist('fonts'), { recursive: true });
cpSync(src('tokens/grain.svg'), dist('grain.svg'));

console.log('CSS layers written to dist/');
