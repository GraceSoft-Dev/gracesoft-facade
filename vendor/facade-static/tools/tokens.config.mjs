/**
 * Design-token source for the fluid scales (Utopia method — https://utopia.fyi).
 * After editing, run:  node tools/tokens.mjs
 * Output: styles/tokens/{type,space,grid,container,clamp}.css (do not edit those by hand).
 *
 * All sizes are in px here; output is rem + vw so text still scales with user zoom.
 */

/** Fluid range: values interpolate between these viewport widths and are clamped outside. */
export const viewport = { min: 320, max: 1440 };

/** Tier start widths from the design spec (px). Used for element anchors and grid columns. */
export const breakpoints = { mobile: 320, tablet: 640, desktop: 1024, large: 1440 };

/**
 * Utopia type scale (generic steps --step--2 … --step-5).
 * @min: 16px base, ratio 1.2 (minor third)  @max: 18px base, ratio 1.333 (perfect fourth)
 * These ratios are the closest modular fit to the spec's element sizes.
 */
export const typeScale = {
    min: { size: 16, ratio: 1.2 },
    max: { size: 18, ratio: 1.333 },
    steps: [-2, -1, 0, 1, 2, 3, 4, 5],
};

/**
 * Element sizes from the design spec, anchored at each tier start
 * (mobile 320, tablet 640, desktop 1024, large 1440) and fluid in between.
 * Exact at every anchor — expressed as one clamp()/min() per token, no media queries.
 */
export const elements = {
    // Display: the expressive register's hero heading (h1 maps to it there).
    display: { sizes: [40, 56, 72, 88], family: "--font-heading", weight: "--font-weight-bold", leading: "--leading-none", tracking: "--tracking-tight" },
    h1: { sizes: [34, 44, 56, 64], family: "--font-heading", weight: "--font-weight-bold", leading: "--leading-tight", tracking: "--tracking-tight" },
    h2: { sizes: [28, 36, 44, 48], family: "--font-heading", weight: "--font-weight-bold", leading: "--leading-tight", tracking: "--tracking-tight" },
    h3: { sizes: [24, 30, 36, 40], family: "--font-heading", weight: "--font-weight-bold", leading: "--leading-snug", tracking: "--tracking-normal" },
    h4: { sizes: [20, 24, 28, 30], family: "--font-sans", weight: "--font-weight-semibold", leading: "--leading-snug", tracking: "--tracking-normal" },
    h5: { sizes: [18, 20, 22, 24], family: "--font-sans", weight: "--font-weight-semibold", leading: "--leading-snug", tracking: "--tracking-normal" },
    h6: { sizes: [16, 16, 18, 18], family: "--font-sans", weight: "--font-weight-semibold", leading: "--leading-normal", tracking: "--tracking-normal" },
    body: { sizes: [16, 16, 18, 18], family: "--font-sans", weight: "--font-weight-regular", leading: "--leading-relaxed", tracking: "--tracking-normal" },
    button: { sizes: [15, 15, 16, 16], family: "--font-sans", weight: "--font-weight-medium", leading: "--leading-snug", tracking: "--tracking-normal" },
};

/**
 * Relative sizes that follow their parent rather than the viewport.
 *   size       a % or em of the parent's font size
 *   min / max  optional floor and cap in px → clamp(min, size, max)
 *   family, weight, leading, tracking   optional; leave out to inherit from the context
 *
 * small: for the inline <small> element, so it scales with whatever it sits in
 * (body copy, a heading, a button) but never drops below a legible 12px or grows past 20px.
 */
export const relativeSizes = {
    code: { size: "0.9em", family: "--font-mono", weight: "--font-weight-regular", leading: "--leading-normal" },
    small: { size: "85%", min: 12, max: 20 },
};

/**
 * Utopia space scale: multipliers of the step-0 size (16px → 18px).
 * Pairs interpolate from the first size @min to the second size @max.
 */
export const space = {
    min: 16,
    max: 18,
    sizes: { "3xs": 0.25, "2xs": 0.5, xs: 0.75, s: 1, m: 1.5, l: 2, xl: 3, "2xl": 4, "3xl": 6 },
    // One-up pairs are generated automatically; these are extra custom pairs.
    customPairs: [["s", "l"], ["s", "xl"], ["m", "2xl"], ["l", "3xl"]],
};

/**
 * Utopia fluid grid: fixed max width, fluid gutters from the space scale,
 * column count stepping up at each tier.
 */
export const grid = {
    maxWidth: 1280,
    gutter: ["s", "l"],   // space pair → --grid-gutter
    margin: ["s", "xl"],  // space pair → --grid-margin (outer page inset)
    columns: { mobile: 4, tablet: 8, desktop: 12 },
};

/**
 * Containers, sized by their parent's width (CSS container queries), not the viewport's.
 * `sizes` are the fixed widths (px) a fixed container snaps to once its query container is
 * at least that wide; fluid containers use them as caps. `gutter` is a space pair whose
 * fluid value is computed in cqi over `range` (container widths, px).
 */
export const containers = {
    sizes: { xs: 480, s: 640, m: 768, l: 1024, xl: 1280, "2xl": 1440 },
    gutter: ["s", "xl"],
    range: { min: 320, max: 1440 },
};

/**
 * Utopia clamp calculator:fluid values for anything that isn't type or space.
 * `pairs` become --clamp-{min}-{max}; `named` become semantic tokens.
 */
export const clamps = {
    pairs: [[2, 4], [4, 8], [8, 12], [8, 16], [12, 20], [16, 24], [16, 32], [24, 40], [24, 48], [32, 64], [48, 80], [48, 96], [64, 128], [96, 160]],
    named: {
        "radius-s": [4, 6],
        "radius-m": [8, 12],
        "radius-l": [16, 24],
        "icon-s": [16, 18],
        "icon-m": [20, 24],
        "icon-l": [28, 32],
        "icon-xl": [40, 48],
        "control-height": [40, 48],
        "header-height": [56, 72],
    },
};
