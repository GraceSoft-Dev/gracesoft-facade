// @vitest-environment node
// The Blade adapter ships committed copies of shared files; they must match the JS package.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { themeToggleHTML } from '@gracesoft-dev/facade/server';

const root = resolve(import.meta.dirname, '../..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

describe('adapters/blade generated files', () => {
  it('theme-init.json matches dist (run `pnpm build` and commit if this fails)', () => {
    expect(JSON.parse(read('adapters/blade/resources/generated/theme-init.json'))).toEqual(
      JSON.parse(read('dist/theme-init.json')),
    );
  });

  it('theme-toggle.html matches @gracesoft-dev/facade/server', () => {
    expect(read('adapters/blade/resources/generated/theme-toggle.html').trim()).toBe(
      themeToggleHTML(),
    );
  });

  it('stage labels match the JS package', async () => {
    const { STAGE_LABELS } = await import('@gracesoft-dev/facade/server');
    const php = read('adapters/blade/src/Stage.php');
    for (const [stage, label] of Object.entries(STAGE_LABELS)) {
      expect(php).toContain(`'${stage}' => '${label}'`);
    }
  });
});
