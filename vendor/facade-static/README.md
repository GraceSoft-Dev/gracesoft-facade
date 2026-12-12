# GraceSoft Facade Static

A static version of GraceSoft Facade where I build my UI framework for the actual GraceSoft Facade to reference.

Semantic HTML and vanilla JavaScript (ES modules), styled in the **paper** look: purple ink on warm cream
paper, warm charcoal in dark mode. Design decisions are in `docs/decisions.md` and `docs/design-principles.md`.

## Run it

ES modules and the header/footer partials need `http://`, not `file://`:

```sh
node tools/serve.mjs        # http://localhost:5173
```

## Build and package

The reference site needs no build. The npm package `@gracesoft/facade` does (`npm install` first):

```sh
npm run build      # tokens + contrast audit (fails on any AA failure) → Lightning CSS → Vite library build → dist/
npm test           # static smoke tests: a11y + SEO checks, local links, no inline styles, package exports
npx changeset      # describe a change for the changelog (patch / minor / major)
```

How products install and use it: `docs/install.md`. Moving from the old Facade: `docs/migration.md`. Handover and PaperStack retirement: `docs/handover.md`. CI: `.github/workflows/ci.yml`.

## Structure

```
index.html                 Hub
elements/                  Every native HTML element with sensible variants
  document-metadata.html   html, head, meta, link, script, template, slot…
  sections.html            header, nav, main, section, article, aside, search, hgroup, h1–h6…
  text.html                p, blockquote, pre, lists, dl, figure…
  inline.html              a, em, strong, code, kbd, time, ruby, ins/del…
  media.html               img, picture, video, audio, track, iframe, svg, math, canvas…
  tables.html              table anatomy, spans, complex headers, responsive wrapper
  inputs.html              every <input type>
  forms.html               form, fieldset, select, textarea, button, output, progress, meter, validation
  interactive.html         details, dialog, popover, behaviour-changing global attributes
layout/
  menu.html                Menu / dropdown / flyout / mega menu docs and demos
  footer.html              Footer docs and variants
components/                Complex components, one file each (+ index.html with a backlog)
partials/                  header.html, footer.html (included via data-include)
scripts/
  main.js                  Site entry: includes partials, initialises components
  index.js                 Package entry (dist/js/facade.js): start(), init(), register(), toast()
  core/                    site (paths), include (partials), registry (lazy init), icons, utils
  components/              One module per component
  config/navigation.js     Menu config (single source of truth for the primary nav)
  config/icons.js          Icon packs (Lucide default, Phosphor) and pinned versions
styles/
  reset.css                The only stylesheet with element rules
  main.css                 Everything: core.css + utilities (the package's css export)
  tokens.css               Tokens only (css/tokens)
  tokens/                  Design tokens (custom properties only); see "Design tokens"
  core.css                 Everything except utilities, in facade.* cascade layers (for Tailwind products)
  facade.css               Base element, page chrome and layout styles (layer facade.base)
  components/              One stylesheet per component (layer facade.components)
  print.css                Print rules (layer facade.print)
  tailwind.css             Optional Tailwind v4 bridge; see docs/tailwind.md
  utilities.css            Generated utility classes, one per token × property
templates/                 Showcase pages: landing, policy, dashboard, sign in / up, error
docs/                      Decisions, design principles, contrast report, Tailwind, install guide
tools/
  serve.mjs                Zero-dependency dev server
  build-css.mjs            Lightning CSS bundle → dist/css, dist/fonts
  smoke.mjs                CI smoke tests (npm test)
  tokens.config.mjs        Source for the fluid scales
  tokens.mjs               Generates styles/tokens/{type,space,grid,container,clamp}.css and styles/utilities.css
```

## Conventions

- **Components** initialise from `data-component="name"` and are lazy-loaded by `scripts/core/registry.js`.
  Each module default-exports `init(element)` and also exports its class.
- **Options** are data attributes on the root (`data-breakpoint="960"`, `data-hover="true"`).
- **State hooks for future CSS** are data attributes (`data-open`, `data-mode`, `data-variant`, `data-active`)
  plus ARIA state (`aria-expanded`, `aria-selected`, `aria-current`).
- **Events** bubble as `facade:<name>` custom events.
- **Paths** in partials and config are root-relative (`components/tabs.html`) and rebased per page.

## Design tokens

Everything is a CSS custom property on `:root`.
Fluid values use the [Utopia](https://utopia.fyi) method: `clamp(min, rem + vw, max)` over a 320px → 1440px
viewport, so they scale smoothly and still respect user zoom.

| File | Made by | Tokens |
|---|---|---|
| `tokens/color.css` | hand | `--color-{paper,purple,stabilo,black,red,amber,green,blue}-*` primitives; `--color-{desk,bg,bg-alt,surface[-raised/-float/-inset/-hover]}`, `--color-text[-muted]`, `--color-accent[-fill]`, `--color-highlight`, `--color-{error,warning,success,info}[-subtle/-border/-fill]`, … roles |
| `tokens/font.css` | hand | `--font-sans/serif/mono`, `--font-weight-*`, `--leading-*`, `--tracking-*`, `--measure*`; `@font-face` webfonts |
| `tokens/type.css` | generated | `--step--2…5` modular scale; `--text-{h1…h6,body,small,code}-{size,family,weight,leading,tracking}` |
| `tokens/space.css` | generated | `--space-{3xs…3xl}`, one-up pairs (`--space-s-m`) and custom pairs (`--space-s-l`) |
| `tokens/grid.css` | generated | `--grid-max-width`, `--grid-gutter`, `--grid-margin`, `--grid-columns` (4/8/12), `--grid-content-width` |
| `tokens/container.css` | generated | `--container-{xs,s,m,l,xl,2xl}` (480…1440px), `--container-gutter` (fluid in `cqi`), `--container-fluid-width` |
| `tokens/clamp.css` | generated | `--clamp-{min}-{max}` pairs, `--radius-s/m/l`, `--icon-*`, `--control-height`, `--header-height` |
| `tokens/system.css` | hand | borders, radius, focus ring, shadows, z-index, motion (zeroed for reduced motion), ratios, targets |

The `--text-*-size` tokens hit the design spec exactly at each tier start (mobile 320, tablet 640,
desktop 1024, large 1440) and interpolate in between: one `clamp()` each, no media queries.
To change a scale, edit `tools/tokens.config.mjs` and run:

```sh
node tools/tokens.mjs
```

That also runs the **contrast audit** (`tools/contrast.mjs`): every colour role is checked against every
surface it can sit on, in light and dark, and the build fails on any WCAG AA failure. It rewrites the
`audit <light> | <dark>` ratio comments in `color.css` and `docs/contrast-report.md`. Run it alone with
`node tools/contrast.mjs`.

### Utility classes

`styles/utilities.css` is generated alongside the tokens: one class applies one token to one property.
It loads last, so a utility beats component defaults.

| Family | Classes | Example |
|---|---|---|
| Grid | `container`, `grid`, `gap-gutter`, `px-margin`, `col-span-{n}`, `col-full`, tier-prefixed `tablet:` / `desktop:` spans | `class="grid"` › `class="col-full tablet:col-span-4 desktop:col-span-6"` |
| Query containers | `cq` (inline-size), `cq-size`, `cq-normal`; names `cq-{page,main,section,sidebar,card}` | `class="cq cq-card"` |
| Containers | `container-fluid[-{size}]`, `container-fixed[-{size}]` | `class="cq"` › `class="container-fixed-l"` |
| Space | `{p,px,py,pt,pb,ps,pe,m,mx,my,mt,mb,ms,me,gap,gap-x,gap-y}-{space}` | `p-s-l`, `mt-l`, `gap-xs` |
| Clamp | the spacing prefixes plus `rounded`, `w`, `h` with `clamp-{min}-{max}` | `gap-clamp-8-16`, `rounded-clamp-2-4` |
| Named sizes | `rounded-{s,m,l,none,full,round}`, `icon-{s,m,l,xl}`, `h-control`, `h-header` | `icon-m` |
| Type | `text-step-{-2…5}`, `text-{h1…h6,body,small,code}` (role sets size, family, weight, leading, tracking) | `text-h2`, `text-step--1` |
| Font | `font-{sans,serif,mono,regular,semibold,…}`, `leading-*`, `tracking-*`, `measure[-narrow,-wide]` | `font-semibold leading-tight` |
| Colour | `color-{role}`, `bg-{role}`, `border-{role}` (1px solid), `border-thick` | `bg-error-subtle color-error border-error` |

Containers respond to their parent, not the viewport (`@container` queries):

- **Fluid** (`container-fluid`) is always 100% of its parent with a fluid gutter; `container-fluid-{size}` caps it at that size.
- **Fixed** (`container-fixed`) is 100% until its query container reaches a size, then snaps to that width
  (480 → 640 → 768 → 1024 → 1280 → 1440). `container-fixed-{size}` stops snapping at that size.
  Snapping needs a query container ancestor: put `cq` on a parent. Without one it stays full width.
- The gutter is in `cqi`, so it scales with the query container (or the viewport if there is none).
- Don't put `cq` on `body`/`html`: containment makes it the containing block for `position: fixed` children.

Spacing is logical: `t`/`b` are block start/end and `s`/`e` are inline start/end, so they flip correctly in
right-to-left text. Colour and font classes are built from whatever `color.css` and `font.css` declare.

### Light and dark

Role tokens are `light-dark(<light>, <dark>)`, resolved by `color-scheme`:

- Default: follows the OS (`:root { color-scheme: light dark }`).
- `<html data-theme="light|dark">` forces a theme; any element can carry `data-theme` to theme just that region.
- The header's theme switcher (`data-component="theme-switcher"`, System/Light/Dark) saves the choice to
  `localStorage["facade:theme"]`; `scripts/theme-init.js` (blocking, before the stylesheet) re-applies it before
  first paint. `tools/seo.mjs` adds that script to every page.

Fonts are self-hosted: `tokens/font.css` declares `@font-face` (after its tokens) for Montserrat, Playfair Display and
Source Code Pro as variable WOFF2 files in `assets/fonts/` (one file per style covers every weight), split into
`latin` and `latin-ext` subsets with `unicode-range`. A page only downloads the faces and subsets its text
uses, e.g. 57 KB for upright Montserrat on an English page. The `.ttf` files are the untouched sources.

## Menu

`<nav data-component="menu">` handles plain links, dropdowns, nested flyouts, split link + toggle items and
mega menus. Switching an item between dropdown and mega is `data-variant="dropdown"` ↔ `"mega"` in HTML or
`variant` in `scripts/config/navigation.js`. Below `data-breakpoint` it collapses behind a toggle.
See `layout/menu.html`.

## Icons

Facade ships two icon packs, loaded on demand as inline SVG by `scripts/core/icons.js`:

| Pack | Use | Licence |
|---|---|---|
| [Lucide](https://lucide.dev) (default) | UI chrome: menu, search, chevrons, theme | ISC |
| [Phosphor](https://phosphoricons.com) | Brand logos and anything Lucide lacks; six weights | MIT |

```html
<span data-icon="search"></span>                          <!-- Lucide -->
<span data-icon="ph:github-logo"></span>                  <!-- Phosphor, regular -->
<span data-icon="ph:heart" data-icon-weight="fill"></span>
<span data-icon="chevron-down">▾</span>                  <!-- fallback text until it loads -->
```

Icons are decorative (`aria-hidden`), so the control's text, or a `.visually-hidden` span, is its name.
Add `data-icon-label="…"` only when the icon carries meaning on its own. They use `currentColor` and
size to `1.25em` (override with `--icon-size`). Versions are pinned in `scripts/config/icons.js` and
fetched from jsDelivr; to self-host, copy the SVGs into `assets/icons/` and change the `url` functions.

## SEO

All SEO metadata comes from `tools/site.config.mjs` (site origin, organisation, one entry per page with
title and description). After adding or changing a page, partial or config entry, run:

```sh
node tools/seo.mjs                                   # uses site.url from the config
SITE_URL=https://your-domain node tools/seo.mjs      # or override the origin
```

It rewrites, idempotently and only between its markers:

- `<title>` and the `<!-- seo:start -->…<!-- seo:end -->` block in `<head>`: description, robots, canonical,
  theme colour, manifest, Open Graph, Twitter card, and JSON-LD (`Organization`, `WebSite`, `WebPage` /
  `CollectionPage`, `BreadcrumbList`)
- a visible breadcrumb `nav` at the top of `<main>` that matches the JSON-LD
- inlined copies of `partials/header.html` and `partials/footer.html`, so crawlers get real navigation
  links without running JavaScript (with `aria-current="page"` set statically)
- `sitemap.xml`, `robots.txt` and `site.webmanifest`

**`site.url` is a placeholder (`https://facade.example.com`).** Set the real origin before deploying.

New page checklist: create the HTML with `<div data-include="partials/header.html"></div>`, footer include
and `<main id="main" tabindex="-1">`, add it to `tools/site.config.mjs`, run `node tools/seo.mjs`.

## Accessibility audit

`tools/audit.js` is an in-browser smoke test (accessible names, labels, alt text, broken ARIA id
references, heading order, duplicate landmarks, SEO tags). With the dev server running, in the console:

```js
const { audit } = await import("/tools/audit.js"); console.table(await audit());
```

It complements, not replaces, axe and testing with a real screen reader.

## Placeholder media

`elements/media.html` references `assets/media/*.mp4|webm|mp3|ogg` and `assets/sample.pdf`, which don't
exist yet. Drop real files in to replace the placeholders (they 404 until then).
