/**
 * Table of contents — highlights the section in view; can build its own list.
 *
 *   <nav data-component="toc" data-source="[data-legal]" aria-label="On this page">
 *     <ol><li><a href="#who-we-are">Who we are</a></li>…</ol>     (or leave <ol> out to build it)
 *   </nav>
 *
 * Options (data attributes on the nav):
 *   data-source   selector of the content to index (default "main")
 *   data-levels   heading levels to list when building (default "2"; "2,3" nests h3s)
 *
 * The current link gets aria-current="location" (styled with a rule and weight, not colour alone).
 * Write the list in HTML when you can, so it works without JavaScript.
 * Fires `facade:toc-change` ({ id }) on the nav when the current section changes.
 */
import { emit } from "../core/utils.js";

export class Toc {
    /** @param {HTMLElement} root */
    constructor(root) {
        this.root = root;
        this.source = document.querySelector(root.dataset.source ?? "main");
        if (!this.source) throw new Error("toc: data-source matched nothing");
        if (!root.querySelector("a[href^='#']")) this.build();

        this.links = [...root.querySelectorAll("a[href^='#']")];
        this.targets = this.links
            .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
            .filter(Boolean);
        this.visible = new Set();
        this.observer = new IntersectionObserver((entries) => this.onIntersect(entries), {
            // A section counts as current once its heading passes the top third of the viewport.
            rootMargin: "0px 0px -66% 0px",
        });
        this.targets.forEach((t) => this.observer.observe(t));
        if (this.targets[0]) this.setCurrent(this.targets[0].id);
        this.root.addEventListener("click", (event) => {
            const link = event.target instanceof Element && event.target.closest("a[href^='#']");
            if (link) this.setCurrent(decodeURIComponent(link.hash.slice(1)));
        });
    }

    build() {
        const levels = (this.root.dataset.levels ?? "2").split(",").map((n) => `h${n.trim()}`);
        const top = document.createElement("ol");
        for (const h of this.source.querySelectorAll(levels.join(","))) {
            if (!h.id) h.id = uniqueSlug(h.textContent);
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = `#${h.id}`;
            a.textContent = h.textContent.trim();
            li.append(a);
            // Top-level headings go in the main list; deeper ones nest under the last top-level item.
            const parent = top.lastElementChild;
            if (h.localName === levels[0] || !parent) {
                top.append(li);
            } else {
                let sub = parent.querySelector(":scope > ol");
                if (!sub) parent.append((sub = document.createElement("ol")));
                sub.append(li);
            }
        }
        this.root.append(top);
    }

    /** @param {IntersectionObserverEntry[]} entries */
    onIntersect(entries) {
        for (const entry of entries) {
            if (entry.isIntersecting) this.visible.add(entry.target);
            else this.visible.delete(entry.target);
        }
        // The last target above the line is current; fall back to the first visible one.
        const above = this.targets.filter((t) => t.getBoundingClientRect().top < window.innerHeight * 0.34);
        const current = above.at(-1) ?? this.targets.find((t) => this.visible.has(t));
        if (current) this.setCurrent(current.id);
    }

    /** @param {string} id */
    setCurrent(id) {
        if (this.currentId === id) return;
        this.currentId = id;
        for (const a of this.links) {
            if (decodeURIComponent(a.hash.slice(1)) === id) a.setAttribute("aria-current", "location");
            else a.removeAttribute("aria-current");
        }
        emit(this.root, "toc-change", { id });
    }
}

/** A URL-friendly id from heading text, unique in the document. @param {string} text */
export function uniqueSlug(text) {
    const base = text.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    let id = base;
    for (let n = 2; document.getElementById(id); n++) id = `${base}-${n}`;
    return id;
}

export default function init(root) {
    return new Toc(root);
}
