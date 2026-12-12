/**
 * Heading anchors — a "link to this section" after each heading.
 *
 *   <article data-component="heading-anchors" data-levels="2,3">…</article>
 *
 * Each h2/h3 (data-levels) gets an id if it has none, then a link:
 *   <a href="#id" data-heading-anchor><span aria-hidden="true">#</span>
 *     <span class="visually-hidden">Link to section: Title</span></a>
 * The link is keyboard reachable and named; CSS shows it on hover and focus.
 * Headings with data-no-anchor are skipped.
 */
import { uniqueSlug } from "./toc.js";

export class HeadingAnchors {
    /** @param {HTMLElement} root */
    constructor(root) {
        const levels = (root.dataset.levels ?? "2,3").split(",").map((n) => `h${n.trim()}`).join(",");
        for (const h of root.querySelectorAll(levels)) {
            if (h.hasAttribute("data-no-anchor") || h.querySelector("[data-heading-anchor]")) continue;
            const title = h.textContent.trim();
            if (!h.id) h.id = uniqueSlug(title);
            const a = document.createElement("a");
            a.href = `#${h.id}`;
            a.dataset.headingAnchor = "";
            const mark = document.createElement("span");
            mark.setAttribute("aria-hidden", "true");
            mark.textContent = "#";
            const label = document.createElement("span");
            label.className = "visually-hidden";
            label.textContent = `Link to section: ${title}`;
            a.append(mark, label);
            h.append(a);
        }
    }
}

export default function init(root) {
    return new HeadingAnchors(root);
}
