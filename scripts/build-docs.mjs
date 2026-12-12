// Generates documentation outputs from the Markdown sources (run by `pnpm build`), and syncs
// shared files into the Blade adapter (adapters/blade/resources/generated, committed):
//  - dist/skill/gracesoft-facade/SKILL.md: AI-RULES.md packaged as a Claude skill
//  - playground/guide/index.html (+ swatches.css): the brand webpage, rendered from BRAND.md and
//    styled with Facade itself. Served in the playground and copied into site/ for deployment.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

// ── Claude skill ─────────────────────────────────────────────────────
const rules = read('docs/AI-RULES.md');
const skill = `---
name: gracesoft-facade
description: GraceSoft Facade UI rules. Use whenever writing or changing UI (HTML, Blade, Svelte, JSX, CSS, Tailwind classes) in a GraceSoft product, so pages use gs-* components and role tokens instead of raw colours, fonts or invented classes.
---

${rules.replace(/^# .*\n/, '# GraceSoft Facade UI rules\n')}`;
mkdirSync(join(root, 'dist/skill/gracesoft-facade'), { recursive: true });
writeFileSync(join(root, 'dist/skill/gracesoft-facade/SKILL.md'), skill);

// ── Blade adapter: shared markup and the theme-init script, so it can't drift ─
const { themeToggleHTML } = await import('../dist/server.js');
mkdirSync(join(root, 'adapters/blade/resources/generated'), { recursive: true });
writeFileSync(
  join(root, 'adapters/blade/resources/generated/theme-init.json'),
  read('dist/theme-init.json'),
);
writeFileSync(
  join(root, 'adapters/blade/resources/generated/theme-toggle.html'),
  themeToggleHTML() + '\n',
);

// ── Brand webpage ────────────────────────────────────────────────────
// 2.x colour tokens (color.css) plus the 1.x colour aliases (compat-v1.css).
const tokensCss = read('src/tokens/color.css') + read('src/tokens/compat-v1.css');
const colourTokens = [
  ...new Set([...tokensCss.matchAll(/^\s*(--gs-[\w-]+)\s*:/gm)].map((m) => m[1])),
].filter((t) =>
  /^--gs-(color-|white|purple|black|green|amber|red|blue|bg|surface|overlay|border(?!-width)|text(?!-(xs|sm|base|lg|\d?xl)$)|brand|accent|focus-ring|success|warning|danger|info)/.test(
    t,
  ),
);
const swatchClass = (t) => `bp-swatch--${t.slice(5)}`;

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

// Each table's scroll region is named after the heading it sits under.
let section = 'Table';
const tableNames = new Map();
const marked = new Marked({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      section = text.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;');
      return `<h${depth} id="${slugify(text)}">${text}</h${depth}>\n`;
    },
    table(token) {
      const head = token.header
        .map((c) => `<th scope="col">${this.parser.parseInline(c.tokens)}</th>`)
        .join('');
      const body = token.rows
        .map(
          (row) =>
            `<tr>${row.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`,
        )
        .join('\n');
      const count = (tableNames.get(section) ?? 0) + 1;
      tableNames.set(section, count);
      const name = `${section}, table${count > 1 ? ` ${count}` : ''}`;
      return `<div class="gs-table-wrap" role="region" aria-label="${name}" tabindex="0"><table class="gs-table gs-table--compact" aria-label="${name}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`;
    },
    // Long lines scroll, so the block must be reachable by keyboard.
    code({ text }) {
      const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `<pre tabindex="0"><code>${escaped}</code></pre>\n`;
    },
    codespan({ text }) {
      // marked hands code spans over unescaped: escape so examples like `<html …>` stay text.
      const raw = text.replace(
        /&(amp|lt|gt|quot|#39);/g,
        (e) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[e],
      );
      const swatch = colourTokens.includes(raw)
        ? `<span class="bp-swatch ${swatchClass(raw)}" aria-hidden="true"></span>`
        : '';
      const escaped = raw.replace(
        /[&<>"]/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
      );
      return `${swatch}<code>${escaped}</code>`;
    },
  },
});

const md = read('docs/BRAND.md');
const title = md.match(/^# (.+)$/m)[1];
const body = marked.parse(md.replace(/^# .+\n/, ''));

const swatches = colourTokens
  .map((t) => `.${swatchClass(t)} { background-color: var(${t}); }`)
  .join('\n');

const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <meta name="description" content="GraceSoft's brand and design guideline: logo, colour, type, spacing, components and accessibility." />
    <!-- prettier-ignore -->
    <script nonce="__NONCE__">__THEME_INIT__</script>
    <link rel="icon" href="/playground/assets/favicon.ico" sizes="48x48" />
    <link rel="stylesheet" href="/dist/facade.css" />
    <link rel="stylesheet" href="/playground/guide/guide.css" />
    <script type="module" src="/dist/facade.js"></script>
  </head>
  <body class="gs-page">
    <a class="gs-skip-link" href="#guide">Skip to content</a>
    <header class="gs-header">
      <div class="gs-header__inner">
        <a class="gs-header__brand" href="/playground/guide/">
          <img class="gs-logo gs-logo--wordmark" src="/playground/assets/brand/wordmark.svg" alt="GraceSoft" data-gs-logo />
        </a>
        <nav class="gs-header__nav" id="guide-nav" aria-label="Main">
          <ul class="gs-nav">
            <li><a class="gs-nav__link" href="/playground/guide/" aria-current="page">Brand guideline</a></li>
            <li><a class="gs-nav__link" href="/playground/">Playground</a></li>
          </ul>
        </nav>
        <div class="gs-header__actions">
          <div class="gs-theme-switch" role="group" aria-label="Theme">
            <button type="button" data-gs-theme-set="light">Light</button>
            <button type="button" data-gs-theme-set="dark">Dark</button>
            <button type="button" data-gs-theme-set="system">System</button>
          </div>
        </div>
      </div>
    </header>
    <main id="guide" class="gs-container bp-main">
      <h1 class="gs-display bp-title">${title}</h1>
      ${body}
    </main>
    <footer class="gs-footer">
      <div class="gs-footer__inner">
        <nav class="gs-footer__links" aria-label="Lighthouse reports">
          <a href="/playground/reports/lighthouse-mobile.html">Lighthouse report (mobile)</a>
          <a href="/playground/reports/lighthouse-desktop.html">Lighthouse report (desktop)</a>
        </nav>
        <p class="gs-footer__meta">Generated from docs/BRAND.md · GraceSoft Facade</p>
      </div>
    </footer>
  </body>
</html>
`;

const guideCss = `/* Brand webpage layout (generated). Tokens only. */
.bp-main { max-width: var(--gs-container-md); padding-block: var(--gs-space-10) var(--gs-space-16); }
.bp-title { font-size: var(--gs-text-5xl); margin: 0 0 var(--gs-space-4); }
.bp-main h2 { margin-block: var(--gs-space-12) var(--gs-space-4); font-size: var(--gs-text-3xl); }
.bp-main h3 { margin-block: var(--gs-space-8) var(--gs-space-3); font-size: var(--gs-text-xl); }
.bp-main p, .bp-main li { color: var(--gs-text); line-height: var(--gs-leading-relaxed); }
.bp-main blockquote { margin: 0; padding-inline-start: var(--gs-space-4); border-inline-start: 3px solid var(--gs-accent-text); color: var(--gs-text-muted); }
.bp-main hr { border: 0; border-block-start: var(--gs-border-width) solid var(--gs-border); margin-block: var(--gs-space-10); }
.bp-main pre { padding: var(--gs-space-4); border-radius: var(--gs-radius-md); background: var(--gs-bg-alt); overflow-x: auto; }
.bp-main > :is(p, ul, ol) + :is(p, ul, ol) { margin-block-start: var(--gs-space-4); }
.bp-main code { font-size: 0.9em; }
.bp-main :is(th, td) code { overflow-wrap: normal; }
.bp-main .gs-table-wrap { margin-block: var(--gs-space-4); }
.bp-swatch { display: inline-block; width: 0.9em; height: 0.9em; margin-inline-end: var(--gs-space-1-5); border: var(--gs-border-width) solid var(--gs-border-strong); border-radius: var(--gs-radius-sm); vertical-align: -0.1em; }
${swatches}
`;

mkdirSync(join(root, 'playground/guide'), { recursive: true });
writeFileSync(join(root, 'playground/guide/index.html'), page);
writeFileSync(join(root, 'playground/guide/guide.css'), guideCss);
console.log('docs: SKILL.md and brand webpage generated');
