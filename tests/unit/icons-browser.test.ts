import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createIcon, iconHTML, renderIcons } from '../../src/js/icons';

beforeEach(() => {
  delete document.documentElement.dataset.gsIcons;
  document.body.innerHTML = '';
});

describe('icons in the browser', () => {
  it('upgrades data-gs-icon placeholders to sprite <use> icons, keeping classes', () => {
    document.body.innerHTML = `<button><i data-gs-icon="lucide:house" class="gs-icon--lg"></i> Home</button>`;
    renderIcons();
    const svg = document.querySelector('svg')!;
    expect(svg.getAttribute('class')).toBe('gs-icon gs-icon--lg');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.querySelector('use')!.getAttribute('href')).toBe('/icons/lucide.svg#house');
    expect(document.querySelector('[data-gs-icon]')).toBeNull();
  });

  it('uses <html data-gs-icons> as the sprite base and labels when asked', () => {
    document.documentElement.dataset.gsIcons = '/assets/icons';
    const svg = createIcon('ph-duotone:sparkle', { label: 'New' });
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('New');
    expect(svg.querySelector('use')!.getAttribute('href')).toBe(
      '/assets/icons/ph-duotone.svg#sparkle',
    );
  });

  it('leaves invalid names in place and warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = `<i data-gs-icon="fa:house"></i>`;
    renderIcons();
    expect(document.querySelector('[data-gs-icon]')).not.toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('iconHTML escapes labels and classes', () => {
    expect(iconHTML('lucide:user', { label: '<b>', class: 'x"y' })).toBe(
      '<svg class="gs-icon x&quot;y" data-icon="lucide:user" role="img" aria-label="&lt;b&gt;"><use href="/icons/lucide.svg#user"></use></svg>',
    );
  });
});
