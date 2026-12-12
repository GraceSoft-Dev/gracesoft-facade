# Handover: Facade adopts the paper design, PaperStack retires

M10 of `_internal-docs/01-facade-static-milestones.md`. This repo (Facade static) is where the design was
built and tested. This document lists what moves into GraceSoft Facade and how to retire PaperStack.
**Every step here needs a person:** an account, a signature, a date or a public announcement.

## Part 1 — Port into GraceSoft Facade

The package is already built from this repo (`npm run build` → `dist/`). There are two ways to port:

**A. Facade consumes the package (recommended).** GraceSoft Facade depends on `@gracesoft/facade` and
deletes its own copies of the CSS and JS. One source of truth, and updates arrive through Renovate.

**B. Copy the source.** Copy `styles/`, `scripts/`, `assets/fonts/` and `tools/{tokens,contrast,build-css,smoke}.mjs`
into GraceSoft Facade and keep the build there. Do this only if this repo is going to be archived.

### Checklist

- [ ] Decide A or B. Also settle the registry and licence questions in `docs/decisions.md` (needed to publish).
- [ ] Sign off D7–D11 in `docs/decisions.md` (currently "proposed" or "implemented, awaiting sign-off").
- [ ] Publish `0.1.0` (`docs/install.md` → Publishing). The pending changeset is `.changeset/paper-revamp.md`.
- [ ] Move one product over by following `docs/migration.md`. Laravel first (Vite), then Astro.
- [ ] Run the people-only checks from `_internal-docs/02-facade-static-test-checklist.md`: forced colours,
      keyboard-only, VoiceOver and NVDA, and real devices.
- [ ] Replace the placeholder legal copy in `templates/policy.html` with the lawyer-reviewed text.

**Done when** at least one GraceSoft product is in production on the new Facade.

## Part 2 — Retire PaperStack

PaperStack (`gracesoft-paperstack`) is a pnpm/Turbo monorepo. It has seven packages, all at `1.0.0`:
`@paperstack/{tokens,foundations,utilities,components,themes,icons,adapters}`. Licences are the Core
and Pro EULAs (`licenses/EULA-CORE.txt`, `licenses/EULA-PRO.txt`), sold on Lemon Squeezy.

Its design ideas were harvested into Facade on 2026-12-04 (`_reference/paperstack-harvest.md`). Nothing
in Facade depends on PaperStack.

### Order of steps

| # | Step | Who / where |
|---|---|---|
| 1 | Pick the end-of-life date. A suggestion: **six months after the announcement**. | Owner |
| 2 | Read both EULAs for promised update or support periods. The EOL date must not cut one short. | Owner (legal if unclear) |
| 3 | Lemon Squeezy: set each PaperStack product to unavailable or archived so no new sales happen. Keep existing orders and **file downloads** working. | Lemon Squeezy dashboard |
| 4 | Publish the announcement (draft below) on the PaperStack site/docs, the README, and an email to buyers. | Owner |
| 5 | Until EOL: security fixes only. Label the repo and close feature requests with a link to the announcement. | Maintainer |
| 6 | Deprecate the npm packages (commands below), **only if they were ever published**. | npm account with publish rights |
| 7 | At EOL: final release notes, then archive the GitHub repo (Settings → Archive). Keep the docs site up, read-only, for at least a year. | GitHub owner |

### npm

First check what was actually published:

```bash
for p in tokens foundations utilities components themes icons adapters; do npm view @paperstack/$p version 2>/dev/null && echo "  ^ @paperstack/$p"; done
```

Then, for each package that exists:

```bash
npm deprecate "@paperstack/tokens@*" "PaperStack reached end of life on <DATE>. Use @gracesoft/facade instead: <MIGRATION URL>"
```

Run it for `foundations`, `utilities`, `components`, `themes`, `icons` and `adapters` in the same way.
Deprecating keeps installs working; it only adds a warning. Do **not** `npm unpublish`.

### Draft announcement

> **PaperStack end of life**
>
> PaperStack's design (the paper surfaces, the stabilo highlight, the fluid type scale) now lives on in
> GraceSoft Facade, our maintained design system. To focus our work there, PaperStack will reach end of
> life on **<DATE>**.
>
> - **New sales stop today.** If you already bought Core or Pro, your licence is unchanged. You can keep
>   using PaperStack in every project it covers, for as long as you like.
> - **Downloads stay available** from your Lemon Squeezy order page.
> - **Until <DATE> we fix security issues only.** After that date the repository is archived and
>   read-only.
> - **Moving on:** <link to a public migration note, if Facade is released publicly>.
>
> Thank you for building with PaperStack. Questions: <support address>.

Before this goes out, the owner decides whether Facade is public. If it is internal-only (an open
question in `docs/decisions.md`), change "Moving on" to point buyers elsewhere, or remove it.

**Done when** the announcement is public, Lemon Squeezy sales are off, and the npm packages, if there
are any, show the deprecation notice.
