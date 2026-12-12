/**
 * Vite library build for Facade's JavaScript (D9).
 *
 *   npx vite build        (run by `npm run build`)
 *
 * Entries: the library entry (scripts/index.js → dist/js/facade.js) and every component module
 * (scripts/components/<name>.js → dist/js/components/<name>.js), so products can also import one
 * component directly. The registry's lazy import()s point at those same files, so a page still
 * downloads only the components it uses. Shared code goes to dist/js/chunks/.
 */
import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve, basename } from "node:path";

const root = import.meta.dirname;
const components = Object.fromEntries(
    readdirSync(resolve(root, "scripts/components"))
        .filter((f) => f.endsWith(".js"))
        .map((f) => [`components/${basename(f, ".js")}`, resolve(root, "scripts/components", f)]),
);

export default defineConfig({
    publicDir: false,
    build: {
        outDir: "dist/js",
        emptyOutDir: true,
        target: "es2022",
        minify: true,
        sourcemap: true,
        lib: {
            entry: { facade: resolve(root, "scripts/index.js"), ...components },
            formats: ["es"],
        },
        rollupOptions: {
            output: {
                entryFileNames: "[name].js",
                chunkFileNames: "chunks/[name]-[hash].js",
            },
        },
    },
});
