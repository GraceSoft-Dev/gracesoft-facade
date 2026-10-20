---
'@gracesoft-dev/facade': minor
---

Lucide and Phosphor icons ship with Facade.

- `lucide-static` and `@phosphor-icons/core` are now dependencies, so every install includes them (SVG assets only, no runtime JS).
- Sprites for `lucide`, `ph`, `ph-thin`, `ph-light`, `ph-bold`, `ph-fill`, `ph-duotone` in `dist/icons/` (export `@gracesoft-dev/facade/icons/*`).
- Markup `<i data-gs-icon="lucide:house">` (rendered by facade.js, including content added later), `createIcon` / `iconHTML` / `renderIcons`, Node `icon()` from `@gracesoft-dev/facade/icons`, Blade `<x-gs::icon>`.
- `facade icons` CLI: copy sprites, build trimmed sprites from your templates (`--scan`), `--search`, `--list`.
- `facade check` flags unknown icon names. The playground has a searchable, copy-on-click icon browser.
