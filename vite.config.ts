import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

// Library build for the behaviour layer (layer 5). CSS is assembled by scripts/build-css.mjs.
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    target: 'es2020',
    sourcemap: false,
    minify: true,
    lib: {
      entry: {
        facade: resolve(import.meta.dirname, 'src/js/index.ts'),
        'theme-init': resolve(import.meta.dirname, 'src/js/theme-init.ts'),
        server: resolve(import.meta.dirname, 'src/js/server.ts'),
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: [/^node:/],
      // Shared code gets a stable, readable name; each 2.x component is its own lazy chunk.
      output: {
        chunkFileNames: (chunk) => (chunk.isDynamicEntry ? 'components/[name].js' : '[name].js'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.ts'],
  },
});
