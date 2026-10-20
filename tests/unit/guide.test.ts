// @vitest-environment node
// The brand webpage (generated from BRAND.md by `pnpm build`) must show code as text, never markup.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const html = readFileSync(
  resolve(import.meta.dirname, '../../playground/guide/index.html'),
  'utf8',
);

describe('brand webpage', () => {
  it('escapes HTML inside inline code', () => {
    expect(html).not.toMatch(/<code><[a-z]/);
    expect(html).toContain(
      '<code>&lt;i data-gs-icon=&quot;lucide:house&quot;&gt;&lt;/i&gt;</code>',
    );
  });

  it('keeps colour swatches next to colour tokens', () => {
    expect(html).toContain(
      '<span class="bp-swatch bp-swatch--purple-600" aria-hidden="true"></span><code>--gs-purple-600</code>',
    );
  });
});
