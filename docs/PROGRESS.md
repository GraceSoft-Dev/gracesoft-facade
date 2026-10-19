# Facade — Implementation progress

Running log of implementation against [`_internal-docs/02-milestones.md`](../_internal-docs/02-milestones.md).
Checklist boxes are ticked in that file as each milestone lands; this file records what was built, decisions taken along the way, and anything that needs a human.

| Milestone                  | Status  |
| -------------------------- | ------- |
| M0 Foundation              | ✅ Done |
| M1 Tokens & fonts          | ⏳      |
| M2 Tailwind layer          | ⏳      |
| M3 Theming                 | ⏳      |
| M4 Brand assets & stage    | ⏳      |
| M5 Core components         | ⏳      |
| M6 Playground              | ⏳      |
| M7 Brand guideline & rules | ⏳      |
| M8 Pilot adoption          | ⏳      |
| M9 v1.0 release            | ⏳      |
| M10 Adapters               | ⏳      |

---

## M0 — Foundation (2026-10-19)

**Built**

- Standalone repo (`gsDavina/gracesoft-facade`), pnpm 9, Vite 8 library mode, TypeScript 6 (strict).
- `pnpm build` → `scripts/clean.mjs` → `vite build` (JS) → `scripts/build-css.mjs` (CSS layers) → `scripts/build-meta.mjs` (theme-init hash + export check).
- Stylelint (`stylelint-config-standard` + `color-no-hex`, `color-named: never`, colour functions disallowed outside `tokens.css`, `gs-` class prefix enforced), ESLint 10 flat config + typescript-eslint, Prettier.
- Vitest (jsdom) for unit tests, Playwright + `@axe-core/playwright` for E2E.
- Changesets configured (`.changeset/config.json`, restricted access).
- GitHub Actions: `ci.yml` (lint → typecheck → build → unit → audit → Playwright), `update-snapshots.yml` (manual, commits Linux visual baselines), `release.yml` (manual changesets publish to GitHub Packages).
- `package.json` named `@gracesoft/facade`, `publishConfig.registry` = GitHub Packages, full `exports` map.
- `scripts/serve.mjs`: zero-dependency static server that serves the playground under a strict CSP (`default-src 'self'`) with a per-request nonce.

**Decisions**

- Standalone repo rather than a monorepo with Footing (the repo already existed standalone).
- TypeScript pinned to 6.0 because typescript-eslint does not yet support TS 7.
- CSS is assembled by a small Node script rather than Vite: Vite's library mode is JS-first and the CSS layers are plain files that only need `@import` inlining.
- Visual baselines are stored per platform (`tests/e2e/__screenshots__/{platform}`); CI generates missing Linux baselines and the `Update snapshots` workflow commits them.
- Release workflow is manual-only so a push to `main` can never publish by accident.
