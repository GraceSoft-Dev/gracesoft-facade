/**
 * Smoke tests for CI (`npm test`). Static HTML only: no browser, no scripts run.
 *
 *   node tools/smoke.mjs
 *
 * For every page in sitemap.xml plus 404.html:
 *   - the accessibility + SEO checks from tools/audit.js (names, labels, alt, ARIA references,
 *     one h1, no skipped heading levels, landmarks, title / description / canonical / JSON-LD)
 *   - every local href / src points at a file that exists
 *   - no inline style="" attributes (the CSP goal: style-src without 'unsafe-inline')
 * Then checks that dist/ has the files package.json exports, if dist/ has been built.
 *
 * The in-browser audit (tools/audit.js) runs the same checks after scripts render menus etc.
 */
import { parseHTML } from "linkedom";
import { readFile, access } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { auditDocument } from "./audit.js";

const root = resolve(import.meta.dirname, "..");
const exists = (p) => access(p).then(() => true, () => false);

const xml = await readFile(resolve(root, "sitemap.xml"), "utf8");
const pages = [...new Set([
    ...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => {
        const path = new URL(loc).pathname.replace(/^\//, "");
        return path === "" || path.endsWith("/") ? `${path}index.html` : path;
    }),
    "404.html",
])];

/* Demo references to files the repo deliberately doesn't ship: the broken-image demo, and sample
   media / PDF that a real deployment would add (listed under "needs a person" in the progress log).
   Anything not listed here that doesn't resolve fails the test. */
const KNOWN_PLACEHOLDERS = new Set([
    "assets/does-not-exist.png",
    "assets/media/sample.webm", "assets/media/sample.mp4", "assets/media/ambient.mp4",
    "assets/media/episode-1.ogg", "assets/media/episode-1.mp3", "assets/media/loop.mp3",
    "assets/sample.pdf",
]);

const failures = [];
for (const page of pages) {
    const file = resolve(root, page);
    const html = await readFile(file, "utf8");
    const { document } = parseHTML(html);
    const issues = [...new Set(auditDocument(document))];

    for (const el of document.querySelectorAll("[href], [src], object[data]")) {
        const url = el.getAttribute("href") ?? el.getAttribute("src") ?? el.getAttribute("data");
        if (!url || /^(?:[a-z][a-z\d+\-.]*:|\/\/|#|\?)/i.test(url)) continue;
        if (el.closest("template, pre, code")) continue;
        const path = url.split(/[?#]/)[0];
        if (!path) continue;
        const target = path.startsWith("/") ? resolve(root, `.${path}`) : resolve(dirname(file), path);
        if (KNOWN_PLACEHOLDERS.has(target.slice(root.length + 1))) continue;
        if (!(await exists(target))) issues.push(`broken link: ${url}`);
    }
    for (const el of document.querySelectorAll("[style]")) issues.push(`inline style: <${el.tagName.toLowerCase()} style="${el.getAttribute("style").slice(0, 40)}">`);

    if (issues.length) failures.push([page, issues]);
}

/* dist/ (only if built): every exported path exists. */
const pkg = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
if (await exists(resolve(root, "dist"))) {
    const missing = [];
    for (const [key, target] of Object.entries(pkg.exports ?? {})) {
        const path = typeof target === "string" ? target : target.default ?? target.import ?? target.style;
        if (!path || path.includes("*")) continue;
        if (!(await exists(resolve(root, path)))) missing.push(`${key} → ${path}`);
    }
    if (missing.length) failures.push(["package exports", missing]);
}

for (const [page, issues] of failures) {
    console.error(`✗ ${page}`);
    for (const i of issues) console.error(`    ${i}`);
}
console.log(`Smoke: ${pages.length} pages, ${failures.length} with issues.`);
process.exit(failures.length ? 1 : 0);
