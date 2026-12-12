# GraceSoft Facade — Maintenance & Pre-Adoption To-Do

> Fixes, syncs and decisions needed in `gracesoft-facade` before products (starting with gracesoft.dev) adopt `@gracesoft-dev/facade` 2.x without Tailwind.
> Status: **Open** · Owner: D.L. · Created: 2026-12-12 · Related: `GS_CHK_Facade-Migration-Milestones.md`, `GS_CHK_Facade-Migration-Test-Checklist.md`, Facade `_internal-docs/06-v2-milestones.md`, `07-v2-test-checklist.md`, `docs/PROGRESS-V2.md`
>
> **Priority:** **P0** blocks the website migration · **P1** needed before `2.0.0` · **P2** after 2.0 / nice to have
> **Status key:** ☐ open · ◐ in progress · ☑ done

---

## Snapshot (2026-12-12)

| | gracesoft-facade | gracesoft-facade-static |
|---|---|---|
| Version | `2.0.0-next.0` (Changesets pre mode) | `0.0.0`, `private: true` |
| Head | `005cf5e` V2-M7 Bootstrap set + kanban progress | `074ab47` Sync with Facade 2.x |
| Milestones | M0, M1, M6 ☑ · M5, M7–M11 ◐ · M2–M4, M12 ☐ | M0–M9 ☑ · M10 ◐ (needs a person) |
| Port source | `vendor/facade-static/SOURCE.json` → `01f09ce` (synced 2026-12-08) | — |
| Unreleased changesets | `v2-bootstrap-set`, `v2-kanban` | 3 (paper revamp, responsive tables, 2.x sync) |
| Release-gate checklist | `07-v2-test-checklist.md`: 40 ticked, 142 open | — |

**The main finding:** Facade's vendored copy of static is from **before the paper revamp**. `vendor/facade-static/styles/` has no `components/` folder (static now has 18 component files), no paper tokens, no registers, no `prose.css`, `legal.css` or `layouts.css`, and no `templates/`. Static finished M1–M9 after the copy was taken, so most of Facade's "gated on static" items are **no longer gated**; they're just waiting to be ported. Also, `01f09ce` (the recorded port commit) is not in static's `main` history any more, so the record should be re-pinned.

---

## 1. Sync with static (unblock the gated milestones)

- [ ] **P0** Re-vendor static at `074ab47` (or a fresh tag, e.g. `static-m9`); fix `SOURCE.json` (current commit `01f09ce` no longer exists on static `main`). Tag static at the sync point (V2 doc §5: port from a tag, not from a moving `main`).
- [ ] **P0** Extend `port-static.mjs`: static's styles are now split across `styles/tokens/*`, `styles/components/*`, `core.css`, `elements.css`, `print.css`. Map every new section/file to a Facade output file; the script must fail on anything unmapped (it already does for sections).
- [ ] **P0** V2-M2 Paper colour (static M1): paper scale, warm charcoal dark, D6 accent fill, highlighter tokens, warm shadow; token parity test; contrast audit.
- [ ] **P1** V2-M3 Surfaces & elevation (static M2): elevation scale, `.sheet`, grain (off by default, CSP-safe), inset fields; old shadow names as aliases.
- [ ] **P1** V2-M4 Registers & density (static M3): `data-register`, `data-density`, nesting; `attr-switch` behaviour; defaults decided.
- [ ] **P0** V2-M5 Prose, legal kit & print (static M4): `prose.css`, `legal.css` (numbered clauses, "Last updated", definitions), ToC + heading anchors, `print.css`, `tabular-nums`, `<mark>` highlighter. The website's blog and legal pages need these.
- [ ] **P0** Layout hooks (static M8 `layouts.css`): `data-hero`, `data-hero-art`, `data-band`, `data-section-intro`, `data-logo-row`, `data-testimonial`, `data-actions`, `data-divider`, `data-badge`, `data-toolbar`, `data-filters`, `data-app-shell`/`-nav`/`-main`, `data-auth`, `data-error-page`/`-code`. The website's marketing pages need the first six.
- [ ] **P1** V2-M7 Components (static M6–M7): replace the Facade-only Bootstrap set and stand-ins with static's paper styles (alert, card, data, floating, overlay, sequence, tabs, toast, table, groups, navigation). Closes the V2-D1 exception taken on 2026-12-09.
- [ ] **P0** Missing JS components that static has and Facade doesn't: **`responsive-table`**, **`toc`**, **`heading-anchors`**, **`attr-switch`**. Add them to the registry, `components.json` and `facade check`'s known names.
- [ ] **P1** Responsive tables (`[data-table-responsive]`, stacked cards under 40rem) and the large mega-menu layout (columns, internal scroll, two-column long dropdowns) from static's 2026-12-04 changes.
- [ ] **P1** V2-M9 Templates (static M8): landing (expressive), policy (editorial), dashboard (quiet/compact), sign-in/sign-up, 404/500 into the playground.
- [ ] **P1** Parity diff: screenshot each static page at the sync tag vs its V2 page; flag diffs above threshold.

## 2. Gaps found while planning the website migration

- [ ] **P0** **Layout without Tailwind.** `utilities.css` has no display, flex, alignment, position, overflow, aspect-ratio or `sr-only` utilities, no `hover:`/`focus:`/`print:` variants, and responsive tiers only for grid column spans. Decide one of:
  - (a) keep it as is and document "layout lives in components, layout hooks and scoped CSS" with examples (Astro `<style>`, Blade `@push`, Svelte), **or**
  - (b) add a small set of layout primitives (stack, cluster, sidebar, switcher, center, cover), designed in static first.
  Either way, write it down in `USING-FACADE.md`; today a no-Tailwind product has to work this out alone.
- [ ] **P0** **No-Tailwind setup guide for Astro** (and any Vite site): `INTEGRATION.md` only covers Astro under "With Tailwind v4". Add: imports in the layout, `facade.js` in a bundled `<script>`, `theme-init` inline with Astro's CSP hashes, fonts, `data-theme-logo`, `headTags()` from Astro frontmatter, icons at build time.
- [ ] **P0** **Theme legacy keys.** Products already in production store their own key (gracesoft.dev uses `gracesoft-theme`). Either add a configurable list of legacy keys to `theme-init` (one hash per config, published in `theme-init.json`), or document the "migrate in a bundled script" pattern. Today only `facade:theme` is picked up.
- [ ] **P1** **Theme control choice.** Facade ships both the 1.x `theme-toggle` (one cycling button) and the 2.x `theme-switcher` (fieldset). Document when to use which, or pick one for 2.x and alias the other.
- [ ] **P1** **Icons in Astro components.** Document `icon('lucide:…')` from `@gracesoft-dev/facade/icons` as the replacement for reading `lucide-static` directly (inline SVG at build time; no CSP change).
- [ ] **P1** **Font check.** `dist/fonts/` ships latin + latin-ext subsets (normal + italic) per family. Confirm the full weight range is present (the site uses 100–900 Montserrat, 400–900 Playfair, 200–900 Source Code Pro) and that bold italic isn't synthesised.
- [ ] **P1** **Simulator / third-party look-alikes.** Agree a pattern for product demos that imitate other apps (WhatsApp, Telegram): local custom properties allowed, `facade check` `primitive-token` warning suppressed by a comment, plus a text label. Add it to `AI-RULES.md`.
- [ ] **P1** **Shadow DOM widgets.** Document how a Shadow DOM component (Concierge's `<gs-concierge>`) reads Facade tokens: custom properties inherit, with fallbacks for hosts without Facade.
- [ ] **P2** Breakpoint naming: Tailwind products migrating will look for `md` (48rem). Note in the migration guide that Facade has `tablet` 40rem, `desktop` 64rem, `large` 90rem only, and container queries (`cq-*`) for components.

## 3. Release & infrastructure

- [ ] **P0** **Get CI green.** Last commit before the playground work was "WIP fixing GitHub action issues" (`b6a4058`). Confirm the CI, Pages, Release and Update-snapshots workflows all pass on `main`.
- [ ] **P0** **Refresh Linux visual baselines** (run the Update snapshots workflow), noted as still to do after the 2026-12-09 Bootstrap set.
- [ ] **P0** **Confirm `2.0.0-next.0` is actually published** to GitHub Packages (the version commit exists; check the package page). Then publish `next.1` with the two pending changesets so the website pins something current.
- [ ] **P0** **Consumer access.** Give `gracesoft-astro` read access to the package (Package settings → Manage Actions access) and document the Vercel side: `.npmrc` with the scope only, `NPM_TOKEN` (read:packages) as a build env var.
- [ ] **P1** Protect the `v1` branch on GitHub (pushed at `5aae85d`; needs a person).
- [ ] **P1** Deploy the playground (`pages.yml`, `pnpm build:site`) so products can see components without cloning.
- [ ] **P1** Update `size-baseline.json` after the static sync; keep each component chunk ≤ 5 KiB gzip.
- [ ] **P2** Decide whether static's package (`@gracesoft/facade`, private) is ever published. Recommendation: no. Static stays the design source; `@gracesoft-dev/facade` is the only package. Close static's M9 "publish" item and its registry open questions accordingly.

## 4. Decisions waiting on D.L.

- [ ] **P0** Confirm the defaults taken in `PROGRESS-V2.md`: V2-D3 token prefix kept; `error` replaces `danger`; all `gs-*` classes aliased.
- [ ] **P0** Pilot product for 2.0: **gracesoft.dev** (proposed in the migration plan). Record it in V2-M12.
- [ ] **P1** Move V2-D1, D2, D4–D13 from "proposed" to accepted (or change them).
- [ ] **P1** Static D7–D10 sign-off (registers/density, Tailwind stance, build tooling, distribution).
- [ ] **P1** Static open questions: internal-only vs sellable (licence); CDN build for static sites or npm only; `<mark>` highlighter style (stroke everywhere vs stroke in expressive only).
- [ ] **P2** Facade open questions: `facade seo` (decided: not in 2.0, revisit after pilot); `include.js` (decided: not ported); is any product on 1.x in production? (If none, the `v1` branch and aliases can be lighter.)

## 5. Feedback to static (V2-D1: static leads)

Static's 2026-12-09 sync took some of these back. Check each against `074ab47` and tick what's already there.

- [ ] **P1** `--text-button-*` is read but never defined.
- [ ] **P1** `--border`, `--border-strong`, `--border-field`, `--focus-ring` collide with Facade 1.x names under the `gs` prefix (Facade renamed them `--gs-stroke*`, `--gs-focus-outline`). Rename in static too, or record the mapping as permanent.
- [ ] **P1** `[data-table-scroll]` used in markup without CSS (Facade fix in `static-gaps.css`).
- [ ] **P1** Footer newsletter overflow at 1024px (Facade fix in `static-gaps.css`).
- [ ] **P1** Once these are in static, delete the matching rules from Facade's `static-gaps.css` (it should trend to empty).
- [ ] **P2** Badge, empty state, pricing table, stage badge/banner and page shell: design in static so Facade can restyle its 1.x versions (static backlog request from `PROGRESS-V2.md`).

## 6. Docs & AI rules

- [ ] **P1** `BRAND.md` rewrite (paper, purple ink, highlighter, registers, density, elevation, dark mode), then regenerate the brand webpage. Unblocked now that static M1–M4 are done.
- [ ] **P1** `FEATURES.md` and `TOKENS.md` updated for everything ported in section 1.
- [ ] **P1** `AI-RULES.md` / `facade skill`: add layout guidance (from 2's decision), registers, prose/legal usage, look-alike demo pattern.
- [ ] **P1** Run the AI smoke test by hand (`docs/AI-SMOKE-TEST.md`).
- [ ] **P2** Static README points at `@gracesoft-dev/facade` once 2.0 ships.

## 7. Adapters & tooling

- [ ] **P1** Blade components for the 2.x set (modal, tabs, accordion, dropdown, breadcrumb, pagination) and V2 markup for the existing ones.
- [ ] **P1** `register` / `density` on `headTags()` and `<x-gs::head>`.
- [ ] **P1** `facade check`: know the new `data-component` names (section 1) and layout hooks; optional rule that flags Tailwind-only syntax (`md:`, `hover:`, `-[…]`) in no-Tailwind products.
- [ ] **P2** Port static's `tools/audit.js` into the playground (dev-only).
- [ ] **P2** Move Skylight onto the kanban component, calling `setProgress()`.

## 8. Testing (release gate)

- [ ] **P1** Work through `07-v2-test-checklist.md` (142 open rows), starting with sections 5–7 (surfaces, registers, base/prose/legal/print) after the sync.
- [ ] **P1** Forced-colours and print snapshots for key pages.
- [ ] **P1** axe on every page × theme × register.
- [ ] **P1** Manual passes: keyboard only, VoiceOver (macOS + iOS), real phone.

## 9. After 2.0.0

- [ ] **P2** `changeset pre exit`, publish `2.0.0`, tag, CHANGELOG with migration notes.
- [ ] **P2** Announce the `v1` branch policy (security fixes for 6 months, V2-D12).
- [ ] **P2** PaperStack end of life (runbook in static `docs/handover.md`): stop Lemon Squeezy sales, honour licences, publish EOL date, `npm deprecate`, archive.
- [ ] **P2** Plan 3.0: remove `compat-v1.css` and `gs-*` aliases; decide on `gs:themechange` and the `facade:theme` fallback.
- [ ] **P2** Build-in-public post when the website ships on Facade.

---

## Suggested order

1. **Section 3 (P0):** green CI, baselines, confirm `next.0` is published, consumer access.
2. **Section 4 (P0):** confirm the defaults and the pilot.
3. **Section 1 (P0):** re-vendor static, port paper colour, prose/legal/print, layout hooks, missing JS components → release `next.1`/`next.2`.
4. **Section 2 (P0):** layout-without-Tailwind decision, Astro no-Tailwind guide, theme legacy keys.
5. Website migration starts (FM0–FM2 can run alongside steps 3–4; FM4–FM5 need them done).
6. P1 items before `2.0.0`; the website's pilot report feeds back into sections 2 and 5.
