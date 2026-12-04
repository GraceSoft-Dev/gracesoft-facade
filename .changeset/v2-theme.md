---
'@gracesoft-dev/facade': minor
---

Theme: a choice saved by the static site under `facade:theme` is picked up once and moved to `gs-theme`; `facade:theme-change` fires alongside `gs:themechange`. `headTags()` and `<x-gs::head>` emit a theme-color meta per colour scheme (new `themeColorDark` / `facade.theme_color_dark`), and the browser UI colour follows an explicit light/dark choice.
