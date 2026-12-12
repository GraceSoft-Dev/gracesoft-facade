// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error -- plain ESM script without types
import { checkSource, main } from '../../scripts/check.mjs';

type Problem = { rule: string; severity: 'error' | 'warning'; detail: string };
const all = (src: string): Problem[] => checkSource(src);
/** Errors only (what fails `facade check`). */
const rules = (src: string) =>
  all(src)
    .filter((p) => p.severity === 'error')
    .map((p) => p.rule);
const warnings = (src: string) =>
  all(src)
    .filter((p) => p.severity === 'warning')
    .map((p) => p.rule);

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
    expect(rules('<datalist id="p"><option value="#3366ff"></option></datalist>')).toEqual([]);
    expect(rules('<td>#1001</td>')).toEqual([]);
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

  describe('2.x rules (V2-M10)', () => {
    it('flags data-component names the runtime does not register', () => {
      expect(rules('<div data-component="tabs"></div><nav data-component="menu">')).toEqual([]);
      expect(rules('<div data-component="tabs carousel"></div>')).toEqual([]);
      expect(rules('<div data-component="tab"></div>')).toEqual(['unknown-component']);
      expect(all("<ul data-component='tree-view lightbox'>")[0].detail).toBe('lightbox');
      expect(rules('<code>data-component="…"</code>')).toEqual([]);
    });

    it('checks 2.x data-icon hosts against the sprites', () => {
      expect(
        rules('<span data-icon="mail"></span><span data-icon="ph:moon" data-icon-weight="bold">'),
      ).toEqual([]);
      expect(rules('<span data-icon="mial"></span>')).toEqual(['unknown-icon']);
      expect(all('<span data-icon="fa:house"></span>')[0].detail).toBe('fa:house (fa:house)');
    });

    it('flags yellow, amber and highlighter text', () => {
      expect(rules('.x { color: var(--gs-color-amber-600); }')).toEqual(['yellow-text']);
      expect(rules('.x { color: var(--gs-highlight); }')).toEqual(['yellow-text']);
      expect(rules('<mark class="text-highlight">x</mark>')).toEqual(['yellow-text']);
      // Backgrounds and borders are what the highlighter is for.
      expect(rules('.x { background-color: var(--gs-color-amber-100); }')).toEqual([]);
      expect(rules('.x { border-color: var(--gs-color-amber-300); }')).toEqual([]);
      expect(rules('.x { color: var(--gs-color-warning); }')).toEqual([]);
    });

    it('warns on 1.x tokens that facade migrate renames', () => {
      const [p] = all('.x { color: var(--gs-text); }');
      expect(p).toMatchObject({ rule: 'deprecated-token', severity: 'warning' });
      expect(p.detail).toContain('--gs-color-text');
      expect(warnings('.x { color: var(--gs-color-text); }')).toEqual([]);
    });

    it('warns on gs-* classes with a 2.x pattern', () => {
      expect(warnings('<button class="gs-btn">x</button>')).toEqual(['deprecated-class']);
    });

    it('warns on colour primitives outside a token definition', () => {
      expect(warnings('.x { background: var(--gs-color-purple-600); }')).toEqual([
        'primitive-token',
      ]);
      expect(warnings(':root { --gs-color-accent: var(--gs-color-purple-600); }')).toEqual([]);
      expect(warnings('.x { --brand-ink: var(--gs-color-purple-700); }')).toEqual([]);
    });

    it('fails the run on errors only', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => {});
      const file = resolve(import.meta.dirname, '../../playground/src/sections/buttons.html');
      process.exitCode = undefined;
      main([file]);
      expect(process.exitCode).toBeUndefined();
      expect(log.mock.calls.at(-1)?.[0]).toMatch(/OK \(\d+ warning\(s\)\)$/);
      log.mockRestore();
    });
  });

  describe('paper rules and exceptions', () => {
    it('flags register, density and elevation values Facade has no styles for', () => {
      expect(rules('<html data-register="loud" data-density="compact">')).toEqual([
        'unknown-value',
      ]);
      expect(rules('<div class="sheet" data-elevation="stacked">')).toEqual([]);
      expect(rules('<html data-register="{{ $register }}">')).toEqual([]);
    });

    it('warns on paper primitives like any other', () => {
      expect(warnings('.x { background: var(--gs-color-paper-100); }')).toEqual([
        'primitive-token',
      ]);
    });

    it('lets a comment with a reason switch a rule off for one block', () => {
      const css = (comment: string) =>
        `${comment}\n.demo { --ink: #d4d4d4; .bar { color: #fff; } }\n.next { color: #000; }`;
      expect(rules(css('/* facade-check-ignore raw-colour: looks like an editor */'))).toEqual([
        'raw-colour', // .next
      ]);
      expect(rules(css('/* facade-check-ignore raw-colour */'))).toHaveLength(3); // no reason
      expect(rules(css('/* facade-check-ignore font-name: wrong rule */'))).toHaveLength(3);
      expect(
        rules('<!-- facade-check-ignore raw-colour: sample -->\n<b>#ff0000</b>\n<b>#00ff00</b>'),
      ).toEqual(['raw-colour']);
    });

    it('flags Tailwind-only syntax when the product has no Tailwind', () => {
      const src = '<div class="gs-card md:grid-cols-2 hover:underline p-4">';
      const run = (tailwind: boolean) =>
        checkSource(src, 'x', undefined, { tailwind }).filter(
          (p: Problem) => p.severity === 'error',
        );
      expect(run(true)).toEqual([]);
      expect(run(false).map((p: Problem) => p.detail)).toEqual([
        'md:grid-cols-2',
        'hover:underline',
      ]);
    });
  });

  it('every playground source section passes', () => {
    const dir = resolve(import.meta.dirname, '../../playground/src/sections');
    for (const f of readdirSync(dir)) {
      expect(rules(readFileSync(resolve(dir, f), 'utf8'))).toEqual([]);
    }
  });

  it('the AI-RULES example passes', () => {
    const rulesMd = readFileSync(resolve(import.meta.dirname, '../../docs/AI-RULES.md'), 'utf8');
    for (const block of rulesMd.matchAll(/```html\n([\s\S]*?)```/g)) {
      expect(rules(block[1])).toEqual([]);
    }
  });
});
