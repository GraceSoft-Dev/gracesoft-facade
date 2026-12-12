// Minimal evaluator for the token files: resolves var() (with fallbacks), light-dark() and
// color-mix(in srgb, …) so contrast can be checked in CI without a browser.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export type Theme = 'light' | 'dark';
export type RGBA = { r: number; g: number; b: number; a: number };

const tokensPath = resolve(import.meta.dirname, '../../src/tokens/tokens.css');

/** The token CSS with relative `@import './x.css';` inlined, as scripts/build-css.mjs does. */
export function readTokenCss(file = tokensPath): string {
  return readFileSync(file, 'utf8').replace(
    /@import\s+(?:url\()?["'](\.{1,2}\/[^"']+)["']\)?(?:\s+layer\([\w.]+\))?\s*;/g,
    (_m, rel: string) => readTokenCss(resolve(dirname(file), rel)),
  );
}

/**
 * Declarations from every top-level `:root { … }` block. Blocks inside @media are skipped, so
 * values are the defaults. Later declarations win, as in the cascade.
 */
export function readTokens(css = readTokenCss()): Map<string, string> {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens = new Map<string, string>();
  let depth = 0;
  let selectorStart = 0;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '}') {
      depth--;
      selectorStart = i + 1;
    } else if (ch === ';' && depth === 0) {
      selectorStart = i + 1;
    } else if (ch === '{') {
      const selector = body.slice(selectorStart, i).trim();
      // `:root, [data-density='comfortable']`: a default that a nested attribute can restore.
      if (depth === 0 && selector.split(',')[0].trim() === ':root') {
        let d = 1;
        let j = i + 1;
        for (; j < body.length && d > 0; j++) {
          if (body[j] === '{') d++;
          if (body[j] === '}') d--;
        }
        for (const decl of splitTop(body.slice(i + 1, j - 1), ';')) {
          const m = decl.match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
          if (m) tokens.set(m[1], m[2].replace(/\s+/g, ' '));
        }
        i = j - 1;
        selectorStart = j;
        continue;
      }
      depth++;
      selectorStart = i + 1;
    }
  }
  return tokens;
}

function splitTop(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === sep && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim());
}

function parseHex(hex: string): RGBA {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
    a: 1,
  };
}

export class TokenResolver {
  constructor(
    private tokens: Map<string, string>,
    private theme: Theme,
    private overrides: Record<string, string> = {},
  ) {}

  has(name: string): boolean {
    return name in this.overrides || this.tokens.has(name);
  }

  raw(name: string): string {
    const v = this.overrides[name] ?? this.tokens.get(name);
    if (v === undefined) throw new Error(`Unknown token ${name}`);
    return v;
  }

  color(name: string): RGBA {
    return this.evaluate(this.raw(name));
  }

  evaluate(expr: string): RGBA {
    const e = expr.trim();
    if (e.startsWith('#')) return parseHex(e);
    if (e === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    const fn = e.match(/^([\w-]+)\(([\s\S]*)\)$/);
    if (!fn) throw new Error(`Cannot evaluate "${e}"`);
    const [, name, inner] = fn;
    const args = splitTop(inner, ',');
    switch (name) {
      case 'var':
        if (!this.has(args[0]) && args.length > 1) return this.evaluate(args.slice(1).join(','));
        return this.evaluate(this.raw(args[0]));
      case 'light-dark':
        return this.evaluate(this.theme === 'light' ? args[0] : args[1]);
      case 'color-mix': {
        if (args[0] !== 'in srgb') throw new Error(`Unsupported colour space ${args[0]}`);
        const parse = (a: string) => {
          const m = a.match(/^([\s\S]+?)\s+([\d.]+)%$/);
          return m ? { c: this.evaluate(m[1]), p: Number(m[2]) / 100 } : { c: this.evaluate(a) };
        };
        const a = parse(args[1]);
        const b = parse(args[2]);
        const pa = a.p ?? (b.p !== undefined ? 1 - b.p : 0.5);
        const pb = 1 - pa;
        return {
          r: a.c.r * pa + b.c.r * pb,
          g: a.c.g * pa + b.c.g * pb,
          b: a.c.b * pa + b.c.b * pb,
          a: 1,
        };
      }
      case 'rgb': {
        const [rgb, alpha] = inner.split('/');
        const [r, g, b] = rgb.trim().split(/\s+/).map(Number);
        const a = alpha
          ? Number(alpha.trim().replace('%', '')) / (alpha.includes('%') ? 100 : 1)
          : 1;
        return { r, g, b, a };
      }
      default:
        throw new Error(`Unsupported function ${name}()`);
    }
  }
}

function luminance({ r, g, b }: RGBA): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a: RGBA, b: RGBA): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
