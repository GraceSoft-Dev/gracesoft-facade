/**
 * In-browser accessibility + SEO smoke audit.
 *
 * Run from the console of any page served by tools/serve.mjs:
 *   const { audit } = await import("/tools/audit.js"); console.table(await audit());
 *
 * Loads every page in a hidden iframe and reports, per page:
 *   - interactive elements / form controls with no accessible name
 *   - images without alt, iframes without title, tables without caption
 *   - aria-* / for references to ids that don't exist
 *   - heading count and skipped heading levels
 *   - duplicate or unnamed landmarks
 *   - missing SEO tags (title, description, canonical, og:title, JSON-LD)
 * It is a smoke test, not a replacement for axe or a screen reader.
 */

export const pages = [
    "index.html",
    "404.html",
    "elements/index.html",
    "elements/document-metadata.html",
    "elements/sections.html",
    "elements/text.html",
    "elements/inline.html",
    "elements/media.html",
    "elements/tables.html",
    "elements/inputs.html",
    "elements/forms.html",
    "elements/interactive.html",
    "layout/index.html",
    "layout/menu.html",
    "layout/footer.html",
    "components/index.html",
    "components/accordion.html",
    "components/disclosure.html",
    "components/tabs.html",
    "components/carousel.html",
    "components/modal.html",
    "components/drawer.html",
    "components/dropdown.html",
    "components/tooltip.html",
    "components/popover.html",
    "components/toast.html",
    "components/alert.html",
    "components/combobox.html",
    "components/stepper.html",
    "components/sortable-table.html",
    "components/kanban.html",
    "components/tree-view.html",
    "components/breadcrumb.html",
    "components/pagination.html",
    "components/card.html",
];

function accessibleName(el) {
    const d = el.ownerDocument;
    const byIds = (attr) => el.getAttribute(attr).split(/\s+/).map((id) => d.getElementById(id)?.textContent ?? "").join(" ").trim();
    if (el.hasAttribute("aria-labelledby")) return byIds("aria-labelledby");
    if (el.getAttribute("aria-label")) return el.getAttribute("aria-label");
    if (el.labels?.length) return [...el.labels].map((l) => l.textContent).join(" ").trim();
    if (el.tagName === "IMG" || el.tagName === "AREA") return el.getAttribute("alt");
    if (el.tagName === "INPUT" && ["submit", "reset", "button"].includes(el.type)) return el.value || el.type;
    if (el.tagName === "INPUT" && el.type === "image") return el.alt;
    if (el.title) return el.title;
    return [...el.childNodes].map((n) => {
        if (n.nodeType === 3) return n.textContent;
        if (n.nodeType !== 1 || n.getAttribute("aria-hidden") === "true") return "";
        if (n.tagName === "IMG") return n.alt;
        if (n.tagName.toLowerCase() === "svg") return n.querySelector("title")?.textContent ?? "";
        return n.textContent;
    }).join("").trim();
}

function auditDocument(d) {
    const issues = [];
    const visible = (el) => !el.closest("[hidden], template, [aria-hidden='true']");

    d.querySelectorAll("button, a[href], summary, [role=button], [role=tab], [role^=menuitem], [role=option], [role=treeitem]")
        .forEach((el) => !accessibleName(el) && issues.push(`no name: ${el.outerHTML.slice(0, 80)}`));
    d.querySelectorAll("input:not([type=hidden]), select, textarea, meter, progress")
        .forEach((el) => !accessibleName(el) && issues.push(`no label: ${el.outerHTML.slice(0, 80)}`));
    d.querySelectorAll("img:not([alt])").forEach((el) => issues.push(`no alt: ${el.outerHTML.slice(0, 80)}`));
    d.querySelectorAll("iframe:not([title])").forEach(() => issues.push("iframe without title"));
    d.querySelectorAll("table").forEach((t) => !t.caption && !t.hasAttribute("aria-label") && !t.hasAttribute("aria-labelledby") && issues.push("table without caption"));

    d.querySelectorAll("[aria-labelledby], [aria-describedby], [aria-controls], label[for]").forEach((el) => {
        for (const attr of ["aria-labelledby", "aria-describedby", "aria-controls", "for"]) {
            el.getAttribute(attr)?.split(/\s+/).filter(Boolean).forEach((id) => {
                if (!d.getElementById(id)) issues.push(`broken ${attr}="${id}"`);
            });
        }
    });

    const h1 = [...d.querySelectorAll("h1")].filter(visible);
    if (h1.length !== 1) issues.push(`h1 count: ${h1.length}`);
    let prev = 0;
    [...d.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter(visible).forEach((h) => {
        const level = Number(h.tagName[1]);
        if (prev && level > prev + 1) issues.push(`heading skip h${prev}→h${level}: ${h.textContent.trim().slice(0, 40)}`);
        prev = level;
    });

    const label = (el) => el.getAttribute("aria-label")
        || (el.getAttribute("aria-labelledby") ?? "").split(/\s+/).map((id) => d.getElementById(id)?.textContent.trim()).join(" ")
        || "";
    const seen = new Map();
    d.querySelectorAll("nav, aside, search, [role=region], section[aria-label], section[aria-labelledby]").forEach((el) => {
        if (!visible(el)) return;
        const key = `${el.tagName.toLowerCase()}:${label(el) || "(unnamed)"}`;
        seen.set(key, (seen.get(key) ?? 0) + 1);
    });
    for (const [key, count] of seen) {
        if (count > 1) issues.push(`duplicate landmark ${key} ×${count}`);
        if (/^(nav|aside):\(unnamed\)/.test(key) && [...d.querySelectorAll("nav, aside")].length > 1) issues.push(`unnamed landmark ${key}`);
    }

    if (!d.title) issues.push("seo: no <title>");
    if (/noindex/.test(d.querySelector('meta[name="robots"]')?.content ?? "")) return issues; // not meant for search
    if (!d.querySelector('meta[name="description"]')) issues.push("seo: no meta description");
    if (!d.querySelector('link[rel="canonical"]')) issues.push("seo: no canonical");
    if (!d.querySelector('meta[property="og:title"]')) issues.push("seo: no og:title");
    if (!d.querySelector('script[type="application/ld+json"]')) issues.push("seo: no JSON-LD");
    return issues;
}

export async function audit(list = pages) {
    const results = {};
    for (const page of list) {
        const frame = document.createElement("iframe");
        frame.style.cssText = "position:absolute;left:-9999px;width:1200px;height:800px";
        document.body.append(frame);
        await new Promise((resolve) => { frame.onload = resolve; frame.src = `/${page}`; });
        const d = frame.contentDocument;
        await new Promise((resolve) => {
            if (d.documentElement.hasAttribute("data-ready")) return resolve();
            d.addEventListener("facade:ready", resolve, { once: true });
            setTimeout(resolve, 4000);
        });
        results[page] = [...new Set(auditDocument(d))];
        frame.remove();
    }
    return results;
}
