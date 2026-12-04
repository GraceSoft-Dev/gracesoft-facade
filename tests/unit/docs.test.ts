// Keeps BRAND.md and AI-RULES.md in step with the code: every token and every component class
// must be documented, and the AI rules must name every component block.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readTokens } from '../helpers/tokens';

const root = resolve(import.meta.dirname, '../..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

// Every token tokens.css defines (2.x roles, scales and the 1.x aliases).
const tokens = [...readTokens().keys()];

const componentCss = readdirSync(resolve(root, 'src/components'))
  .filter((f) => f.endsWith('.css'))
  .map((f) => read(`src/components/${f}`).replace(/\/\*[\s\S]*?\*\//g, ''))
  .join('\n');
const classes = [
  ...new Set(
    [...componentCss.matchAll(/\.(gs-[a-z0-9-]+(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g)].map(
      (m) => m[1],
    ),
  ),
];
const blocks = [...new Set(classes.map((c) => c.split(/__|--/)[0]))];

describe('docs/BRAND.md', () => {
  const brand = read('docs/BRAND.md');

  it('sees the full token and class lists', () => {
    expect(tokens.length).toBeGreaterThan(150);
    expect(classes.length).toBeGreaterThan(100);
    expect(blocks).toContain('gs-btn');
  });

  it('documents every design token (here or in the generated TOKENS.md)', () => {
    const reference = read('docs/TOKENS.md');
    const missing = tokens.filter(
      (t) => !brand.includes(`\`${t}\``) && !reference.includes(`\`${t}\``),
    );
    expect(missing).toEqual([]);
  });

  it('documents every gs-* component class', () => {
    const missing = classes.filter((c) => !new RegExp(`\\b${c}\\b(?![-_])`).test(brand));
    expect(missing).toEqual([]);
  });
});

describe('docs/AI-RULES.md', () => {
  const rules = read('docs/AI-RULES.md');

  it('names every component block', () => {
    const missing = blocks.filter((b) => !new RegExp(`\\b${b}\\b(?![-_])`).test(rules));
    expect(missing).toEqual([]);
  });

  it('only mentions gs-* classes that exist', () => {
    // Storage keys share the prefix but aren't classes.
    const allowed = new Set(['gs-theme', 'gs-dismissed']);
    const mentioned = [
      ...rules.matchAll(/(?<![\w-])(gs-[a-z0-9-]+(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g),
    ].map((m) => m[1]);
    const unknown = [...new Set(mentioned)].filter((c) => !classes.includes(c) && !allowed.has(c));
    expect(unknown).toEqual([]);
  });

  it('is short enough to paste into CLAUDE.md', () => {
    expect(rules.split('\n').length).toBeLessThan(160);
  });
});
