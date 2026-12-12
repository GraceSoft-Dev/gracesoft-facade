# Facade and Tailwind

**Decision (D8):** Facade does not depend on Tailwind. Each product uses **either** Facade's utility
classes **or** Tailwind's, never both. Tailwind is an optional bridge for existing products.

## Which stylesheet to load

| Product uses | Load | Utilities come from |
|---|---|---|
| Facade utilities (new products, static sites) | `styles/main.css` | Facade (`styles/utilities.css`) |
| Tailwind v4 (existing products) | `styles/core.css` + a Tailwind build that imports `styles/tailwind.css` | Tailwind, mapped onto Facade tokens |

`core.css` is everything except Facade's utilities: reset, tokens, base, components, print.

## Cascade layers

All Facade CSS is in layers, declared in this order:

```css
@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities, facade.print;
```

- Unlayered product CSS always wins over Facade, whatever its specificity.
- A product can put its own layers before or after Facade's by declaring the order once,
  e.g. `@layer facade.reset, facade.tokens, facade.base, facade.components, app, facade.utilities;`.
- The Tailwind bridge adds Tailwind's `theme` and `utilities` layers **after** Facade's, so a Tailwind
  utility beats a Facade component default, the same as a Facade utility would.

## The Tailwind v4 bridge (`styles/tailwind.css`)

```css
/* app.css, built by Tailwind v4 */
@import "@gracesoft/facade/tailwind";   /* or a relative path to styles/tailwind.css */
@source "../resources/views";
```

- **No Preflight.** Only Tailwind's `theme` and `utilities` are imported; Facade's reset is the only reset.
- **Facade's scale replaces Tailwind's.** Default colours, fonts, radii, shadows, text sizes, containers and
  breakpoints are cleared (`--color-*: initial` …) and mapped to Facade tokens: `bg-surface`, `text-accent`,
  `border-border-strong`, `p-s`, `gap-m`, `rounded-m`, `shadow-raised`, `shadow-float`, `font-heading`,
  `text-step-2`, `max-w-container-m`, and the tiers `tablet:`, `desktop:`, `large:`. Tailwind's numeric
  spacing (`p-4`) still works.
- **`@theme inline reference`.** Utilities compile to `var(--facade-token)` and Tailwind emits no theme
  variables, so it never overwrites Facade's tokens of the same name and nothing cycles. Because the utilities
  read Facade's custom properties at run time, they follow light/dark, registers and density.

Verified on 2026-12-04 with Tailwind v4.3.5: the compiled bridge contains no Preflight and no `:root`
variables; next to `core.css`, list bullets survive (no double reset), `p-xs` beats `.sheet`'s padding, and
`tablet:p-l` applies at 640px.

## Class names that collide

Every Facade utility class (913) was fed to a stock Tailwind v4 build; these 30 names exist in both:

| Facade class | Same meaning in Tailwind? | Note |
|---|---|---|
| `col-span-1` … `col-span-4` | yes | |
| `font-thin` … `font-black` (weights) | yes | same CSS weights |
| `font-sans`, `font-serif`, `font-mono` | yes (intent) | Facade's families vs Tailwind's system stacks |
| `rounded-full`, `rounded-none` | yes | |
| `border` | close | Facade: 1px solid `--color-border`; Tailwind: 1px width only |
| `container` | **no** | Facade: grid content width, centred; Tailwind: max-width per breakpoint |
| `grid` | **no** | Facade: display grid + 4/8/12 columns + gutter; Tailwind: `display: grid` only |
| `rounded-s`, `rounded-l` | **no** | Facade: small/large radius on all corners; Tailwind: radius on the inline-start / left side |
| `leading-none/tight/snug/normal/relaxed` | values differ | Facade 1 / 1.1 / 1.25 / 1.5 / 1.65; Tailwind 1 / 1.25 / 1.375 / 1.5 / 1.625 |
| `tracking-tight/normal/wide` | values differ | Facade's `--tracking-*` vs Tailwind's |

**Decision:** keep Facade's names and document them as Facade-only. They're public API (ground rule 7), and
the never-both rule means no page loads both sets. A Tailwind product loads `core.css`, which has no Facade
utilities, so these names only ever mean Tailwind's there. Inside the bridge, the Facade meanings are reachable
as `rounded-m`, `leading-*` from Tailwind's own scale, etc.

If a product ever must mix them during a migration, prefixing Facade's utilities is the escape hatch: run the
generator with a prefix (not implemented yet; raise it if needed rather than mixing silently).
