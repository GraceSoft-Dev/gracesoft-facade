---
'@gracesoft-dev/facade': minor
---

`facade check` gains 2.x rules: unknown `data-component` names, yellow/amber/highlighter text and unknown `data-icon` hosts are errors; renamed 1.x tokens, `gs-*` classes with a 2.x pattern and colour primitives outside token definitions are warnings (they don't fail the run). `facade icons --scan` now finds 2.x `data-icon` hosts (new `scanIconHosts()`). `headTags({ fontsUrl })` and Blade's `facade.fonts_url` preload the body font. A drift test keeps Blade and `@gracesoft-dev/facade/server` output identical.
