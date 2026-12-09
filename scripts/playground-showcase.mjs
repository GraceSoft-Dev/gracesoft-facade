// Builds the two simulated sites from playground/src/showcase:
//  - Theming (theme.html): one page with every component, plus theme and accent controls
//  - Brand (brand.html + brand/*.html): several pages in the brand colours
// Pages include shared blocks with `{{> block}}` and kitchen-sink sections with `{{section:slug}}`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pg = (...p) => join(root, 'playground', ...p);
const source = (...p) => readFileSync(pg('src/showcase', ...p), 'utf8');

const titled = (titles, url) => titles.map((title) => ({ title, url: url(title.toLowerCase()) }));
const THEME_SITE = titled(
  ['Theme', 'Features', 'Workspace', 'Pricing', 'Account'],
  (slug) => `#${slug}`,
);
const BRAND_SITE = [
  { title: 'Home', url: '/playground/brand.html' },
  ...titled(
    ['Product', 'Workspace', 'Pricing', 'Account'],
    (slug) => `/playground/brand/${slug}.html`,
  ),
];
const SWATCHES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const NAV_TOGGLE =
  '<button type="button" class="gs-header__menu-toggle" data-gs-nav-toggle aria-controls="site-nav" aria-expanded="false" aria-label="Menu"><i data-gs-icon="lucide:menu"></i></button>';

/** Link back up the playground: component pages to their index, simulated sites to the top. */
export const backLink = (href, label) =>
  `<a class="pg-back" href="${href}"><i data-gs-icon="lucide:arrow-left"></i> Back to ${label}</a>`;

const links = (items, current, attrs = '') =>
  items
    .map(
      ({ title, url }) =>
        `<li><a${attrs} href="${url}"${url === current ? ' aria-current="page"' : ''}>${title}</a></li>`,
    )
    .join('\n');

/** Resolve includes (blocks may include blocks), then variables. An unknown name fails the build. */
function render(template, vars, sections) {
  let html = template;
  while (/\{\{(?:> |section:)/.test(html)) {
    html = html
      .replace(/\{\{> ([\w-]+)\}\}/g, (_m, name) => source('blocks', `${name}.html`))
      .replace(/\{\{section:([\w-]+)\}\}/g, (_m, slug) => {
        const section = sections.find((s) => s.slug === slug);
        if (!section) throw new Error(`showcase: unknown section "${slug}"`);
        return section.body;
      });
  }
  return html.replace(/\{\{(\w+)\}\}/g, (_m, name) => {
    if (!(name in vars)) throw new Error(`showcase: unknown variable "${name}"`);
    return vars[name];
  });
}

/** Write every showcase page; returns their URLs. */
export function buildShowcase({ sections, themeToggle }) {
  const write = ({ url, site, header, content, ...rest }) => {
    const vars = {
      themeToggle,
      navToggle: NAV_TOGGLE,
      back: backLink('/playground/', 'playground'),
      siteLinks: links(site, url),
      navLinks: links(site, url, ' class="gs-nav__link"'),
      ...rest,
    };
    const part = (name) => render(source('pages', `${name}.html`), vars, sections);
    const file = pg(url.replace('/playground/', ''));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
      file,
      render(
        source('shell.html'),
        { ...vars, header: part(header), content: part(content) },
        sections,
      ),
    );
    return url;
  };

  const theme = write({
    url: '/playground/theme.html',
    site: THEME_SITE,
    header: 'theme-header',
    content: 'theme',
    title: 'Theming',
    label: 'Theming · single-page site',
    htmlClass: 'pg-theming',
    stage: 'stable',
    script: 'theme.js',
    home: '#main',
    crumb: 'Workspace',
    menuBreakpoint: '600',
  });
  const brand = BRAND_SITE.map(({ title, url }) =>
    write({
      url,
      site: BRAND_SITE,
      // The signed-in pages use the compact app header.
      header: ['Workspace', 'Account'].includes(title) ? 'brand-app-header' : 'brand-header',
      content: title === 'Home' ? 'brand' : title.toLowerCase(),
      title: `${title} · Brand`,
      label: 'Brand · multi-page site',
      htmlClass: 'pg-brand',
      stage: 'beta',
      script: 'brand.js',
      home: '/playground/brand.html',
      crumb: title,
      menuBreakpoint: '1200',
      swatches: SWATCHES.map(
        (n) =>
          `<li><span class="sc-swatch sc-swatch--${n}"></span><span class="gs-meta">Purple ${n}</span></li>`,
      ).join('\n'),
    }),
  );
  return [theme, ...brand];
}
