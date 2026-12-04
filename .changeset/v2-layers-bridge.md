---
'@gracesoft-dev/facade': major
---

Cascade layers, reset and element styles, and a rewritten Tailwind bridge. Every rule ships in `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities` (replacing `@layer components`); classless element styles and the site header, menu, theme switcher, footer and breadcrumb are ported from the static design. The Tailwind bridge no longer loads Preflight, maps 2.x tokens (`p-s`, `text-h1`, `rounded-s`, `bg-error-subtle`) while keeping 1.x names, and places Facade below Tailwind utilities. CSS is built with Lightning CSS for Chrome/Edge 123+, Firefox 120+ and Safari 17.5+.
