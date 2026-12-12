/**
 * Design-token source for the fluid scales (Utopia method, https://utopia.fyi).
 * Ported from gracesoft-facade-static `tools/tokens.config.mjs` (static-m9); values must stay equal
 * to static's (tests/unit/parity.test.ts). Token names here are unprefixed; the generator adds
 * `--gs-`. After editing, run:  node scripts/tokens/generate.mjs
 *
 * All sizes are in px here; output is rem + vw so text still scales with user zoom.
 */

/** Fluid range: values interpolate between these viewport widths and are clamped outside. */
export const viewport = { min: 320, max: 1440 };

/** Tier start widths from the design spec (px). Used for element anchors and grid columns. */
export const breakpoints = { mobile: 320, tablet: 640, desktop: 1024, large: 1440 };

/**
 * Utopia type scale (generic steps --gs-step--2 … --gs-step-5).
 * @min: 16px base, ratio 1.2 (minor third)  @max: 18px base, ratio 1.333 (perfect fourth)
 */
export const typeScale = {
  min: { size: 16, ratio: 1.2 },
  max: { size: 18, ratio: 1.333 },
  steps: [-2, -1, 0, 1, 2, 3, 4, 5],
};

/**
 * Element sizes from the design spec, anchored at each tier start
 * (mobile 320, tablet 640, desktop 1024, large 1440) and fluid in between.
 */
export const elements = {
  // Display: the expressive register's hero heading (h1 maps to it there).
  display: {
    sizes: [40, 56, 72, 88],
    family: '--font-heading',
    weight: '--font-weight-bold',
    leading: '--leading-none',
    tracking: '--tracking-tight',
  },
  h1: {
    sizes: [34, 44, 56, 64],
    family: '--font-heading',
    weight: '--font-weight-bold',
    leading: '--leading-tight',
    tracking: '--tracking-tight',
  },
  h2: {
    sizes: [28, 36, 44, 48],
    family: '--font-heading',
    weight: '--font-weight-bold',
    leading: '--leading-tight',
    tracking: '--tracking-tight',
  },
  h3: {
    sizes: [24, 30, 36, 40],
    family: '--font-heading',
    weight: '--font-weight-bold',
    leading: '--leading-snug',
    tracking: '--tracking-normal',
  },
  h4: {
    sizes: [20, 24, 28, 30],
    family: '--font-sans',
    weight: '--font-weight-semibold',
    leading: '--leading-snug',
    tracking: '--tracking-normal',
  },
  h5: {
    sizes: [18, 20, 22, 24],
    family: '--font-sans',
    weight: '--font-weight-semibold',
    leading: '--leading-snug',
    tracking: '--tracking-normal',
  },
  h6: {
    sizes: [16, 16, 18, 18],
    family: '--font-sans',
    weight: '--font-weight-semibold',
    leading: '--leading-normal',
    tracking: '--tracking-normal',
  },
  body: {
    sizes: [16, 16, 18, 18],
    family: '--font-sans',
    weight: '--font-weight-regular',
    leading: '--leading-relaxed',
    tracking: '--tracking-normal',
  },
  button: {
    sizes: [15, 15, 16, 16],
    family: '--font-sans',
    weight: '--font-weight-medium',
    leading: '--leading-snug',
    tracking: '--tracking-normal',
  },
};

/**
 * Relative sizes that follow their parent rather than the viewport.
 *   size       a % or em of the parent's font size
 *   min / max  optional floor and cap in px → clamp(min, size, max)
 *   family, weight, leading, tracking   optional; leave out to inherit from the context
 */
export const relativeSizes = {
  code: {
    size: '0.9em',
    family: '--font-mono',
    weight: '--font-weight-regular',
    leading: '--leading-normal',
  },
  small: { size: '85%', min: 12, max: 20 },
};

/**
 * Utopia space scale: multipliers of the step-0 size (16px → 18px).
 * Pairs interpolate from the first size @min to the second size @max.
 */
export const space = {
  min: 16,
  max: 18,
  sizes: { '3xs': 0.25, '2xs': 0.5, xs: 0.75, s: 1, m: 1.5, l: 2, xl: 3, '2xl': 4, '3xl': 6 },
  // One-up pairs are generated automatically; these are extra custom pairs.
  customPairs: [
    ['s', 'l'],
    ['s', 'xl'],
    ['m', '2xl'],
    ['l', '3xl'],
  ],
};

/** Utopia fluid grid: fixed max width, fluid gutters from the space scale, stepped columns. */
export const grid = {
  maxWidth: 1280,
  gutter: ['s', 'l'],
  margin: ['s', 'xl'],
  columns: { mobile: 4, tablet: 8, desktop: 12 },
};

/** Containers, sized by their parent's width (CSS container queries), not the viewport's. */
export const containers = {
  sizes: { xs: 480, s: 640, m: 768, l: 1024, xl: 1280, '2xl': 1440 },
  gutter: ['s', 'xl'],
  range: { min: 320, max: 1440 },
};

/** Utopia clamp calculator: `pairs` become --gs-clamp-{min}-{max}; `named` become tokens. */
export const clamps = {
  pairs: [
    [2, 4],
    [4, 8],
    [8, 12],
    [8, 16],
    [12, 20],
    [16, 24],
    [16, 32],
    [24, 40],
    [24, 48],
    [32, 64],
    [48, 80],
    [48, 96],
    [64, 128],
    [96, 160],
  ],
  named: {
    'radius-s': [4, 6],
    'radius-m': [8, 12],
    'radius-l': [16, 24],
    'icon-s': [16, 18],
    'icon-m': [20, 24],
    'icon-l': [28, 32],
    'icon-xl': [40, 48],
    'control-height': [40, 48],
    'header-height': [56, 72],
  },
};
