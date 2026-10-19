import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');
const cli = resolve(root, 'node_modules/@tailwindcss/cli/dist/index.mjs');

let dir: string;
let css: string;

const classes = [
  'bg-indigo-600',
  'text-red-500',
  'bg-brand',
  'bg-accent',
  'text-fg',
  'text-fg-muted',
  'border-border',
  'font-display',
  'font-mono',
  'font-sans',
  'p-4',
  'rounded-md',
  'shadow-md',
  'text-2xl',
  'dark:bg-surface',
  'gs-btn',
  'w-full',
];

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'facade-tw-'));
  writeFileSync(join(dir, 'content.html'), `<div class="${classes.join(' ')}"></div>`);
  const entry = resolve(root, 'dist/tailwind.css').replaceAll('\\', '/');
  writeFileSync(join(dir, 'app.css'), `@import '${entry}';\n@source './content.html';\n`);
  execFileSync(process.execPath, [cli, '-i', 'app.css', '-o', 'out.css'], {
    cwd: dir,
    stdio: 'pipe',
  });
  css = readFileSync(join(dir, 'out.css'), 'utf8');
}, 60_000);

afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('tailwind.css', () => {
  it('removes Tailwind default colours', () => {
    expect(css).not.toContain('.bg-indigo-600');
    expect(css).not.toContain('.text-red-500');
    expect(css).not.toMatch(/--color-indigo-|--color-red-/);
  });

  it('generates GraceSoft utilities from tokens', () => {
    expect(css).toMatch(/\.bg-brand\s*{\s*background-color: var\(--gs-brand\)/);
    expect(css).toMatch(/\.text-fg\s*{\s*color: var\(--gs-text\)/);
    expect(css).toMatch(/\.font-display\s*{\s*font-family: var\(--gs-font-display\)/);
    expect(css).toMatch(/\.rounded-md\s*{\s*border-radius: var\(--gs-radius-md\)/);
    expect(css).toContain('.shadow-md');
    expect(css).toContain('.p-4');
  });

  it('binds dark: to data-theme="dark"', () => {
    expect(css).toMatch(
      /\.dark\\:bg-surface:where\(\[data-theme='dark'\], \[data-theme='dark'\] \*\)/,
    );
  });

  it('places gs-* components in a lower layer than utilities so utilities win', () => {
    expect(css).toContain('@layer theme, base, components, utilities;');
    expect(css).toMatch(/@layer components\s*{[\s\S]*\.gs-btn\s*{/);
    // `gs-btn w-full`: the utility lives in a later-declared layer, so it overrides the component
    // regardless of specificity or source order.
    expect(css).toMatch(/@layer utilities\s*{[\s\S]*\.w-full/);
  });

  it('includes tokens and self-hosted fonts', () => {
    expect(css).toContain('--gs-purple-600');
    expect(css).toContain("font-family: 'Montserrat'");
    expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });
});
