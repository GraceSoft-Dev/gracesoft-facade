// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error untyped build script
import { checkSource } from '../../scripts/check.mjs';
// @ts-expect-error untyped build script
import { portPage, staticPages, v2Url } from '../../scripts/port-playground.mjs';

type Ported = { html: string; files: { path: string; text: string }[] };
const port = (html: string, page = 'components/demo.html'): Ported => portPage(html, page);

const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
    <title>Demo — GraceSoft Facade Static</title>
    <!-- seo:start -->
    <script type="application/ld+json">{}</script>
    <!-- seo:end -->
    <link rel="icon" href="../favicon.svg">
    <script src="../scripts/theme-init.js"></script>
    <link rel="stylesheet" href="../styles/main.css" />
    <script type="module" src="../scripts/main.js"></script>
</head>
<body>
    <style>.x { color: red }</style>
    <p style="color: red"><a href="tabs.html#a">Tabs</a> <a href="../index.html">Home</a></p>
    <img src="../assets/logo.svg" alt="">
    <img src="../assets/og.png" alt="">
    <video src="../assets/media/missing.mp4"></video>
    <a href="../assets/media/missing.mp4">Download</a>
    <table><caption>Prices</caption><tr><td>1</td></tr></table>
    <form oninput="out.value = 1"><output id="out"></output></form>
    <object data="../assets/sample.pdf"><p>Fallback</p></object>
    <script type="module">
        import { toast } from "../scripts/components/toast.js";
        toast({ message: "hi" });
    </script>
</body>
</html>`;

describe('port-playground (V2-M9)', () => {
  const { html, files } = port(PAGE);

  it('lists every static page and maps it to /playground/v2/', () => {
    const pages: string[] = staticPages();
    expect(pages[0]).toBe('index.html');
    expect(pages).toContain('components/tabs.html');
    expect(v2Url('index.html')).toBe('/playground/v2/');
    expect(v2Url('layout/index.html')).toBe('/playground/v2/layout/');
  });

  it("swaps static's head for Facade's", () => {
    expect(html).not.toMatch(/seo:start|theme-init\.js|main\.css|main\.js|rel="icon"/);
    expect(html).toContain('<script nonce="__NONCE__">__THEME_INIT__</script>');
    expect(html).toContain('href="/dist/facade.css"');
    expect(html).toContain('src="/playground/v2.js"');
    expect(html).toContain('<html lang="en" data-gs-icons="/dist/icons/" data-gs-no-auto-init>');
    expect(html).toContain('<title>Demo — Facade 2.x playground</title>');
  });

  it('leaves nothing the playground CSP would block', () => {
    expect(html).not.toMatch(/<style|style="|oninput=|<object|<script type="module">/);
    expect(html).toContain('<p>Fallback</p>');
  });

  it('moves inline modules to files importing Facade chunks', () => {
    expect(html).toContain('src="/playground/v2/components/demo.demo-1.js"');
    const demo = files.find((f) => f.path === 'components/demo.demo-1.js');
    expect(demo?.text).toContain("import { showToast as toast } from '/dist/components/toast.js'");
  });

  it('moves inline handlers to a listener file', () => {
    expect(html).toContain('data-v2-on="1"');
    const handlers = files.find((f) => f.path === 'components/demo.handlers.js');
    expect(handlers?.text).toContain("addEventListener('input'");
    expect(handlers?.text).toContain('out.value = 1;');
  });

  it('rebases URLs and never loads a file the snapshot lacks', () => {
    expect(html).toContain('href="/playground/v2/components/tabs.html#a"');
    expect(html).toContain('href="/playground/v2/"');
    expect(html).toContain('src="/vendor/facade-static/assets/logo.svg"');
    expect(html).toContain('src="/playground/assets/brand/og.png"');
    expect(html).toContain('<video data-v2-missing-src="../assets/media/missing.mp4">');
    expect(html).toContain('href="/vendor/facade-static/assets/media/missing.mp4"');
  });

  it('wraps bare tables in a labelled scroll region', () => {
    expect(html).toMatch(
      /<div role="region" aria-labelledby="components-demo-table-1" tabindex="0" data-table-scroll><table><caption id="components-demo-table-1">/,
    );
    const wrapped = port(
      '<div role="region" aria-labelledby="c" tabindex="0" data-table-scroll>\n<table><caption id="c">x</caption></table></div>',
    ).html;
    expect(wrapped.match(/data-table-scroll/g)).toHaveLength(1);
  });

  it('every ported static page passes facade check, warnings included', () => {
    const vendor = resolve(import.meta.dirname, '../../vendor/facade-static');
    for (const page of staticPages() as string[]) {
      const { html } = port(readFileSync(resolve(vendor, page), 'utf8'), page);
      expect(checkSource(html, page)).toEqual([]);
    }
  });
});
