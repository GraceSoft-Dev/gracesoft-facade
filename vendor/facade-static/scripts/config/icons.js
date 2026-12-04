/**
 * Icon packs — the default Facade icon sources, used by scripts/core/icons.js.
 *
 *   <span data-icon="menu"></span>                     → default pack (Lucide)
 *   <span data-icon="lucide:search"></span>            → Lucide, explicit
 *   <span data-icon="phosphor:github-logo"></span>     → Phosphor, regular weight
 *   <span data-icon="ph:house" data-icon-weight="bold"></span>
 *
 * Lucide      https://lucide.dev          ISC   stroke icons, UI chrome (default)
 * Phosphor    https://phosphoricons.com   MIT   six weights, incl. brand logos Lucide doesn't ship
 *
 * Versions are pinned so icons never change under you. To self-host (no third-party
 * requests, stricter CSP), copy the SVGs into assets/icons/<pack>/ and point `url` at
 * them with a root-relative path, e.g. (name) => `assets/icons/lucide/${name}.svg`.
 */

export const LUCIDE_VERSION = "1.87.0";
export const PHOSPHOR_VERSION = "2.1.1";

export const icons = {
    /** Pack used when data-icon has no "pack:" prefix. */
    defaultPack: "lucide",

    packs: {
        lucide: {
            url: (name) => `https://cdn.jsdelivr.net/npm/lucide-static@${LUCIDE_VERSION}/icons/${name}.svg`,
        },
        phosphor: {
            /** thin | light | regular | bold | fill | duotone */
            defaultWeight: "regular",
            url: (name, weight = "regular") =>
                `https://cdn.jsdelivr.net/npm/@phosphor-icons/core@${PHOSPHOR_VERSION}/assets/${weight}/${name}${weight === "regular" ? "" : `-${weight}`}.svg`,
        },
    },

    /** Short names for packs. */
    aliases: { ph: "phosphor", lu: "lucide" },
};
