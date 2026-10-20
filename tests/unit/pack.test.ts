// @vitest-environment node
// What actually ships: npm pack --dry-run against the `files` field (after `pnpm build`).
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');
let files: string[] = [];

beforeAll(() => {
  const out = execSync('npm pack --dry-run --json --ignore-scripts', {
    cwd: root,
    stdio: ['ignore', 'pipe', 'ignore'],
  }).toString();
  // npm ≤ 10 returns an array; npm ≥ 11 an object keyed by package name.
  const parsed = JSON.parse(out);
  const entry = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0];
  files = (entry as { files: { path: string }[] }).files.map((f) => f.path.replace(/\\/g, '/'));
}, 60_000);

describe('published tarball', () => {
  it('contains dist, fonts, licences, README and CHANGELOG', () => {
    for (const f of [
      'dist/tokens.css',
      'dist/fonts.css',
      'dist/components.css',
      'dist/tailwind.css',
      'dist/facade.css',
      'dist/facade.js',
      'dist/theme-init.js',
      'dist/theme-init.json',
      'dist/server.js',
      'dist/types/index.d.ts',
      'dist/fonts/OFL.txt',
      'dist/fonts/montserrat-latin-normal.woff2',
      'dist/skill/gracesoft-facade/SKILL.md',
      'dist/icons/lucide.svg',
      'dist/icons/ph.svg',
      'dist/icons/ph-duotone.svg',
      'dist/icons/index.json',
      'dist/icons/LICENSE-lucide.txt',
      'dist/icons/LICENSE-phosphor.txt',
      'scripts/icons-lib.mjs',
      'scripts/icons-lib.d.mts',
      'scripts/icons-cli.mjs',
      'bin/facade.mjs',
      'scripts/brand.mjs',
      'scripts/check.mjs',
      'docs/BRAND.md',
      'docs/AI-RULES.md',
      'docs/INTEGRATION.md',
      'README.md',
      'CHANGELOG.md',
      'LICENSE',
      'package.json',
    ]) {
      expect(files, f).toContain(f);
    }
  });

  it('contains no source maps, sources, tests or playground', () => {
    expect(files.filter((f) => f.endsWith('.map'))).toEqual([]);
    expect(
      files.filter((f) => /^(src|tests|playground|examples|_internal-docs|site)\//.test(f)),
    ).toEqual([]);
  });

  it('ships all 12 font files', () => {
    expect(files.filter((f) => f.startsWith('dist/fonts/') && f.endsWith('.woff2'))).toHaveLength(
      12,
    );
  });
});
