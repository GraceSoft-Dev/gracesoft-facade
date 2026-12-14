# Using GraceSoft Facade in a product

A step-by-step setup for a product repo that lives in the **GraceSoft-Dev** GitHub organisation. CI
installs the package with the workflow's built-in `GITHUB_TOKEN`, so no CI secrets are needed.

- Package: `@gracesoft-dev/facade`, on GitHub Packages (private)
- Includes: tokens, fonts, `gs-*` components, theming, brand tooling, Lucide + Phosphor icons
- Reference: [INTEGRATION.md](INTEGRATION.md) (all options) · [BRAND.md](BRAND.md) (what to build with)

---

## Before you start

- [ ] Facade is published: **GraceSoft-Dev** → **Packages** shows **facade** (1.0.0 or later).
- [ ] The product repo is in the **GraceSoft-Dev** organisation.
- [ ] Node.js 20 or newer is installed locally.

## 1. Give the product repo read access to the package (once per product)

1. Open **github.com/orgs/GraceSoft-Dev/packages** and click **facade**.
2. In the right-hand sidebar, click **Package settings**.
3. Find **Manage Actions access**, click **Add Repository**, and pick the product repo.
4. Set its role to **Read**.

The product's GitHub Actions can now install the package with `GITHUB_TOKEN`. Repeat for each product repo.

## 2. Sign in on your computer (once per machine)

GitHub Packages needs a login even to install, including on your own machine.

1. github.com → avatar → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**.
2. Tick only **`read:packages`**, choose an expiry, and generate it. If you're asked to authorise it for **GraceSoft-Dev**, approve that.
3. In a terminal:

   ```bash
   npm login --scope=@gracesoft-dev --auth-type=legacy --registry=https://npm.pkg.github.com
   ```

   - **Username:** your GitHub username (e.g. `gsDavina`), not the organisation
   - **Password:** paste the token
   - **Email:** any email on your GitHub account

   The token is saved in your user-level `.npmrc`, never in a project.

## 3. Point the product at the registry

In the product's root folder, create `.npmrc` with this one line and commit it (it contains no secret):

```ini
@gracesoft-dev:registry=https://npm.pkg.github.com
```

Only `@gracesoft-dev/*` packages come from GitHub; everything else still comes from npm.

## 4. Install

```bash
npm install @gracesoft-dev/facade
```

Lucide and Phosphor are installed with it automatically. The favicon generator also needs:

```bash
npm install -D sharp png-to-ico
```

## 5. Wire it into the app (Laravel + Vite)

**5.1 Styles.** Replace `resources/css/app.css` with:

```css
@import '@gracesoft-dev/facade/tailwind.css';
@source '../views';
```

This brings in Tailwind v4, the tokens, fonts, reset, element styles and components, and removes Tailwind's default colour palette. Tailwind's Preflight is not loaded: Facade's reset replaces it. Facade sits in `@layer facade`, below Tailwind's utilities, so `gs-btn w-full` is full width and your own unlayered CSS wins over both.

No Tailwind? Import `@gracesoft-dev/facade/facade.css` instead, plus `@gracesoft-dev/facade/utilities.css` for Facade's own utility classes. Upgrading from 1.x: see [MIGRATION-v2.md](MIGRATION-v2.md).

**5.2 Behaviour.** Add to `resources/js/app.js`:

```js
import '@gracesoft-dev/facade/facade.js';
```

**5.3 Brand files.** Create a `brand/` folder in the project root:

| File                                | What it is                                                 |
| ----------------------------------- | ---------------------------------------------------------- |
| `logo.svg`, `logo.dark.svg`         | Product initials (brand colours / white)                   |
| `logo-s.png`                        | Square initials, at least 512×512, source of every favicon |
| `wordmark.svg`, `wordmark.dark.svg` | Wordmark (brand colours / white)                           |
| `og.png`                            | Link-preview image, 1200×630                               |

**5.4 Generate brand assets and icons on every build.** In the product's `package.json`, set:

```json
"scripts": {
  "build": "facade brand --out public --name \"GraceSoft Capture\" && facade icons --out public/icons --scan resources && vite build"
}
```

- `facade brand` writes the favicons, `site.webmanifest`, `public/brand/` and `public/brand/head.html`.
- `facade icons --scan resources` builds icon sprites containing only the icons your views use. It finds `lucide:house` names and 2.x `data-icon` hosts. 2.x hosts load sprites from `/icons/` (change it with `<html data-gs-icons="…">`).

Add the generated files to `.gitignore`:

```gitignore
/public/brand/
/public/icons/
/public/favicon.ico
/public/favicon-32.png
/public/apple-touch-icon.png
/public/icon-192.png
/public/icon-512.png
/public/site.webmanifest
```

**5.5 Product stage.** In `.env` (and your production environment):

```dotenv
GRACESOFT_STAGE=beta
GRACESOFT_FEEDBACK_URL=https://gracesoft.dev/feedback
```

Use `stable` at launch: the beta badge and banner then disappear.

**5.6 Layout.** In your main layout (e.g. `resources/views/layouts/app.blade.php`):

```blade
@php($facade = json_decode(file_get_contents(base_path('node_modules/@gracesoft-dev/facade/dist/theme-init.json')), true))
<!doctype html>
<html lang="{{ app()->getLocale() }}" data-gs-stage="{{ env('GRACESOFT_STAGE', 'stable') }}" data-gs-feedback-url="{{ env('GRACESOFT_FEEDBACK_URL') }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? config('app.name') }}</title>
    <script nonce="{{ Vite::cspNonce() }}">{!! $facade['script'] !!}</script>
    @include('partials.facade-head')
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="gs-page">
    <a class="gs-skip-link" href="#main">Skip to content</a>
    <div data-gs-stage-banner></div>

    <header class="gs-header">
        <div class="gs-header__inner">
            <a class="gs-header__brand" href="/">
                <img class="gs-logo gs-logo--wordmark" src="/brand/wordmark.svg" alt="{{ config('app.name') }}" data-gs-logo>
                <span data-gs-stage-badge></span>
            </a>
            <nav class="gs-header__nav" id="main-nav" aria-label="Main">
                <ul class="gs-nav">
                    <li><a class="gs-nav__link" href="/" @if(request()->is('/')) aria-current="page" @endif>Home</a></li>
                </ul>
            </nav>
            <div class="gs-header__actions">
                <button type="button" class="gs-btn gs-btn--ghost gs-btn--icon" data-gs-theme-toggle aria-label="Theme">
                    <i data-gs-icon="lucide:sun-moon"></i>
                </button>
                <button type="button" class="gs-header__menu-toggle" data-gs-nav-toggle aria-controls="main-nav" aria-expanded="false" aria-label="Menu">
                    <i data-gs-icon="lucide:menu"></i>
                </button>
            </div>
        </div>
    </header>

    <main id="main" class="gs-container">
        @yield('content')
    </main>

    <footer class="gs-footer">
        <div class="gs-footer__inner">
            <div class="gs-footer__brand">
                <img class="gs-logo gs-logo--wordmark" src="/brand/wordmark.svg" alt="GraceSoft" data-gs-logo>
            </div>
            <nav class="gs-footer__links" aria-label="Legal">
                <a href="/terms">Terms of Service</a>
                <a href="/privacy">Privacy Policy</a>
            </nav>
            <p class="gs-footer__meta">© {{ date('Y') }} GraceSoft</p>
        </div>
    </footer>
</body>
</html>
```

- The theme `<script>` must stay **first in `<head>`**. It applies light/dark before the page paints.
- Create `resources/views/partials/facade-head.blade.php` by copying the contents of
  `public/brand/head.html` (favicons and Open Graph tags) after running `npm run build` once.
- No Content Security Policy yet? You can remove the `nonce="…"` attribute.
- For the full 3-state toggle icons (sun / moon / monitor), see `gs-theme-toggle` in [BRAND.md](BRAND.md).

**5.7 Build and check.**

```bash
npm run build
```

```bash
npx facade check resources/views
```

`facade check` flags raw colours, invented `gs-*` classes and icon names that don't exist.

**5.8 Optional: AI rules.** Installs Facade's UI rules as a Claude skill, so Claude Code writes on-brand UI in this product:

```bash
npx facade skill
```

## 6. CI: install with `GITHUB_TOKEN`

Create `.github/workflows/build.yml` in the product (or add the `setup-node` and `npm ci` parts to your existing workflow):

```yaml
name: Build

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read
  packages: read # lets GITHUB_TOKEN read @gracesoft-dev/facade

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5

      - uses: actions/setup-node@v5
        with:
          node-version: 22
          registry-url: https://npm.pkg.github.com
          scope: '@gracesoft-dev'

      - run: npm ci
        env:
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      - run: npm run build

      - run: npx facade check resources/views
```

Both pieces are required: **`packages: read`** in the workflow, and the repo added under **Manage Actions access** (step 1).

## 7. Deploying

**Build in GitHub Actions (recommended).** Run `npm run build` in CI as above and deploy the built files
(`public/build`, `public/brand`, `public/icons`, favicons). The server then needs no npm access.

**Building on the server instead** (e.g. a Forge deploy script running `npm ci`): `GITHUB_TOKEN` only
exists inside GitHub Actions, so the server needs its own token.

1. Create a classic token with `read:packages`, ideally on a bot or machine account, not your personal one.
2. On the server, add it to the deploy user's `~/.npmrc` (not the project's):

   ```ini
   //npm.pkg.github.com/:_authToken=YOUR_TOKEN_HERE
   ```

## 8. Updating Facade

```bash
npm update @gracesoft-dev/facade
```

Read the package's `CHANGELOG.md` for what changed, rebuild, and re-run `npx facade check resources/views`.

## Troubleshooting

| Error                                       | Cause                                                       | Fix                                                              |
| ------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------- |
| `401 Unauthorized` on install (locally)     | Not signed in, or token expired                             | Repeat step 2                                                    |
| `401` / `403` in GitHub Actions             | Missing `packages: read`, or repo not added to the package  | Check step 6 permissions and step 1                              |
| `404 Not Found` for `@gracesoft-dev/facade` | Missing `.npmrc`, or token not authorised for GraceSoft-Dev | Check step 3; re-authorise the token for the org (step 2.2)      |
| `npm ERR! code E404` only on the server     | Server has no token                                         | Section 7                                                        |
| Icons don't show                            | Sprites not generated or not served from `/icons/`          | Run `npm run build`; or set `<html data-gs-icons="/your/path/">` |
| Page flashes light then dark                | Theme script not first in `<head>`                          | Move it above `@vite` and other `<link>`s                        |

## 9. Layout without Tailwind

**The rule: layout lives in components, layout hooks and scoped CSS.** Facade's own utilities cover
spacing, colour, type, containers and grid columns. On purpose they have no flex, alignment,
position or `hover:` classes; a page that needs those writes a few lines of CSS next to its markup.
(Adding layout primitives later is possible; they would be designed in the static site first.)

Work down this list and stop at the first that fits:

1. **A component or layout hook.** Most pages need nothing else:

   | You want                        | Use                                                                    |
   | ------------------------------- | ---------------------------------------------------------------------- |
   | A marketing page top            | `data-hero`, with `data-hero-art` for the picture                      |
   | A full-width tinted section     | `data-band`                                                            |
   | A centred heading over a grid   | `data-section-intro`                                                   |
   | A row of buttons that wraps     | `data-actions`                                                         |
   | Client logos                    | `data-logo-row`                                                        |
   | A quote                         | `data-testimonial`                                                     |
   | Cards in equal columns          | `data-card-grid`, or `auto-grid` with `data-min="s"` for anything else |
   | A title with controls beside it | `data-toolbar`, `data-filters`                                         |
   | A sidebar app                   | `data-app-shell`, `data-app-nav`, `data-app-main`                      |
   | Sign-in, 404 and 500 pages      | `data-auth`, `data-error-page`                                         |
   | A policy                        | `data-legal-layout`                                                    |
   | Even gaps between blocks        | `flow`                                                                 |

2. **A Facade utility**, for one-off spacing or a container: `container-fixed-l`, `p-m`, `gap-s-m`.
3. **Scoped CSS**, using Facade's tokens for every size and colour.

Astro and Svelte scope a `<style>` block to the component:

```astro
<div class="split">
  <slot />
</div>

<style>
  .split {
    display: grid;
    gap: var(--gs-space-m-l);
    align-items: center;
  }

  @media (width >= 64rem) {
    .split {
      grid-template-columns: 2fr 1fr;
    }
  }
</style>
```

Blade has no scoping, so name the class after the view and push the styles to the head:

```blade
@push('styles')
<style nonce="{{ Vite::cspNonce() }}">
    .pricing-split { display: grid; gap: var(--gs-space-m-l); }
    @media (width >= 64rem) { .pricing-split { grid-template-columns: 2fr 1fr; } }
</style>
@endpush

<div class="pricing-split">…</div>
```

(with `@stack('styles')` in the layout's `<head>`). Used on more than one page? Move it to
`resources/css`.

Your CSS needs no `!important`: it is outside Facade's layers, so it wins. Breakpoints are `40rem`
(tablet), `64rem` (desktop) and `90rem` (large); custom properties can't be used inside `@media`, so
write the number. Hide text visually with `visually-hidden`.

`npx facade check --no-tailwind src` also reports leftover Tailwind syntax (`md:`, `hover:`,
`w-[12px]`), which does nothing in these products.

## 10. Which theme control?

| Control                                                                   | Use it                                                                                                     |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **`data-component="theme-switcher"`** (three radios: System, Light, Dark) | **The default for new pages.** Every choice is visible and one tap away, and screen readers hear "1 of 3". |
| `gs-theme-toggle` (one button that cycles)                                | Only where there is room for a single icon, such as a narrow 1.x header. It stays supported until 3.0.     |
| `gs-theme-switch` (1.x segmented buttons)                                 | Existing pages. For new ones use `theme-switcher`.                                                         |

Use one per page. They all save to `gs-theme` and stay in step, so old and new pages can be mixed
while you migrate.

```html
<fieldset data-component="theme-switcher">
  <legend class="visually-hidden">Theme</legend>
  <label
    ><input type="radio" name="theme" value="system" checked /><span data-icon="monitor"></span
    ><span data-label>System</span></label
  >
  <label
    ><input type="radio" name="theme" value="light" /><span data-icon="sun"></span
    ><span data-label>Light</span></label
  >
  <label
    ><input type="radio" name="theme" value="dark" /><span data-icon="moon"></span
    ><span data-label>Dark</span></label
  >
</fieldset>
```
