// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain ESM script without types
import { checkSource } from '../../scripts/check.mjs';

const rules = (html: string) => checkSource(html).map((p: { rule: string }) => p.rule);

describe('facade check', () => {
  it('passes on-brand markup', () => {
    expect(
      rules(`<button class="gs-btn gs-btn--primary w-full" type="submit">Save</button>
             <a href="#add" class="text-accent-text">Add</a>
             <svg viewBox="0 0 24 24" stroke="currentColor"><path d="M5 12h14"/></svg>
             <div className="gs-card p-6 md:grid-cols-2">x</div>`),
    ).toEqual([]);
  });

  it('allows hex values where HTML requires them', () => {
    expect(
      rules(
        '<meta name="theme-color" content="#372aac"><input type="color" value="#372aac" aria-label="Accent">',
      ),
    ).toEqual([]);
    expect(rules('<input type="text" value="#372aac">')).toEqual(['raw-colour']);
  });

  it('flags invented gs-* classes', () => {
    expect(rules('<div class="gs-card gs-hero">')).toEqual(['unknown-gs-class']);
  });

  it('flags raw colours, inline styles and font names', () => {
    expect(rules('<p style="color: #ff0000">x</p>')).toEqual(['inline-style', 'raw-colour']);
    expect(rules('.x { color: rgb(0 0 0); font-family: Inter, sans-serif; }')).toEqual([
      'raw-colour',
      'font-name',
    ]);
  });

  it('flags arbitrary values and the default Tailwind palette', () => {
    expect(rules('<div class="bg-[#fafafa] text-[13px]">')).toEqual([
      'arbitrary-value',
      'arbitrary-value',
      'raw-colour',
    ]);
    expect(rules('<div class="bg-indigo-600 hover:text-gray-500 bg-purple-600">')).toEqual([
      'default-palette',
      'default-palette',
    ]);
  });

  it('flags icon names that do not exist, and ignores sprite references', () => {
    expect(rules('<i data-gs-icon="lucide:house"></i> <x-gs::icon name="ph-bold:gear" />')).toEqual(
      [],
    );
    expect(rules('<i data-gs-icon="lucide:hosue"></i>')).toEqual(['unknown-icon']);
    expect(rules('<svg><use href="/icons/lucide.svg#bed"></use></svg>')).toEqual([]);
  });

  it('every playground source section passes', () => {
    const dir = resolve(import.meta.dirname, '../../playground/src/sections');
    for (const f of readdirSync(dir)) {
      expect(checkSource(readFileSync(resolve(dir, f), 'utf8'), f)).toEqual([]);
    }
  });

  it('the AI-RULES example passes', () => {
    const rulesMd = readFileSync(resolve(import.meta.dirname, '../../docs/AI-RULES.md'), 'utf8');
    for (const block of rulesMd.matchAll(/```html\n([\s\S]*?)```/g)) {
      expect(checkSource(block[1], 'AI-RULES.md')).toEqual([]);
    }
  });
});
