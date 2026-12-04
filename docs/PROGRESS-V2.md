# Facade 2.0 — Implementation progress

Running log of the V2 revamp against [`_internal-docs/06-v2-milestones.md`](../_internal-docs/06-v2-milestones.md) (plan) and [`07-v2-test-checklist.md`](../_internal-docs/07-v2-test-checklist.md) (release gate). The 1.x log stays in [`PROGRESS.md`](PROGRESS.md).

**Design source:** `gracesoft-facade-static` at commit `93b0d8e` (2026-12-05, "Imported specs docs."). Every port below is from that commit; a later static change is ported from its own recorded commit.

| Milestone                                  | Status                         |
| ------------------------------------------ | ------------------------------ |
| V2-M0 Prep & API inventory                 | ✅ Done                        |
| V2-M1 Token architecture                   | ☐                              |
| V2-M2 Paper colour                         | ⏸ Gated: static M1 not started |
| V2-M3 Surfaces, elevation, texture         | ⏸ Gated: static M2 not started |
| V2-M4 Registers & density                  | ⏸ Gated: static M3 not started |
| V2-M5 Base, prose, layers, Tailwind bridge | ☐                              |
| V2-M6 JS runtime                           | ☐                              |
| V2-M7 Components                           | ☐                              |
| V2-M8 Brand, theme & stages                | ☐                              |
| V2-M9 Playground, templates & tests        | ☐                              |
| V2-M10 Adapters & tooling                  | ☐                              |
| V2-M11 Docs & AI rules                     | ☐                              |
| V2-M12 Prerelease, pilot & 2.0.0           | ☐                              |

### What still needs a person

1. **Confirm the defaults taken for open decisions** (see "Decisions taken" below): V2-D3 token prefix kept, `error` replaces `danger`, all `gs-*` classes aliased.
2. **Protect the `v1` branch** on GitHub (Settings → Branches). It was pushed from `1.0.0` (`5aae85d`).

---

## Decisions taken

The plan left a few calls open. To keep moving, the recommended option was taken in each case; each one is cheap to reverse until `2.0.0` ships.

| Question                         | Taken                                                                                                                                                                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| V2-D3 token prefix               | **Prefix kept.** Static names map 1:1 behind `--gs-`: `--color-bg` → `--gs-color-bg`, `--space-s` → `--gs-space-s`, `--step-0` → `--gs-step-0`, `--text-h1-size` → `--gs-text-h1-size`.                                                                                                    |
| Prefix collisions                | Three static shorthands would land on v1 colour tokens with a different meaning, so they are renamed: `--border` → `--gs-stroke`, `--border-strong` → `--gs-stroke-strong`, `--border-field` → `--gs-stroke-field`, `--focus-ring` → `--gs-focus-outline`. To feed back to static (V2-D1). |
| `danger` vs `error`              | **`error`** (static's name). `--gs-danger*` tokens alias the `error` roles; `gs-*--danger` classes stay.                                                                                                                                                                                   |
| Which `gs-*` classes get aliases | **All 159.** Every v1 class keeps rendering through 2.x (`scripts/migration-map.json` records the v2 equivalent where one exists).                                                                                                                                                         |
| Branching                        | Work on `main` behind `changeset pre enter next`; `v1` branch cut from `1.0.0` for maintenance (V2-D12).                                                                                                                                                                                   |

---

## V2-M0 — Prep & API inventory (2026-12-05)

**Built**

- `scripts/inventory.mjs`: lists every public v1 name from source (tokens, component tokens, `gs-*` classes, `data-gs-*` attributes, JS and server exports, events, storage keys, CLI commands, Blade components). Run on `1.0.0` and frozen in `_internal-docs/api-v1.json`: 167 tokens, 26 component tokens, 159 classes, 22 attributes, 47 JS exports, 10 server exports, 1 event, 2 storage keys, 4 CLI commands, 14 Blade components.
- `scripts/migration-map.json`: one row per v1 name. Tokens carry their v2 name (`to`, rewritten by `facade migrate`) or, where static has no equivalent, the value the compat layer defines (`value`). Type and space sizes map to the nearest fluid step.
- `tests/unit/migration.test.ts`: fails if any v1 name has no row, if a token has neither a v2 name nor a value, and pins `danger` → `error`.
- Changesets prerelease mode (`.changeset/pre.json`, tag `next`) and a `major` changeset describing 2.0.
- `v1` branch at `5aae85d` (`1.0.0`, stable).

**Decisions**

- `api-v1.json` lives in `_internal-docs/` and is never regenerated: it is the frozen 1.x surface that the map is tested against. `scripts/inventory.mjs` stays for re-running against the `v1` branch.
