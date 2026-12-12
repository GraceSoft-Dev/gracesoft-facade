import { announce } from './announce';

export type ThemeChoice = 'light' | 'dark' | 'system';
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'gs-theme';
export const THEME_EVENT = 'gs:themechange';
/** 2.x name for the same event; both fire for the whole 2.x line. */
export const THEME_CHANGE_EVENT = 'facade:theme-change';
/** Key the static site used; read once and moved to THEME_STORAGE_KEY. */
export const LEGACY_THEME_STORAGE_KEY = 'facade:theme';

const ORDER: ThemeChoice[] = ['light', 'dark', 'system'];
const LABELS: Record<ThemeChoice, string> = { light: 'Light', dark: 'Dark', system: 'System' };

// Used when localStorage is unavailable (private mode, blocked cookies, sandboxed iframes).
let memoryChoice: ThemeChoice = 'system';
let initialised = false;

const isChoice = (v: unknown): v is ThemeChoice => v === 'light' || v === 'dark' || v === 'system';

/** Keys to move a saved choice from: static's, then <html data-gs-theme-keys="my-old-theme">. */
const legacyKeys = (): string[] =>
  `${LEGACY_THEME_STORAGE_KEY} ${document.documentElement.dataset.gsThemeKeys ?? ''}`
    .trim()
    .split(/\s+/);

function readStored(): ThemeChoice {
  try {
    let v = localStorage.getItem(THEME_STORAGE_KEY);
    if (v === null) {
      for (const key of legacyKeys()) {
        const old = localStorage.getItem(key);
        if (v === null && (old === 'light' || old === 'dark')) v = old;
        localStorage.removeItem(key);
      }
      if (v !== null) localStorage.setItem(THEME_STORAGE_KEY, v);
    }
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return memoryChoice;
  }
}

function writeStored(choice: ThemeChoice): void {
  memoryChoice = choice;
  try {
    if (choice === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Storage blocked: the choice lives for this page only.
  }
}

function prefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
}

/** The user's choice: light, dark or system. */
export function getThemeChoice(): ThemeChoice {
  return readStored();
}

/** The theme actually in effect (system resolved against the OS). */
export function resolveTheme(choice: ThemeChoice = getThemeChoice()): Theme {
  return choice === 'system' ? (prefersDark() ? 'dark' : 'light') : choice;
}

function nextChoice(choice: ThemeChoice): ThemeChoice {
  return ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
}

function updateControls(choice: ThemeChoice): void {
  const theme = resolveTheme(choice);
  document.querySelectorAll<HTMLElement>('[data-gs-theme-toggle]').forEach((btn) => {
    const label =
      choice === 'system'
        ? `Theme: System (${LABELS[theme].toLowerCase()}). Switch to ${LABELS[nextChoice(choice)].toLowerCase()}.`
        : `Theme: ${LABELS[choice]}. Switch to ${LABELS[nextChoice(choice)].toLowerCase()}.`;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  });
  document.querySelectorAll<HTMLElement>('[data-gs-theme-set]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.gsThemeSet === choice));
  });
}

/**
 * The browser UI follows an explicit choice, not just the OS: the per-scheme theme-color metas
 * (from headTags / <x-gs::head>) get media "all" / "not all" for light or dark, and their
 * prefers-color-scheme queries back for system.
 */
function syncThemeColor(choice: ThemeChoice, theme: Theme): void {
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"][data-gs-scheme]')
    .forEach((meta) => {
      const scheme = meta.dataset.gsScheme;
      meta.media =
        choice === 'system'
          ? `(prefers-color-scheme: ${scheme})`
          : scheme === theme
            ? 'all'
            : 'not all';
    });
}

/** Apply a choice to <html> and every theme control, without persisting it. */
export function applyTheme(choice: ThemeChoice = getThemeChoice()): Theme {
  const theme = resolveTheme(choice);
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-gs-theme-choice', choice);
  updateControls(choice);
  syncThemeColor(choice, theme);
  const detail = { choice, theme };
  document.dispatchEvent(new CustomEvent(THEME_EVENT, { detail }));
  document.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail }));
  return theme;
}

/** Persist and apply a choice. */
export function setTheme(choice: ThemeChoice): Theme {
  if (!isChoice(choice)) throw new TypeError(`Unknown theme "${String(choice)}"`);
  writeStored(choice);
  const theme = applyTheme(choice);
  announce(
    choice === 'system'
      ? `Theme: System (${LABELS[theme].toLowerCase()})`
      : `Theme: ${LABELS[choice]}`,
  );
  return theme;
}

/** Light → Dark → System → Light. */
export function cycleTheme(): ThemeChoice {
  const next = nextChoice(getThemeChoice());
  setTheme(next);
  return next;
}

/**
 * Wire up theme controls, live OS changes and cross-tab sync. Safe to call more than once.
 *  - `[data-gs-theme-toggle]` cycles through the three states.
 *  - `[data-gs-theme-set="light|dark|system"]` sets a specific state (aria-pressed reflects it).
 */
export function initTheme(): void {
  applyTheme();
  if (initialised) return;
  initialised = true;

  document.addEventListener('click', (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>(
      '[data-gs-theme-toggle], [data-gs-theme-set]',
    );
    if (!target) return;
    const set = target.dataset.gsThemeSet;
    if (set !== undefined) {
      if (isChoice(set)) setTheme(set);
    } else cycleTheme();
  });

  if (typeof matchMedia === 'function') {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getThemeChoice() === 'system') applyTheme('system');
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) applyTheme();
  });
}
