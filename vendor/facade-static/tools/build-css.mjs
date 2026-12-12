/**
 * Bundle and minify Facade's CSS with Lightning CSS (D9) into dist/css/.
 *
 *   node tools/build-css.mjs          (run by `npm run build`, after tools/tokens.mjs)
 *
 * Outputs
 *   dist/css/facade.css              everything (styles/main.css): reset, tokens, base, components, utilities, print
 *   dist/css/core.css                everything except Facade utilities (for Tailwind products, D8)
 *   dist/css/tokens.css              custom properties only
 *   dist/css/components/<name>.css   one component, already inside @layer facade.components
 *   dist/fonts/…                     the self-hosted woff2 files and their OFL licences
 *   dist/tailwind.css                the Tailwind v4 bridge, unbundled (Tailwind resolves its own imports)
 *
 * Every @import is inlined with its cascade layer kept. Font URLs are rewritten to ../fonts/.
 * Targets are the browsers that support light-dark(), so nothing in the colour system is
 * down-levelled.
 */
import { bundleAsync } from "lightningcss";
import { mkdir, readdir, writeFile, copyFile, rm, readFile } from "node:fs/promises";
import { resolve, join, basename, relative } from "node:path";

const root = resolve(import.meta.dirname, "..");
const out = resolve(root, "dist");
const styles = resolve(root, "styles");

/* Encoded as (major << 16) | (minor << 8) | patch, as Lightning CSS expects. */
const v = (major, minor = 0) => (major << 16) | (minor << 8);
export const targets = { chrome: v(123), edge: v(123), firefox: v(120), safari: v(17, 5), ios_saf: v(17, 5) };

const FONT_URL = /url\((["']?)\.\.\/\.\.\/assets\/fonts\//g;

/* Lightning CSS folds the leading `@layer a, b, c;` statement away, and order would then follow
   first appearance: in facade.css, facade.print (inside core.css) would land before
   facade.utilities. Every bundle restates the order first so that can't happen. */
const LAYER_ORDER = "@layer facade.reset,facade.tokens,facade.base,facade.components,facade.utilities,facade.print;";

async function bundle(entry, file) {
    const { code, warnings } = await bundleAsync({
        filename: entry,
        minify: true,
        sourceMap: false,
        targets,
        errorRecovery: false,
    });
    for (const w of warnings) console.warn(`  ⚠ ${relative(root, entry)}: ${w.message}`);
    const css = LAYER_ORDER + code.toString().replace(FONT_URL, "url($1../fonts/");
    const target = join(out, "css", file);
    await mkdir(resolve(target, ".."), { recursive: true });
    await writeFile(target, css);
    return { file: relative(root, target), bytes: Buffer.byteLength(css) };
}

/* A component on its own still belongs in facade.components, with the layer order declared. */
async function bundleComponent(name) {
    const wrapper = join(styles, "components", `.entry-${name}.css`);
    await writeFile(wrapper,
        "@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities, facade.print;\n" +
        `@import url("./${name}.css") layer(facade.components);\n`);
    try {
        return await bundle(wrapper, `components/${name}.css`);
    } finally {
        await rm(wrapper, { force: true });
    }
}

async function copyFonts() {
    const from = resolve(root, "assets", "fonts");
    let count = 0;
    for (const family of await readdir(from, { withFileTypes: true })) {
        if (!family.isDirectory()) continue;
        const dir = join(out, "fonts", family.name);
        await mkdir(dir, { recursive: true });
        for (const f of await readdir(join(from, family.name))) {
            if (f.endsWith(".woff2") || f === "OFL.txt") {
                await copyFile(join(from, family.name, f), join(dir, f));
                count++;
            }
        }
    }
    return count;
}

export async function buildCss() {
    await rm(join(out, "css"), { recursive: true, force: true });
    await rm(join(out, "fonts"), { recursive: true, force: true });

    const results = [
        await bundle(join(styles, "main.css"), "facade.css"),
        await bundle(join(styles, "core.css"), "core.css"),
        await bundle(join(styles, "tokens.css"), "tokens.css"),
    ];
    const components = (await readdir(join(styles, "components")))
        .filter((f) => f.endsWith(".css") && !f.startsWith("."))
        .map((f) => basename(f, ".css"));
    for (const name of components) results.push(await bundleComponent(name));

    await mkdir(out, { recursive: true });
    await writeFile(join(out, "tailwind.css"), await readFile(join(styles, "tailwind.css")));
    const fonts = await copyFonts();

    for (const r of results) console.log(`  ${r.file.padEnd(42)} ${(r.bytes / 1024).toFixed(1).padStart(6)} kB`);
    console.log(`CSS: ${results.length} files, ${fonts} font files → dist/`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
    await buildCss();
}
