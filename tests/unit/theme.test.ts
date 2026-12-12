import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type MQListener = (e: { matches: boolean }) => void;

let osDark = false;
let mqListeners: MQListener[] = [];

function mockMatchMedia() {
  mqListeners = [];
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    get matches() {
      return query.includes('dark') ? osDark : false;
    },
    media: query,
    addEventListener: (_: string, cb: MQListener) => mqListeners.push(cb),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function setOsDark(value: boolean) {
  osDark = value;
  mqListeners.forEach((cb) => cb({ matches: value }));
}

async function loadTheme() {
  vi.resetModules();
  return import('../../src/js/theme');
}

const root = document.documentElement;

beforeEach(() => {
  osDark = false;
  mockMatchMedia();
  localStorage.clear();
  root.removeAttribute('data-theme');
  root.removeAttribute('data-gs-theme-choice');
  document.body.innerHTML = `
    <button data-gs-theme-toggle></button>
    <button data-gs-theme-set="light"></button>
    <button data-gs-theme-set="dark"></button>
    <button data-gs-theme-set="system"></button>`;
});

afterEach(() => vi.restoreAllMocks());

describe('theme-init (inline head script)', () => {
  // theme-init is a classic script (not a module); run its source as-is. It contains no TS syntax.
  const source = readFileSync(resolve(import.meta.dirname, '../../src/js/theme-init.ts'), 'utf8');
  const run = async () => new Function(source)();

  it.each([
    ['light', false, 'light'],
    ['dark', false, 'dark'],
    [null, true, 'dark'],
    [null, false, 'light'],
  ])('stored=%s osDark=%s → %s', async (stored, dark, expected) => {
    if (stored) localStorage.setItem('gs-theme', stored);
    osDark = dark;
    await run();
    expect(root.dataset.theme).toBe(expected);
    expect(root.dataset.gsThemeChoice).toBe(stored ?? 'system');
  });

  it('ignores invalid stored values', async () => {
    localStorage.setItem('gs-theme', 'purple');
    await run();
    expect(root.dataset.gsThemeChoice).toBe('system');
  });

  it('falls back to system when localStorage throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    osDark = true;
    await expect(run()).resolves.toBeUndefined();
    expect(root.dataset.theme).toBe('dark');
    expect(root.dataset.gsThemeChoice).toBe('system');
  });
});

describe('theme.ts', () => {
  it('defaults to system and resolves against the OS', async () => {
    const t = await loadTheme();
    expect(t.getThemeChoice()).toBe('system');
    osDark = true;
    expect(t.resolveTheme()).toBe('dark');
  });

  it('persists explicit choices under gs-theme and clears it for system', async () => {
    const t = await loadTheme();
    t.setTheme('dark');
    expect(localStorage.getItem('gs-theme')).toBe('dark');
    expect(root.dataset.theme).toBe('dark');
    t.setTheme('system');
    expect(localStorage.getItem('gs-theme')).toBeNull();
    expect(root.dataset.gsThemeChoice).toBe('system');
  });

  it('cycles Light → Dark → System → Light', async () => {
    const t = await loadTheme();
    t.setTheme('light');
    expect(t.cycleTheme()).toBe('dark');
    expect(t.cycleTheme()).toBe('system');
    expect(t.cycleTheme()).toBe('light');
  });

  it('rejects unknown choices', async () => {
    const t = await loadTheme();
    expect(() => t.setTheme('sepia' as never)).toThrow(TypeError);
  });

  it('dispatches gs:themechange', async () => {
    const t = await loadTheme();
    const handler = vi.fn();
    document.addEventListener(t.THEME_EVENT, handler);
    t.setTheme('dark');
    expect(handler.mock.calls[0][0].detail).toEqual({ choice: 'dark', theme: 'dark' });
    document.removeEventListener(t.THEME_EVENT, handler);
  });

  it('wires toggles: click cycles and the accessible name reflects state', async () => {
    const t = await loadTheme();
    t.setTheme('light');
    t.initTheme();
    const toggle = document.querySelector<HTMLButtonElement>('[data-gs-theme-toggle]')!;
    expect(toggle.getAttribute('aria-label')).toBe('Theme: Light. Switch to dark.');
    toggle.click();
    expect(root.dataset.theme).toBe('dark');
    expect(toggle.getAttribute('aria-label')).toBe('Theme: Dark. Switch to system.');
    toggle.click();
    expect(toggle.getAttribute('aria-label')).toBe('Theme: System (light). Switch to light.');
  });

  it('wires [data-gs-theme-set] buttons with aria-pressed', async () => {
    const t = await loadTheme();
    t.initTheme();
    document.querySelector<HTMLButtonElement>('[data-gs-theme-set="dark"]')!.click();
    expect(root.dataset.theme).toBe('dark');
    const pressed = [...document.querySelectorAll('[data-gs-theme-set]')].map((b) =>
      b.getAttribute('aria-pressed'),
    );
    expect(pressed).toEqual(['false', 'true', 'false']);
  });

  it('follows OS changes live in system mode only', async () => {
    const t = await loadTheme();
    t.initTheme();
    setOsDark(true);
    expect(root.dataset.theme).toBe('dark');
    t.setTheme('light');
    setOsDark(false);
    setOsDark(true);
    expect(root.dataset.theme).toBe('light');
  });

  it('syncs across tabs via the storage event', async () => {
    const t = await loadTheme();
    t.initTheme();
    localStorage.setItem('gs-theme', 'dark');
    window.dispatchEvent(new StorageEvent('storage', { key: 'gs-theme', newValue: 'dark' }));
    expect(root.dataset.theme).toBe('dark');
    expect(root.dataset.gsThemeChoice).toBe('dark');
  });

  it('keeps working in memory when localStorage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const t = await loadTheme();
    expect(t.getThemeChoice()).toBe('system');
    expect(() => t.setTheme('dark')).not.toThrow();
    expect(t.getThemeChoice()).toBe('dark');
    expect(root.dataset.theme).toBe('dark');
  });

  it('announces the new theme in a polite live region', async () => {
    vi.useFakeTimers();
    const t = await loadTheme();
    t.setTheme('dark');
    vi.runAllTimers();
    const region = document.querySelector('[data-gs-announcer]')!;
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.textContent).toBe('Theme: Dark');
    vi.useRealTimers();
  });
});

describe('2.x theme (V2-M8)', () => {
  const source = readFileSync(resolve(import.meta.dirname, '../../src/js/theme-init.ts'), 'utf8');

  it('theme-init moves a static "facade:theme" choice to gs-theme once', () => {
    localStorage.setItem('facade:theme', 'dark');
    new Function(source)();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('gs-theme')).toBe('dark');
    expect(localStorage.getItem('facade:theme')).toBeNull();
  });

  it('moves a choice from the keys listed on <html>, in both scripts', async () => {
    root.dataset.gsThemeKeys = 'mode gracesoft-theme';
    try {
      for (const run of [
        async () => new Function(source)(),
        async () => void (await loadTheme()).getThemeChoice(),
      ]) {
        localStorage.clear();
        localStorage.setItem('mode', 'sepia');
        localStorage.setItem('gracesoft-theme', 'dark');
        await run();
        expect(localStorage.getItem('gs-theme')).toBe('dark');
        expect(localStorage.length).toBe(1);
      }
    } finally {
      delete root.dataset.gsThemeKeys;
    }
  });

  it('gs-theme wins over a leftover facade:theme', async () => {
    localStorage.setItem('gs-theme', 'light');
    localStorage.setItem('facade:theme', 'dark');
    new Function(source)();
    expect(root.getAttribute('data-theme')).toBe('light');
    const { getThemeChoice } = await loadTheme();
    expect(getThemeChoice()).toBe('light');
  });

  it('theme.ts reads the legacy key too', async () => {
    localStorage.setItem('facade:theme', 'dark');
    const { getThemeChoice } = await loadTheme();
    expect(getThemeChoice()).toBe('dark');
    expect(localStorage.getItem('gs-theme')).toBe('dark');
  });

  it('fires facade:theme-change alongside gs:themechange', async () => {
    const { setTheme } = await loadTheme();
    const v1 = vi.fn();
    const v2 = vi.fn();
    document.addEventListener('gs:themechange', v1, { once: true });
    document.addEventListener('facade:theme-change', v2, { once: true });
    setTheme('dark');
    expect((v2.mock.calls[0][0] as CustomEvent).detail).toEqual({ choice: 'dark', theme: 'dark' });
    expect((v1.mock.calls[0][0] as CustomEvent).detail).toEqual({ choice: 'dark', theme: 'dark' });
  });

  it('points the theme-color pair at an explicit choice, and back to the OS for system', async () => {
    document.head.innerHTML = `
      <meta name="theme-color" media="(prefers-color-scheme: light)" content="#372aac" data-gs-scheme="light">
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000000" data-gs-scheme="dark">`;
    const media = () =>
      [...document.querySelectorAll<HTMLMetaElement>('meta[data-gs-scheme]')].map((m) => m.media);
    const { setTheme } = await loadTheme();
    setTheme('dark');
    expect(media()).toEqual(['not all', 'all']);
    setTheme('light');
    expect(media()).toEqual(['all', 'not all']);
    setTheme('system');
    expect(media()).toEqual(['(prefers-color-scheme: light)', '(prefers-color-scheme: dark)']);
    document.head.innerHTML = '';
  });
});

describe('theme-init.json', () => {
  it('publishes a SHA-256 hash that matches the shipped theme-init.js', async () => {
    const { createHash } = await import('node:crypto');
    const dist = resolve(import.meta.dirname, '../../dist');
    const script = readFileSync(resolve(dist, 'theme-init.js'), 'utf8');
    const meta = JSON.parse(readFileSync(resolve(dist, 'theme-init.json'), 'utf8'));
    const hash = createHash('sha256').update(script, 'utf8').digest('base64');
    expect(meta.sha256).toBe(hash);
    expect(meta.script).toBe(script);
    expect(meta.csp).toBe(`'sha256-${hash}'`);
    // Classic inline script: no module syntax.
    expect(script).not.toMatch(/\b(import|export)\b/);
  });
});
