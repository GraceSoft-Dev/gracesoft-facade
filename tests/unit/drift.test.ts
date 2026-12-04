// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error untyped build script
import { driftCases, FIXTURE, serialise } from '../../scripts/drift-fixtures.mjs';
// @ts-expect-error built output (tests run after `pnpm build`)
import * as server from '../../dist/server.js';

describe('drift fixtures (V2-M10)', () => {
  it('adapters/blade/tests/fixtures/drift.json matches dist/server.js', () => {
    // Stale? Run `node scripts/drift-fixtures.mjs`, then the Blade PHPUnit suite.
    expect(readFileSync(FIXTURE, 'utf8')).toBe(serialise(driftCases(server)));
  });

  it('covers every server helper with a Blade counterpart', () => {
    const names: string[] = driftCases(server).map((c: { name: string }) => c.name);
    for (const prefix of ['head', 'stage-badge-', 'html-attributes-', 'logo', 'theme-toggle'])
      expect(names.some((n) => n.startsWith(prefix))).toBe(true);
  });
});
