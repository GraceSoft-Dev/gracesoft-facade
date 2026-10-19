# GraceSoft Facade — 03 · Test Checklist

> Release gate for every Facade version. Items marked 🤖 are automated in CI; everything else is checked manually in the playground.
> Status: **Planning** · Owner: D.L. · Last updated: 2026-10-19

---

## How to use

1. Run `pnpm test` (unit) and `pnpm test:e2e` (Playwright + axe) and confirm all 🤖 items are green.
2. Open the playground and work through the manual items in **Chrome, Firefox and Safari**, plus one mobile device.
3. Record the version, date and any failures in the sign-off table at the bottom.

---

## 1. Tokens

- [ ] 🤖 Stylelint: no raw hex/rgb/hsl values outside `tokens.css`
- [ ] Every role token (surface, text, border, accent, semantic) has a light and dark value
- [ ] 🤖 All text/background role pairs meet **WCAG AA** (4.5:1 body, 3:1 large text/UI) in both themes
- [ ] Overriding `--gs-accent` re-themes accent elements without breaking contrast
- [ ] `tokens.css` alone works in a no-build HTML page

## 2. Fonts (self-hosted)

- [ ] 🤖 **Zero network requests** to `fonts.googleapis.com`, `fonts.gstatic.com` or any external host
- [ ] Montserrat, Playfair Display and Source Code Pro all load from the product's own origin
- [ ] Variable weights render correctly across the full range used
- [ ] `font-display: swap`: text is visible during load (test with throttled network)
- [ ] Fallback fonts cause minimal layout shift (🤖 CLS < 0.1 on playground)
- [ ] Works under CSP `font-src 'self'`
- [ ] `OFL.txt` is included in the published package
- [ ] Latin Extended characters (e.g. é, ü, ā) render in all three fonts

## 3. Tailwind integration

- [ ] 🤖 Default Tailwind colors are removed (`bg-indigo-600` produces no CSS)
- [ ] 🤖 GraceSoft utilities generate correctly (`bg-brand`, `font-display`, etc.)
- [ ] `dark:` variant responds to `data-theme="dark"`, not just OS preference
- [ ] Tailwind utilities can override `gs-*` component styles (e.g. `gs-btn w-full`)
- [ ] One-line import works in a fresh **Laravel + Vite** app
- [ ] One-line import works in a fresh **SvelteKit** or **Astro** app
- [ ] Non-Tailwind usage (`dist/*.css` + `facade.js`) works in plain HTML / Tauri

## 4. Theming

- [ ] Toggle cycles Light → Dark → System and the UI updates immediately
- [ ] Choice persists across reloads (`localStorage` key `gs-theme`)
- [ ] 🤖 No flash of wrong theme on hard reload, in all three states
- [ ] System mode follows OS theme changes **live** without reload
- [ ] Changing theme in one tab updates other open tabs
- [ ] Works when `localStorage` is blocked (falls back to System, no errors)
- [ ] 🤖 Works under strict CSP with **nonce**; no `unsafe-inline` required
- [ ] 🤖 Published SHA-256 hash matches the shipped `theme-init.js`
- [ ] Toggle has an accessible name and announces the current state

## 5. Brand assets

- [ ] Replacing `brand/logo.svg` and `brand/wordmark.svg` updates the UI with no code changes
- [ ] `.dark` variants are used in dark mode when present
- [ ] Light assets are used in both themes when `.dark` variants are absent
- [ ] 🤖 `facade brand` generates the full favicon set from `logo-s.png`
- [ ] Favicon appears correctly in browser tab (light and dark browser chrome)
- [ ] Apple touch icon appears when saved to iOS home screen
- [ ] `site.webmanifest` icons are valid
- [ ] `og.png` is referenced in `og:image` and renders in a link preview (e.g. Telegram, LinkedIn, Slack)
- [ ] Generator warns if `logo-s.png` is smaller than 512×512

## 6. Product stage tags

- [ ] Each stage (`alpha`, `beta`, `early-access`, `preview`) renders the correct badge label
- [ ] `stable` renders **no** badge, banner or feedback link
- [ ] Stage can be set via `GRACESOFT_STAGE` env (Laravel and Node) and via `data-gs-stage`
- [ ] Banner is dismissible and stays dismissed for the session
- [ ] Feedback link uses the configured URL and is hidden when none is set
- [ ] Badge is readable in both themes and doesn't break header layout on mobile

## 7. Components

For **every** component in the playground:

- [ ] Renders correctly in light and dark
- [ ] Hover, active, focus-visible and disabled states are all distinct
- [ ] Visible focus ring meets 3:1 contrast
- [ ] Fully keyboard operable (Tab, Shift+Tab, Enter, Space, Esc where relevant)
- [ ] Responsive from 320px to wide desktop; no horizontal scroll
- [ ] Uses only tokens (no raw values)
- [ ] 🤖 Visual regression screenshot matches baseline (light + dark)

Component-specific:

- [ ] Button: loading state disables repeat clicks and is announced
- [ ] Form fields: label association, help text and error text linked via `aria-describedby`
- [ ] Modal: traps focus, closes on Esc, returns focus to trigger
- [ ] Toast: announced via live region; doesn't steal focus
- [ ] Table: scrolls horizontally inside its container on small screens
- [ ] Nav: mobile menu is keyboard and screen-reader accessible

## 8. Accessibility (global)

- [ ] 🤖 axe-core reports **no** serious/critical violations on any playground page, either theme
- [ ] `prefers-reduced-motion` disables non-essential animation
- [ ] Page is usable at 200% zoom
- [ ] Screen reader smoke test (VoiceOver or NVDA) on kitchen-sink page

## 9. Security & privacy

- [ ] 🤖 No third-party network requests of any kind from the package
- [ ] No inline styles or scripts required beyond the nonce/hash-able `theme-init.js`
- [ ] Playground runs under a strict CSP (`default-src 'self'`) with no violations in console
- [ ] No cookies set; only `localStorage` key `gs-theme` (and banner dismissal in `sessionStorage`)
- [ ] 🤖 `pnpm audit` shows no high/critical issues in runtime dependencies (target: zero runtime deps)

## 10. Packaging & release

- [ ] 🤖 `package.json` `exports` resolve for every documented path
- [ ] 🤖 Published tarball contains `dist/`, fonts, `OFL.txt`, `README`, `CHANGELOG`; no source maps or test files unless intended
- [ ] Installs from GitHub Packages in a clean Laravel project and a clean Node project
- [ ] CSS bundle size recorded; no unexpected growth vs. previous release
- [ ] Changeset entry written; version bumped per SemVer
- [ ] Breaking changes documented with migration notes

## 11. Documentation & AI rules

- [ ] `BRAND.md` reflects every token and component in this release
- [ ] Brand webpage regenerated from `BRAND.md`
- [ ] `AI-RULES.md` is up to date
- [ ] **AI smoke test:** a fresh Claude Code session given only `AI-RULES.md` builds a sample page (header, form, card, pricing table) that:
  - [ ] uses `gs-*` components where available
  - [ ] uses no raw colors, font names or arbitrary values
  - [ ] invents no non-existent `gs-*` classes

---

## Sign-off

| Version | Date | Browsers tested | Failures / notes | Signed off |
|---|---|---|---|---|
| | | | | |
