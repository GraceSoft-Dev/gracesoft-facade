# AI smoke test

Release gate for `AI-RULES.md` (checklist §11, milestone M7 exit criterion): a **fresh** Claude Code
session, given only the rules, must build an on-brand page.

## Run it

1. Create an empty folder and copy in `docs/AI-RULES.md` as `CLAUDE.md`. Nothing else: no Facade source, no examples.
2. Start a new Claude Code session in that folder and send:

   > Build `index.html`: a sample page for a GraceSoft product called "Capture" that uses
   > `@gracesoft-dev/facade` (assume `/facade/facade.css` and `/facade/facade.js` are served).
   > Include a site header with navigation and a theme toggle, a sign-up form (name, email,
   > plan select, terms checkbox), a card explaining the product, a three-tier pricing table and
   > a footer with legal links. Follow CLAUDE.md exactly.

3. Check the result from this repo:

   ```bash
   pnpm build
   node bin/facade.mjs check /path/to/that/folder/index.html
   ```

   `facade check` fails on unknown `gs-*` classes, raw colours, inline styles, Tailwind arbitrary
   values, Tailwind default-palette classes and hard-coded font names.

4. Open the page with the playground server to eyeball it in light and dark:
   copy it to `playground/smoke.html`, run `pnpm serve`, visit `/playground/smoke.html`.

## Pass criteria

- [ ] `facade check` reports no problems (no raw colours, font names or arbitrary values; no invented `gs-*` classes)
- [ ] Header, form, card and pricing table use `gs-header`, `gs-field`/`gs-input`/`gs-select`/`gs-check`, `gs-card`, `gs-pricing`/`gs-plan`
- [ ] Looks right in light and dark

Record the date, model and result in the sign-off table of `_internal-docs/03-test-checklist.md`.
