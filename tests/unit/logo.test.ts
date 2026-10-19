import { beforeEach, describe, expect, it, vi } from 'vitest';

async function load() {
  vi.resetModules();
  return import('../../src/js/logo');
}

beforeEach(() => {
  document.documentElement.dataset.theme = 'light';
  document.body.innerHTML = `
    <img id="a" data-gs-logo src="/brand/logo.svg" alt="X">
    <img id="b" data-gs-logo src="/brand/wordmark.svg?v=2" alt="X">
    <img id="c" data-gs-logo src="/brand/logo.svg" data-gs-logo-dark="none" alt="X">
    <img id="d" data-gs-logo src="/brand/logo.svg" data-gs-logo-dark="/custom/dark.svg" alt="X">`;
});

const src = (id: string) => document.getElementById(id)!.getAttribute('src');

describe('logo dark variants', () => {
  it('derives the .dark filename', async () => {
    const { darkVariant } = await load();
    expect(darkVariant('/brand/logo.svg')).toBe('/brand/logo.dark.svg');
    expect(darkVariant('/brand/wordmark.svg?v=2')).toBe('/brand/wordmark.dark.svg?v=2');
    expect(darkVariant('logo.png')).toBe('logo.dark.png');
  });

  it('swaps to the dark variant in dark mode and back', async () => {
    const { updateLogos } = await load();
    updateLogos('dark');
    expect(src('a')).toBe('/brand/logo.dark.svg');
    expect(src('b')).toBe('/brand/wordmark.dark.svg?v=2');
    expect(src('c')).toBe('/brand/logo.svg');
    expect(src('d')).toBe('/custom/dark.svg');
    updateLogos('light');
    expect(src('a')).toBe('/brand/logo.svg');
    expect(src('d')).toBe('/brand/logo.svg');
  });

  it('falls back to the light asset when the dark file is missing, and stops retrying', async () => {
    const { updateLogos } = await load();
    updateLogos('dark');
    const img = document.getElementById('a')!;
    img.dispatchEvent(new Event('error'));
    expect(src('a')).toBe('/brand/logo.svg');
    updateLogos('light');
    updateLogos('dark');
    expect(src('a')).toBe('/brand/logo.svg');
  });

  it('follows gs:themechange', async () => {
    const { initLogos } = await load();
    initLogos();
    document.dispatchEvent(
      new CustomEvent('gs:themechange', { detail: { choice: 'dark', theme: 'dark' } }),
    );
    expect(src('a')).toBe('/brand/logo.dark.svg');
  });
});
