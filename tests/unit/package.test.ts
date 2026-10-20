import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));

describe('package.json', () => {
  it('is named @gracesoft-dev/facade and publishes to GitHub Packages', () => {
    expect(pkg.name).toBe('@gracesoft-dev/facade');
    expect(pkg.publishConfig.registry).toBe('https://npm.pkg.github.com');
  });

  it('exports every documented path', () => {
    for (const key of [
      './tokens.css',
      './fonts.css',
      './components.css',
      './tailwind.css',
      './facade.js',
      './theme-init.js',
      './fonts/*',
    ]) {
      expect(pkg.exports).toHaveProperty([key]);
    }
  });

  it('resolves every export target after a build', () => {
    const targets = Object.values<string | Record<string, string>>(pkg.exports).flatMap((t) =>
      typeof t === 'string' ? [t] : Object.values(t),
    );
    for (const target of targets) {
      if (target.includes('*')) continue;
      expect(existsSync(resolve(root, target)), target).toBe(true);
    }
  });

  it('depends only on the two icon asset packages (no runtime JS in the browser)', () => {
    expect(Object.keys(pkg.dependencies ?? {}).sort()).toEqual([
      '@phosphor-icons/core',
      'lucide-static',
    ]);
  });
});
