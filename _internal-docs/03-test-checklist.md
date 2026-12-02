# GraceSoft Facade — 03 · Test Checklist

> Release gate for every Facade version. Items marked 🤖 are automated in CI; everything else is checked manually in the playground.
> Status: **Stable (1.0.0)** · Owner: D.L. · Last updated: 2026-12-02
>
> Ticked items were verified on 2026-10-19; the test or method is noted in _italics_. Unticked items need a person, a device or an external service.

---

## How to use

1. Run `pnpm test` (unit) and `pnpm test:e2e` (Playwright + axe) and confirm all 🤖 items are green. `pnpm ci:docker` runs the whole CI pipeline on Linux.
2. Open the playground (`pnpm dev`) and work through the manual items in **Chrome, Firefox and Safari**, plus one mobile device.
3. Record the version, date and any failures in the sign-off table at the bottom.

---

## 1. Tokens

- [x] 🤖 Stylelint: no raw hex/rgb/hsl values outside `tokens.css` _(`.stylelintrc.json`, `pnpm lint`)_
- [x] Every role token (surface, text, border, accent, semantic) has a light and dark value _(tokens.test.ts)_
- [x] 🤖 All text/background role pairs meet **WCAG AA** (4.5:1 body, 3:1 large text/UI) in both themes _(tokens.test.ts, 130+ pairs)_
- [x] Overriding `--gs-accent` re-themes accent elements without breaking contrast _(tokens.test.ts sample accents; components.spec.ts accent picker)_
- [x] `tokens.css` alone works in a no-build HTML page _(tokens.spec.ts, tokens-only.html)_

## 2. Fonts (self-hosted)

- [x] 🤖 **Zero network requests** to `fonts.googleapis.com`, `fonts.gstatic.com` or any external host _(tokens.spec.ts, security.spec.ts on every page)_
- [x] Montserrat, Playfair Display and Source Code Pro all load from the product's own origin _(tokens.spec.ts)_
- [x] Variable weights render correctly across the full range used _(fonts.test.ts keeps the `wght` axis; visual baselines)_
- [x] `font-display: swap`: text is visible during load (test with throttled network) _(security.spec.ts blocks fonts and checks text renders)_
- [x] Fallback fonts cause minimal layout shift (🤖 CLS < 0.1 on playground) _(security.spec.ts with delayed fonts)_
- [x] Works under CSP `font-src 'self'` _(playground served with that CSP)_
- [x] `OFL.txt` is included in the published package _(pack.test.ts)_
- [x] Latin Extended characters (e.g. é, ü, ā) render in all three fonts _(fonts.test.ts glyph coverage; typography page)_

## 3. Tailwind integration

- [x] 🤖 Default Tailwind colors are removed (`bg-indigo-600` produces no CSS) _(tailwind.test.ts)_
- [x] 🤖 GraceSoft utilities generate correctly (`bg-brand`, `font-display`, etc.) _(tailwind.test.ts)_
- [x] `dark:` variant responds to `data-theme="dark"`, not just OS preference _(tailwind.test.ts)_
- [x] Tailwind utilities can override `gs-*` component styles (e.g. `gs-btn w-full`) _(tailwind.test.ts layer order; components.spec.ts)_
- [x] One-line import works in a fresh **Laravel + Vite** app _(Laravel 13 scratch app, packed tarball)_
- [x] One-line import works in a fresh **SvelteKit** or **Astro** app _(Astro scratch app, packed tarball; `examples/vite-app` in CI)_
- [x] Non-Tailwind usage (`dist/*.css` + `facade.js`) works in plain HTML / Tauri _(the whole playground is plain HTML; Tauri itself not tested)_

## 4. Theming

- [x] Toggle cycles Light → Dark → System and the UI updates immediately _(theme.spec.ts)_
- [x] Choice persists across reloads (`localStorage` key `gs-theme`) _(theme.spec.ts)_
- [x] 🤖 No flash of wrong theme on hard reload, in all three states _(theme.spec.ts, theme checked when `<body>` is created)_
- [x] System mode follows OS theme changes **live** without reload _(theme.spec.ts)_
- [x] Changing theme in one tab updates other open tabs _(theme.spec.ts)_
- [x] Works when `localStorage` is blocked (falls back to System, no errors) _(theme.spec.ts, theme.test.ts)_
- [x] 🤖 Works under strict CSP with **nonce**; no `unsafe-inline` required _(theme.spec.ts)_
- [x] 🤖 Published SHA-256 hash matches the shipped `theme-init.js` _(theme.test.ts; theme.spec.ts under a hash CSP)_
- [x] Toggle has an accessible name and announces the current state _(theme.spec.ts)_

## 5. Brand assets

- [x] Replacing `brand/logo.svg` and `brand/wordmark.svg` updates the UI with no code changes _(filename-only references; brand.spec.ts)_
- [x] `.dark` variants are used in dark mode when present _(brand.spec.ts, logo.test.ts, Blade/server pair)_
- [x] Light assets are used in both themes when `.dark` variants are absent _(brand.spec.ts 404 fallback)_
- [x] 🤖 `facade brand` generates the full favicon set from `logo-s.png` _(brand.test.ts)_
- [ ] Favicon appears correctly in browser tab (light and dark browser chrome)
- [ ] Apple touch icon appears when saved to iOS home screen
- [x] `site.webmanifest` icons are valid _(brand.test.ts sizes; brand.spec.ts resolves each icon)_
- [ ] `og.png` is referenced in `og:image` and renders in a link preview (e.g. Telegram, LinkedIn, Slack) — _reference verified (brand.spec.ts, server.test.ts); link previews need a deployed URL_
- [x] Generator warns if `logo-s.png` is smaller than 512×512 _(brand.test.ts)_

## 6. Product stage tags

- [x] Each stage (`alpha`, `beta`, `early-access`, `preview`) renders the correct badge label _(stage.test.ts, brand.spec.ts)_
- [x] `stable` renders **no** badge, banner or feedback link _(stage.test.ts, brand.spec.ts, Blade tests)_
- [x] Stage can be set via `GRACESOFT_STAGE` env (Laravel and Node) and via `data-gs-stage` _(server.test.ts, Blade tests, Laravel 13 scratch app)_
- [x] Banner is dismissible and stays dismissed for the session _(brand.spec.ts)_
- [x] Feedback link uses the configured URL and is hidden when none is set _(stage.test.ts)_
- [x] Badge is readable in both themes and doesn't break header layout on mobile _(contrast tests; brand.spec.ts at 320px)_

## 7. Components

For **every** component in the playground:

- [x] Renders correctly in light and dark _(visual baselines, reviewed)_
- [x] Hover, active, focus-visible and disabled states are all distinct _(components.spec.ts for buttons; CSS review for the rest)_
- [x] Visible focus ring meets 3:1 contrast _(tokens.test.ts focus ring vs every surface)_
- [x] Fully keyboard operable (Tab, Shift+Tab, Enter, Space, Esc where relevant) _(components.spec.ts)_
- [x] Responsive from 320px to wide desktop; no horizontal scroll _(components.spec.ts, every page at 320/768/1440)_
- [x] Uses only tokens (no raw values) _(stylelint; `facade check` on every section)_
- [x] 🤖 Visual regression screenshot matches baseline (light + dark) _(visual.spec.ts, win32 + linux baselines)_

Component-specific:

- [x] Button: loading state disables repeat clicks and is announced _(components.spec.ts)_
- [x] Form fields: label association, help text and error text linked via `aria-describedby` _(components.spec.ts, components.test.ts)_
- [x] Modal: traps focus, closes on Esc, returns focus to trigger _(components.spec.ts)_
- [x] Toast: announced via live region; doesn't steal focus _(components.spec.ts)_
- [x] Table: scrolls horizontally inside its container on small screens _(components.spec.ts)_
- [x] Nav: mobile menu is keyboard and screen-reader accessible _(components.spec.ts, a11y.spec.ts)_

## 8. Accessibility (global)

- [x] 🤖 axe-core reports **no** serious/critical violations on any playground page, either theme _(a11y.spec.ts, 17 pages × 2 themes + open dialog + open menu)_
- [x] `prefers-reduced-motion` disables non-essential animation _(components.spec.ts)_
- [x] Page is usable at 200% zoom _(covered by the 320px reflow test on every page, which is stricter)_
- [ ] Screen reader smoke test (VoiceOver or NVDA) on kitchen-sink page

## 9. Security & privacy

- [x] 🤖 No third-party network requests of any kind from the package _(security.spec.ts)_
- [x] No inline styles or scripts required beyond the nonce/hash-able `theme-init.js` _(every page runs under `style-src 'self'`)_
- [x] Playground runs under a strict CSP (`default-src 'self'`) with no violations in console _(security.spec.ts)_
- [x] No cookies set; only `localStorage` key `gs-theme` (and banner dismissal in `sessionStorage`) _(security.spec.ts)_
- [x] 🤖 `pnpm audit` shows no high/critical issues in runtime dependencies (target: zero runtime deps) _(only runtime deps are the Lucide/Phosphor SVG asset packages; package.test.ts pins them; CI audit step)_

## 10. Packaging & release

- [x] 🤖 `package.json` `exports` resolve for every documented path _(package.test.ts; build-meta.mjs)_
- [x] 🤖 Published tarball contains `dist/`, fonts, `OFL.txt`, `README`, `CHANGELOG`; no source maps or test files unless intended _(pack.test.ts)_
- [ ] Installs from GitHub Packages in a clean Laravel project and a clean Node project — _tarball verified in Laravel 13 and Astro; registry publish blocked on package scope vs repo owner_
- [x] CSS bundle size recorded; no unexpected growth vs. previous release _(`pnpm size`, `size-baseline.json`, CI)_
- [x] Changeset entry written; version bumped per SemVer _(`.changeset/facade-v1.md`, major)_
- [x] Breaking changes documented with migration notes _(CHANGELOG: none for the first release)_

## 11. Documentation & AI rules

- [x] `BRAND.md` reflects every token and component in this release _(docs.test.ts)_
- [x] Brand webpage regenerated from `BRAND.md` _(`pnpm build` → `/playground/guide/`)_
- [x] `AI-RULES.md` is up to date _(docs.test.ts)_
- [ ] **AI smoke test:** a fresh Claude Code session given only `AI-RULES.md` builds a sample page (header, form, card, pricing table) that _(procedure: `docs/AI-SMOKE-TEST.md`; check with `facade check`)_:
  - [ ] uses `gs-*` components where available
  - [ ] uses no raw colors, font names or arbitrary values
  - [ ] invents no non-existent `gs-*` classes

## 12. Browsers & devices (manual)

- [x] Chromium (automated: every E2E test, Windows + Linux)
- [ ] Firefox
- [ ] Safari
- [ ] One mobile device

---

## Sign-off

| Version | Date       | Browsers tested                        | Failures / notes                                                                 | Signed off |
| ------- | ---------- | -------------------------------------- | -------------------------------------------------------------------------------- | ---------- |
| 0.1.0   | 2026-10-19 | Chromium (Windows, Linux via Docker)   | All automated items green. Manual items above, AI smoke test, publishing pending | —          |
| 1.0.0   | 2026-12-02 | Chromium (Windows, Linux via Docker)   | Published 2026-10-20, declared stable 2026-12-02. All automated items green; manual browser/device items and AI smoke test not yet recorded here | D.L. (stable) |
