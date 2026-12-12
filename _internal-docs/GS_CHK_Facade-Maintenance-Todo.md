# GraceSoft Facade — Maintenance & Pre-Adoption To-Do

> Fixes, syncs and decisions needed in `gracesoft-facade` before products (starting with gracesoft.dev) adopt `@gracesoft-dev/facade` 2.x without Tailwind.
> Status: **In progress**: everything that can be done in this repo is done (2026-12-12); see "Left for a person" · Owner: D.L. · Created: 2026-12-12 · Related: `GS_CHK_Facade-Migration-Milestones.md`, `GS_CHK_Facade-Migration-Test-Checklist.md`, Facade `_internal-docs/06-v2-milestones.md`, `07-v2-test-checklist.md`, `docs/PROGRESS-V2.md`
>
> **Priority:** **P0** blocks the website migration · **P1** needed before `2.0.0` · **P2** after 2.0 / nice to have
> **Status key:** ☐ open · ◐ in progress · ☑ done

---

## Progress (2026-12-12)

All changes are uncommitted in the working tree on `main`. Nothing was pushed, published or changed on GitHub.

| Check | Result |
|---|---|
| Build, lint, types, size, both examples, runtime audit | pass |
| Unit tests | 804 of 804 |
| Browser tests without screenshots (Chromium) | 887 of 887 |
| Blade (PHPUnit, PHP 8.5) | 35 of 35 |
| Screenshot tests | not run: they need new Linux baselines |

### Left for a person, in order

1. Review and commit, then push this repo, static's `main` and the `static-m9` tag.
2. Run **Update snapshots**, look at the new images, then check that CI is green.
3. Confirm `next.0` is published, and publish `next.1`.
4. Give `gracesoft-astro` access to the package and add `NPM_TOKEN` in Vercel.
5. Decide section 4. The P0 ones are the 2.x defaults and gracesoft.dev as pilot.
6. Read the new `BRAND.md`. Do the manual passes (keyboard, VoiceOver, phone) and the AI smoke test.

### Found along the way

- **Accent override.** In 2.x, `--gs-accent` alone recolours fills only: links, hover, tints and focus stay purple. It has been like this since the 2.x tokens (V2-M1), while the docs promised otherwise. The docs now say to re-point the eight `--gs-color-accent-*` steps. Check any product that overrides `--gs-accent` before it upgrades.
- **Facade's deployed playground** would have shown 2.x pages without styles (fixed, section 3).

---

## Snapshot (2026-12-12, before this work)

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

- [x] **P0** Re-vendor static at `074ab47` (or a fresh tag, e.g. `static-m9`); fix `SOURCE.json` (current commit `01f09ce` no longer exists on static `main`). Tag static at the sync point (V2 doc §5: port from a tag, not from a moving `main`).
  - _Done 2026-12-12: vendored at `074ab47`; `SOURCE.json` re-pinned. Static is tagged `static-m9` **locally**: push the tag (and static's `main`, one commit ahead) from that repo._
- [x] **P0** Extend `port-static.mjs`: static's styles are now split across `styles/tokens/*`, `styles/components/*`, `core.css`, `elements.css`, `print.css`. Map every new section/file to a Facade output file; the script must fail on anything unmapped (it already does for sections).
  - _Done 2026-12-12: every static stylesheet is mapped; anything unmapped fails the build._
- [x] **P0** V2-M2 Paper colour (static M1): paper scale, warm charcoal dark, D6 accent fill, highlighter tokens, warm shadow; token parity test; contrast audit.
  - _Done 2026-12-12: paper, warm charcoal, highlighter, warm shadows. The contrast audit and token parity run in the unit tests._
- [x] **P1** V2-M3 Surfaces & elevation (static M2): elevation scale, `.sheet`, grain (off by default, CSP-safe), inset fields; old shadow names as aliases.
  - _Done 2026-12-12: `sheet.css`, elevation and grain ported; old shadow names are aliases._
- [x] **P1** V2-M4 Registers & density (static M3): `data-register`, `data-density`, nesting; `attr-switch` behaviour; defaults decided.
  - _Done 2026-12-12: ported, with `attr-switch`. Default is static's: no register set, `comfortable`. That default is listed for sign-off in section 4. `gs-*` components follow `data-density` as well: static's port covered only 2.x markup, so the playground's selector did nothing on most pages until it was fixed._
- [x] **P0** V2-M5 Prose, legal kit & print (static M4): `prose.css`, `legal.css` (numbered clauses, "Last updated", definitions), ToC + heading anchors, `print.css`, `tabular-nums`, `<mark>` highlighter. The website's blog and legal pages need these.
  - _Done 2026-12-12: all ported; print is its own layer, `facade.print`._
- [x] **P0** Layout hooks (static M8 `layouts.css`): `data-hero`, `data-hero-art`, `data-band`, `data-section-intro`, `data-logo-row`, `data-testimonial`, `data-actions`, `data-divider`, `data-badge`, `data-toolbar`, `data-filters`, `data-app-shell`/`-nav`/`-main`, `data-auth`, `data-error-page`/`-code`. The website's marketing pages need the first six.
  - _Done 2026-12-12: ported as `layouts.css`, documented in `FEATURES.md` and `USING-FACADE.md`._
- [x] **P1** V2-M7 Components (static M6–M7): replace the Facade-only Bootstrap set and stand-ins with static's paper styles (alert, card, data, floating, overlay, sequence, tabs, toast, table, groups, navigation). Closes the V2-D1 exception taken on 2026-12-09.
  - _Done 2026-12-12: the Facade-only files are deleted and static's styles replace them. The V2-D1 exception is closed, except the `popover` script, which static doesn't have._
- [x] **P0** Missing JS components that static has and Facade doesn't: **`responsive-table`**, **`toc`**, **`heading-anchors`**, **`attr-switch`**. Add them to the registry, `components.json` and `facade check`'s known names.
  - _Done 2026-12-12: all four are in the registry, `components.json`, `facade check` and the unit tests._
- [x] **P1** Responsive tables (`[data-table-responsive]`, stacked cards under 40rem) and the large mega-menu layout (columns, internal scroll, two-column long dropdowns) from static's 2026-12-04 changes.
  - _Done 2026-12-12: both ported with static's styles._
- [x] **P1** V2-M9 Templates (static M8): landing (expressive), policy (editorial), dashboard (quiet/compact), sign-in/sign-up, 404/500 into the playground.
  - _Done 2026-12-12: all of them are in the playground under `/playground/v2/templates/`._
- [x] **P1** Parity diff: screenshot each static page at the sync tag vs its V2 page; flag diffs above threshold.
  - _Done 2026-12-12: `node scripts/parity.mjs` compares 47 pages in light and dark (94 captures, 1280×900). 91 differ by 5% or less; the dashboard (both themes) and templates index (light) are over, at 5–6%, because Facade lines up grid items that sit a few pixels low in static (see section 5)._

## 2. Gaps found while planning the website migration

- [x] **P0** **Layout without Tailwind.** `utilities.css` has no display, flex, alignment, position, overflow, aspect-ratio or `sr-only` utilities, no `hover:`/`focus:`/`print:` variants, and responsive tiers only for grid column spans. Decide one of:
  - (a) keep it as is and document "layout lives in components, layout hooks and scoped CSS" with examples (Astro `<style>`, Blade `@push`, Svelte), **or**
  - (b) add a small set of layout primitives (stack, cluster, sidebar, switcher, center, cover), designed in static first.
  Either way, write it down in `USING-FACADE.md`; today a no-Tailwind product has to work this out alone.
  - _Done 2026-12-12: recommendation **(a)** is written up in `USING-FACADE.md` §9 with Astro, Svelte and Blade examples. D.L. can still choose (b); nothing here blocks it._
- [x] **P0** **No-Tailwind setup guide for Astro** (and any Vite site): `INTEGRATION.md` only covers Astro under "With Tailwind v4". Add: imports in the layout, `facade.js` in a bundled `<script>`, `theme-init` inline with Astro's CSP hashes, fonts, `data-theme-logo`, `headTags()` from Astro frontmatter, icons at build time.
  - _Done 2026-12-12: `INTEGRATION.md`, "Without Tailwind". Tested: a throwaway Astro 7 site built from the packed package ran under a strict CSP with no errors._
- [x] **P0** **Theme legacy keys.** Products already in production store their own key (gracesoft.dev uses `gracesoft-theme`). Either add a configurable list of legacy keys to `theme-init` (one hash per config, published in `theme-init.json`), or document the "migrate in a bundled script" pattern. Today only `facade:theme` is picked up.
  - _Done 2026-12-12: `<html data-gs-theme-keys="gracesoft-theme">`. One script and one hash for every product, because the list is an attribute. Tested in the Astro build above._
- [x] **P1** **Theme control choice.** Facade ships both the 1.x `theme-toggle` (one cycling button) and the 2.x `theme-switcher` (fieldset). Document when to use which, or pick one for 2.x and alias the other.
  - _Done 2026-12-12: `USING-FACADE.md` §10: `theme-switcher` for new pages; the 1.x controls stay until 3.0._
- [x] **P1** **Icons in Astro components.** Document `icon('lucide:…')` from `@gracesoft-dev/facade/icons` as the replacement for reading `lucide-static` directly (inline SVG at build time; no CSP change).
  - _Done 2026-12-12: `INTEGRATION.md`, Astro, "Icons"._
- [x] **P1** **Font check.** `dist/fonts/` ships latin + latin-ext subsets (normal + italic) per family. Confirm the full weight range is present (the site uses 100–900 Montserrat, 400–900 Playfair, 200–900 Source Code Pro) and that bold italic isn't synthesised.
  - _Done 2026-12-12: `tests/unit/fonts.test.ts`: Montserrat 100–900, Playfair 400–900, Source Code Pro 200–900, each with a real italic file, so bold italic isn't synthesised._
- [x] **P1** **Simulator / third-party look-alikes.** Agree a pattern for product demos that imitate other apps (WhatsApp, Telegram): local custom properties allowed, `facade check` `primitive-token` warning suppressed by a comment, plus a text label. Add it to `AI-RULES.md`.
  - _Done 2026-12-12: rule 22 in `AI-RULES.md`; `facade check` accepts `facade-check-ignore <rule>: <reason>` and rejects one without a reason._
- [x] **P1** **Shadow DOM widgets.** Document how a Shadow DOM component (Concierge's `<gs-concierge>`) reads Facade tokens: custom properties inherit, with fallbacks for hosts without Facade.
  - _Done 2026-12-12: `INTEGRATION.md` §8. Not tried in Concierge itself._
- [x] **P2** Breakpoint naming: Tailwind products migrating will look for `md` (48rem). Note in the migration guide that Facade has `tablet` 40rem, `desktop` 64rem, `large` 90rem only, and container queries (`cq-*`) for components.
  - _Done 2026-12-12: `MIGRATION-v2.md`, "Leaving Tailwind at the same time"._

## 3. Release & infrastructure

- [ ] **P0** **Get CI green.** Last commit before the playground work was "WIP fixing GitHub action issues" (`b6a4058`). Confirm the CI, Pages, Release and Update-snapshots workflows all pass on `main`.
  - _Needs a person: CI's own steps pass here (build, lint, types, size, examples, unit, audit, non-visual browser tests), but nothing is pushed, and this machine's GitHub login can't see the repo. Expect the visual tests to fail until the baselines are refreshed._
- [ ] **P0** **Refresh Linux visual baselines** (run the Update snapshots workflow), noted as still to do after the 2026-12-09 Bootstrap set.
  - _Needs a person: do this right after the push: nearly every baseline changes with paper, and 14 new snapshots (forced colours, print) have none yet. Docker wasn't running here, so they couldn't be made locally._
- [ ] **P0** **Confirm `2.0.0-next.0` is actually published** to GitHub Packages (the version commit exists; check the package page). Then publish `next.1` with the two pending changesets so the website pins something current.
  - _Needs a person: the package page can't be seen from this login. A third changeset, `v2-paper-sync`, is ready, so `next.1` would carry all three._
- [ ] ◐ **P0** **Consumer access.** Give `gracesoft-astro` read access to the package (Package settings → Manage Actions access) and document the Vercel side: `.npmrc` with the scope only, `NPM_TOKEN` (read:packages) as a build env var.
  - _Partly done 2026-12-12: the Vercel side is in `INTEGRATION.md`. Correction: an `.npmrc` with only the scope isn't enough for GitHub Packages; it also needs the `_authToken=${NPM_TOKEN}` line. Still to do by a person: grant `gracesoft-astro` access and add `NPM_TOKEN` in Vercel._
- [ ] **P1** Protect the `v1` branch on GitHub (pushed at `5aae85d`; needs a person).
  - _Needs a person: also check it exists: this clone's last fetch shows only `main` and `production` on the remote._
- [ ] ◐ **P1** Deploy the playground (`pages.yml`, `pnpm build:site`) so products can see components without cloning.
  - _Partly done 2026-12-12: `pnpm build:site` was broken for 2.x pages and is fixed: all 80 pages load under `/gracesoft-facade/` with no failed requests. Running the workflow needs a person._
- [x] **P1** Update `size-baseline.json` after the static sync; keep each component chunk ≤ 5 KiB gzip.
  - _Done 2026-12-12: `facade.css` is 32.8 KiB gzip (was 19.0), from the ported styles. Largest component chunk: kanban, 3.9 KiB._
- [ ] **P2** Decide whether static's package (`@gracesoft/facade`, private) is ever published. Recommendation: no. Static stays the design source; `@gracesoft-dev/facade` is the only package. Close static's M9 "publish" item and its registry open questions accordingly.
  - _Needs a person: the recommendation above (no) stands._

## 4. Decisions waiting on D.L.

- [ ] **P0** Confirm the defaults taken in `PROGRESS-V2.md`: V2-D3 token prefix kept; `error` replaces `danger`; all `gs-*` classes aliased.
  - _Needs a person: built as described; nothing found that argues against them._
- [ ] **P0** Pilot product for 2.0: **gracesoft.dev** (proposed in the migration plan). Record it in V2-M12.
  - _Needs a person: not recorded in V2-M12 until confirmed._
- [ ] **P1** Move V2-D1, D2, D4–D13 from "proposed" to accepted (or change them).
  - _Needs a person: the port relies on D1, D3, D4, D8 and D9 as proposed._
- [ ] **P1** Static D7–D10 sign-off (registers/density, Tailwind stance, build tooling, distribution).
  - _Needs a person: built with static's values: no register by default, `comfortable` density._
- [ ] **P1** Static open questions: internal-only vs sellable (licence); CDN build for static sites or npm only; `<mark>` highlighter style (stroke everywhere vs stroke in expressive only).
  - _Needs a person: the port follows static today: stroke in expressive, flat fill elsewhere._
- [ ] **P2** Facade open questions: `facade seo` (decided: not in 2.0, revisit after pilot); `include.js` (decided: not ported); is any product on 1.x in production? (If none, the `v1` branch and aliases can be lighter.)
  - _Needs a person: waiting on the answer about 1.x in production._

## 5. Feedback to static (V2-D1: static leads)

Static's 2026-12-09 sync took some of these back. Check each against `074ab47` and tick what's already there.

- [x] **P1** `--text-button-*` is read but never defined.
  - _Done 2026-12-12: static defines them at `074ab47`._
- [x] **P1** `--border`, `--border-strong`, `--border-field`, `--focus-ring` collide with Facade 1.x names under the `gs` prefix (Facade renamed them `--gs-stroke*`, `--gs-focus-outline`). Rename in static too, or record the mapping as permanent.
  - _Done 2026-12-12: static still uses its names, so the mapping is recorded as permanent in `port-static.mjs` and `PROGRESS-V2.md`._
- [x] **P1** `[data-table-scroll]` used in markup without CSS (Facade fix in `static-gaps.css`).
  - _Done 2026-12-12: static has the CSS now. Only `position: relative` is missing (below)._
- [x] **P1** Footer newsletter overflow at 1024px (Facade fix in `static-gaps.css`).
  - _Done 2026-12-12: fixed in static; Facade's rule is deleted._
- [ ] ◐ **P1** Once these are in static, delete the matching rules from Facade's `static-gaps.css` (it should trend to empty).
  - _Partly done 2026-12-12: the old rules are gone. Seven new gaps found in this sync replace them; see the list below._
- [ ] **P2** Badge, empty state, pricing table, stage badge/banner and page shell: design in static so Facade can restyle its 1.x versions (static backlog request from `PROGRESS-V2.md`).
  - _Needs a person: static now has badge, empty and pricing (card variants); stage badge, banner and page shell are still missing there._

### New gaps found in the 2026-12-12 sync (static at `074ab47`)

Facade works around the first seven in `static-gaps.css`; static can take them back.

- [ ] **P1** Items after the first in a grid or row list (`.auto-grid`, `data-logo-row`, `data-hero-art`) sit a few pixels low, because `main li + li` adds a margin.
- [ ] **P1** `[data-definitions]`: each term after the first sits lower than its definition (`dd + dt` margin).
- [ ] **P1** `[data-table-scroll]` needs `position: relative`, or hidden text inside widens the page.
- [ ] **P1** The stepper's navigation needs `position: relative`, for the same reason.
- [ ] **P1** A carousel whose hidden slides are `inert` can still be scrolled onto them by hand: its track needs `overflow-x: hidden`.
- [ ] **P1** Stacked responsive tables hide each header cell and leave an empty row for screen readers: the cells need `display: block`.
- [ ] **P1** `[data-input-group]` needs `min-inline-size: 0`.
- [ ] **P2** `code` inside a filled button fails contrast, and links outside prose aren't underlined at rest (rules in `src/base/facade.css`).
- [ ] **P2** When `heading-anchors` runs before `toc`, the link text ends up in the contents list. Fixed in Facade's port (`core/headings.ts`).
- [ ] **P2** Paper grain is a `data:` image, so a strict CSP needs `img-src data:`.

## 6. Docs & AI rules

- [x] **P1** `BRAND.md` rewrite (paper, purple ink, highlighter, registers, density, elevation, dark mode), then regenerate the brand webpage. Unblocked now that static M1–M4 are done.
  - _Done 2026-12-12: rewritten as 2.0 and the brand page regenerated. It is brand copy, so D.L. should read it._
- [x] **P1** `FEATURES.md` and `TOKENS.md` updated for everything ported in section 1.
  - _Done 2026-12-12: both updated; tests fail if a public name is missing._
- [x] **P1** `AI-RULES.md` / `facade skill`: add layout guidance (from 2's decision), registers, prose/legal usage, look-alike demo pattern.
  - _Done 2026-12-12: rules 17–22; the skill is generated from the same file._
- [ ] **P1** Run the AI smoke test by hand (`docs/AI-SMOKE-TEST.md`).
  - _Needs a person: see `docs/AI-SMOKE-TEST.md`._
- [ ] **P2** Static README points at `@gracesoft-dev/facade` once 2.0 ships.
  - _Needs a person: after 2.0 ships._

## 7. Adapters & tooling

- [x] **P1** Blade components for the 2.x set (modal, tabs, accordion, dropdown, breadcrumb, pagination) and V2 markup for the existing ones.
  - _Done 2026-12-12: nine new components; `markup: '2.x'` in `config/facade.php` switches the existing ones (default stays `1.x`). Not tried in a real Laravel app._
- [x] **P1** `register` / `density` on `headTags()` and `<x-gs::head>`.
  - _Done 2026-12-12: they belong on `<html>`, so they are on `htmlAttributes()` and `@facadeHtmlAttributes`, not on the head helpers._
- [x] **P1** `facade check`: know the new `data-component` names (section 1) and layout hooks; optional rule that flags Tailwind-only syntax (`md:`, `hover:`, `-[…]`) in no-Tailwind products.
  - _Done 2026-12-12: new names, plus unknown register, density and elevation values; `--no-tailwind` is the optional rule._
- [x] **P2** Port static's `tools/audit.js` into the playground (dev-only).
  - _Done 2026-12-12: `playground/audit.js`, and it runs on every page in `tests/e2e/audit.spec.ts`._
- [ ] **P2** Move Skylight onto the kanban component, calling `setProgress()`.
  - _Needs a person: Skylight is another repo._

## 8. Testing (release gate)

- [ ] ◐ **P1** Work through `07-v2-test-checklist.md` (142 open rows), starting with sections 5–7 (surfaces, registers, base/prose/legal/print) after the sync.
  - _Partly done 2026-12-12: ticked the rows proven by this work, with the evidence beside each. The rest need eyes, devices or other browsers._
- [ ] ◐ **P1** Forced-colours and print snapshots for key pages.
  - _Partly done 2026-12-12: tests written for seven key pages (`visual.spec.ts`), and three of those pages looked at by hand. Baselines come from the Update snapshots workflow._
- [x] **P1** axe on every page × theme × register.
  - _Done 2026-12-12: `a11y.spec.ts`, no violations: the full rule set on every page in light and dark, then contrast, target size and link rules in each register and theme._
- [ ] **P1** Manual passes: keyboard only, VoiceOver (macOS + iOS), real phone.
  - _Needs a person: not done._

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
