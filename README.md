# GraceSoft Facade

GraceSoft's shared UI framework: brand tokens, components, theming and brand assets for every GraceSoft product.

> Status: in development. See [docs/PROGRESS.md](docs/PROGRESS.md).

## Development

```bash
pnpm install
pnpm build        # dist/: CSS layers, JS, fonts, theme-init hash
pnpm dev          # build + serve the playground at http://localhost:4321/playground/
pnpm lint
pnpm test         # unit (Vitest)
pnpm test:e2e     # Playwright + axe
```
