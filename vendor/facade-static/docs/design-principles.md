# Facade — Design principles

Facade is built on one metaphor: **purple ink on warm paper, laid out on a desk.**

Sheets lie flat, rise, stack and float. Ink is purple. A highlighter is used sparingly. Every
decision about colour, shadow, motion and spacing answers one question:
*"How would this feel as a sheet of paper, written in purple ink?"*

## The principles

### 1. Surface before content

Set the surface first, then fill it. A cream sheet on a warmer desk reads as depth before any
text appears. Surfaces and elevation are design elements, not decoration added at the end.

### 2. Purple is the ink

Purple is the only accent (D2). Links, primary buttons, focus rings and selection are purple.
Status colours (error, warning, success, info) exist for meaning only, always with an icon or a
word as well (WCAG 1.4.1).

### 3. The highlighter is used sparingly

Stabilo yellow (D3) is a background, never text. Editorial and quiet pages use it only for
`<mark>`. Expressive pages may add one or two decorative strokes per screen.

### 4. Layering is communication

Higher sheets are more important or more interactive. The order is fixed: desk → flat →
raised → stacked → float → drawer. In dark mode sheets get **lighter** as they rise, so depth
still reads without shadows (D5).

### 5. One system, three registers

The same components speak in three registers (D7):

- **Expressive** for marketing: warm desk, stacked sheets, grain, display serif, a little tilt.
- **Editorial** for legal and policy text: one centred sheet, comfortable measure, relaxed leading.
- **Quiet** for admin: near-neutral, borders instead of shadows, sans headings, no decoration.

Registers and densities only change token values. Components never test which register they are in.

### 6. Typography leads

Montserrat for reading and UI, Playfair Display for display headings in expressive and editorial
registers, Source Code Pro for code and figures. Sizes are fluid (Utopia) and stay in `rem` so zoom works.

### 7. Restraint in motion

Motion responds to the user only, stays under about 250 ms, and drops to zero with
`prefers-reduced-motion`. Nothing animates on page load.

### 8. Accessibility is not optional

WCAG 2.2 AA in both themes, checked by `tools/contrast.mjs` on every token build. Visible focus
everywhere, never clipped. Forced colours keep every boundary visible. Decorative paper effects are
invisible to assistive technology.

### 9. Framework agnostic

Semantic HTML and CSS first, vanilla ES modules only where CSS can't do the job. Facade does not
depend on Tailwind (D8); a product uses Facade utilities or Tailwind utilities, never both.

## Anti-patterns

- Cold, blue-grey shadows. Shadows are warm in light mode.
- Pure black backgrounds or pure white text in dark mode.
- Yellow text, or yellow used as a general accent.
- `overflow: hidden` on surfaces (it clips focus rings and popovers).
- Animations on page load, or looping animation without a pause control.
- Placeholder text instead of a `<label>`.
- Using a primitive colour token (`--color-purple-600`) in a component.
