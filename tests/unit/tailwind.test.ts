// The optional Tailwind v4 bridge (V2-D5): compile dist/tailwind.css with the Tailwind CLI and
// check the guardrails, the 2.x mapping, the 1.x names and the layer order.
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
  'p-s',
  'gap-m-l',
  'text-h1',
  'bg-error-subtle',
  'rounded-s',
  'bg-highlight',
  'text-on-highlight',
  'bg-surface-raised',
  'shadow-raised',
  'text-display',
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

const rule = (selector: string, decl: string) =>
  new RegExp(`${selector.replace(/[.\\[\]()]/g, '\\$&')}\\s*{\\s*${decl.replace(/[()]/g, '\\$&')}`);

describe('tailwind.css (bridge)', () => {
  it('removes Tailwind default colours', () => {
    expect(css).not.toContain('.bg-indigo-600');
    expect(css).not.toContain('.text-red-500');
    expect(css).not.toMatch(/--color-indigo-|--color-red-/);
  });

  it('keeps the 1.x utility names, now on 2.x tokens', () => {
    expect(css).toMatch(rule('.bg-brand', 'background-color: var(--gs-color-purple-600)'));
    expect(css).toMatch(rule('.text-fg', 'color: var(--gs-color-text)'));
    expect(css).toMatch(rule('.font-display', 'font-family: var(--gs-font-serif)'));
    expect(css).toMatch(rule('.rounded-md', 'border-radius: var(--gs-radius-m)'));
    expect(css).toContain('.shadow-md');
    expect(css).toContain('.p-4');
  });

  it('maps 2.x roles, fluid spacing, radius and text roles', () => {
    expect(css).toMatch(rule('.bg-error-subtle', 'background-color: var(--gs-color-error-subtle)'));
    expect(css).toMatch(rule('.p-s', 'padding: var(--gs-space-s)'));
    expect(css).toMatch(rule('.gap-m-l', 'gap: var(--gs-space-m-l)'));
    expect(css).toMatch(rule('.rounded-s', 'border-radius: var(--gs-radius-s)'));
    expect(css).toMatch(rule('.text-h1', 'font-size: var(--gs-text-h1-size)'));
    expect(css).toMatch(rule('.bg-highlight', 'background-color: var(--gs-color-highlight)'));
    expect(css).toMatch(
      rule('.bg-surface-raised', 'background-color: var(--gs-color-surface-raised)'),
    );
    expect(css).toMatch(/\.shadow-raised\s*{[^}]*var\(--gs-elevation-raised\)/);
  });

  it('binds dark: to data-theme="dark", and to the OS when no theme is set', () => {
    expect(css).toMatch(
      /\.dark\\:bg-surface:where\(\[data-theme='dark'\], \[data-theme='dark'\] \*\)/,
    );
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\)/);
  });

  it('puts Facade in a layer below Tailwind utilities, so utilities win', () => {
    expect(css).toContain('@layer theme, base, facade, components, utilities;');
    expect(css).toMatch(/@layer facade\.components\s*{[\s\S]*\.gs-btn\s*{/);
    // `gs-btn w-full`: the utility lives in a later layer, so it overrides the component
    // regardless of specificity or source order.
    expect(css).toMatch(/@layer utilities\s*{[\s\S]*\.w-full/);
  });

  it("replaces Preflight with Facade's reset", () => {
    expect(css).not.toContain('::-webkit-datetime-edit-fields-wrapper'); // only in Preflight
    expect(css).toMatch(/@layer facade\.reset\s*{/);
  });

  it('includes tokens (and the 1.x aliases) and self-hosted fonts', () => {
    expect(css).toContain('--gs-color-purple-600');
    expect(css).toContain('--gs-purple-600');
    expect(css).toMatch(/font-family: ["']?Montserrat["']?;/);
    expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });
});
