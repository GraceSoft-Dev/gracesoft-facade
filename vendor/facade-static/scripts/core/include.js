/**
 * HTML partial includes.
 *
 *   <div data-include="partials/header.html"></div>
 *
 * The placeholder is replaced by the partial's markup. Paths are
 * root-relative (see site.js). Includes may be nested.
 * Requires the site to be served over http(s) — fetch() does not work on file://.
 */
import { resolveFromRoot, rebaseUrls } from "./site.js";

/**
 * @param {ParentNode} [root=document]
 * @returns {Promise<void>}
 */
export async function includePartials(root = document) {
    const slots = [...root.querySelectorAll("[data-include]")];

    await Promise.all(
        slots.map(async (slot) => {
            const url = resolveFromRoot(slot.dataset.include);
            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);

                const template = document.createElement("template");
                template.innerHTML = await response.text();

                rebaseUrls(template.content);
                await includePartials(template.content);

                slot.replaceWith(template.content);
            } catch (error) {
                slot.dataset.includeError = "";
                console.error(`[facade] Could not include "${url}":`, error);
            }
        }),
    );
}
