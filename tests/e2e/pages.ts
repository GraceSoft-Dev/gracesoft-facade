import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Every playground page; written by scripts/playground-assets.mjs before the server starts. */
export function playgroundPages(): string[] {
  try {
    return JSON.parse(
      readFileSync(resolve(import.meta.dirname, '../../playground/pages.json'), 'utf8'),
    );
  } catch {
    // Test collection runs before the web server builds pages.json; fall back to the known list.
    const sections = [
      'typography',
      'buttons',
      'forms',
      'cards',
      'badges',
      'alerts',
      'dialog',
      'table',
      'empty',
      'pricing',
      'navigation',
      'accordion',
      'wayfinding',
      'overlays',
      'groups',
      'progress',
      'kanban',
      'paper',
      'reading',
    ];
    return [
      '/playground/',
      '/playground/components/',
      ...sections.map((s) => `/playground/components/${s}.html`),
      '/playground/theme.html',
      '/playground/brand.html',
      ...['product', 'workspace', 'pricing', 'account'].map((s) => `/playground/brand/${s}.html`),
      '/playground/tokens-only.html',
      '/playground/guide/',
      '/playground/reports/lighthouse-mobile.html',
      '/playground/reports/lighthouse-desktop.html',
    ];
  }
}

export const slug = (path: string) =>
  path
    .replace(/^\/playground\/?/, '')
    .replace(/\.html$/, '')
    .replace(/\/$/, '')
    .replace(/\//g, '-') || 'index';
