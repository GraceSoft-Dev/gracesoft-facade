# gracesoft/facade-blade

Blade components for [GraceSoft Facade](../../README.md). They output exactly the same `gs-*` markup
as the CSS layer, so styles, behaviour (`facade.js`) and docs (`BRAND.md`) apply unchanged.

## Install

The CSS/JS still come from the npm package (`@import '@gracesoft-dev/facade/tailwind.css'` in
`resources/css/app.css`). Add this package for the Blade side:

Composer can't install from a sub-folder of a Git repo, so until the adapter is split into its own
repository (see below) use a `path` repository pointing at a checkout of this repo:

```json
// composer.json
"repositories": [
  { "type": "path", "url": "../gracesoft-facade/adapters/blade" }
],
"require": { "gracesoft/facade-blade": "*" }
```

**Publishing (one-off):** split the folder into `gracesoft/facade-blade` and tag it, e.g.
`git subtree split --prefix adapters/blade -b facade-blade` then push that branch to the new repo
(or automate with a split action). Products then use a `vcs` repository or Packagist.

The service provider is auto-discovered. Optional: `php artisan vendor:publish --tag=facade-config`.

```dotenv
GRACESOFT_STAGE=beta
GRACESOFT_FEEDBACK_URL=https://gracesoft.dev/feedback
```

## Layout

```blade
<!doctype html>
<html lang="en" @facadeHtmlAttributes>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <x-gs::head :title="$title" description="…" />   {{-- theme-init first; nonce from Vite::cspNonce() --}}
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <x-gs::stage-banner />
    <header class="gs-header">
        <div class="gs-header__inner">
            <a class="gs-header__brand" href="/"><x-gs::logo kind="wordmark" alt="GraceSoft Capture" /><x-gs::stage-badge /></a>
            …
            <div class="gs-header__actions"><x-gs::theme-toggle /></div>
        </div>
    </header>
    <main id="main" class="gs-container">{{ $slot }}</main>
</body>
</html>
```

## Components

| Component                                                                           | Renders                                                                                           |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `<x-gs::head title description nonce />`                                            | theme-init `<script>` (nonce or hash), favicons, manifest, Open Graph                             |
| `<x-gs::button variant size href type block icon loading disabled>`                 | `gs-btn` as `<button>` or `<a>`                                                                   |
| `<x-gs::field name label as type help error hint value>`                            | `gs-field` with label, control, help and error linked; reads `$errors`                            |
| `<x-gs::check name label type="checkbox\|radio\|switch" checked>`                   | `gs-check` + `gs-checkbox` / `gs-radio` / `gs-switch`                                             |
| `<x-gs::card title subtitle variant>` + `footer` slot                               | `gs-card`                                                                                         |
| `<x-gs::badge variant>`                                                             | `gs-badge`                                                                                        |
| `<x-gs::alert variant title>`                                                       | `gs-alert` with Lucide icon and the right `role`                                                  |
| `<x-gs::dialog id title size static>` + `footer` slot                               | native `<dialog class="gs-dialog">`                                                               |
| `<x-gs::empty title>` + `icon`, `actions` slots                                     | `gs-empty`                                                                                        |
| `<x-gs::logo kind alt>`                                                             | `gs-logo`, or a no-flash `gs-logo-swap` pair when `brand/<kind>.dark.svg` exists                  |
| `<x-gs::stage-badge />`, `<x-gs::stage-banner />`                                   | stage badge / banner slot (nothing when stable)                                                   |
| `<x-gs::icon name label class>` (Lucide `lucide:…`, Phosphor `ph:…`, `ph-bold:…` …) | sprite `<svg class="gs-icon"><use …>`; run `npx facade icons --out public/icons --scan resources` |
| `<x-gs::theme-toggle />`                                                            | 3-state `gs-theme-toggle`                                                                         |
| `@facadeHtmlAttributes`                                                             | `data-gs-stage` / `data-gs-feedback-url` on `<html>`                                              |

Everything else (header, footer, table, pricing) is plain markup: copy it from `docs/BRAND.md` or the playground.

## Development

`resources/generated/` is written by `pnpm build` in the repo root and committed; a unit test fails if it drifts.

```bash
composer install
vendor/bin/phpunit
```
