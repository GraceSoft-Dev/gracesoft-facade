/*
 * GraceSoft Facade: Node helpers for server-rendered products (Express, SvelteKit, Astro, …).
 *   import { stageFromEnv, htmlAttributes, headTags, logoHTML } from '@gracesoft-dev/facade/server';
 * Every helper returns plain HTML strings that match the gs-* markup exactly.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normaliseStage, safeFeedbackUrl, STAGE_LABELS, type Stage } from './stages';

export { STAGES, STAGE_LABELS, STAGE_MESSAGES, normaliseStage, type Stage } from './stages';

type Env = Record<string, string | undefined>;

const escape = (s: unknown) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

/** Stage from `GRACESOFT_STAGE` (unknown/empty → stable). */
export function stageFromEnv(env: Env = process.env): Stage {
  return normaliseStage(env.GRACESOFT_STAGE);
}

/** Feedback URL from `GRACESOFT_FEEDBACK_URL` (http(s), mailto or relative only). */
export function feedbackUrlFromEnv(env: Env = process.env): string | null {
  return safeFeedbackUrl(env.GRACESOFT_FEEDBACK_URL);
}

export const REGISTERS = ['expressive', 'editorial', 'quiet'] as const;
export const DENSITIES = ['spacious', 'comfortable', 'compact'] as const;

export interface HtmlAttributeOptions {
  stage?: Stage | string;
  feedbackUrl?: string | null;
  env?: Env;
  /** The page's voice: expressive (marketing), editorial (legal, docs) or quiet (admin). */
  register?: (typeof REGISTERS)[number];
  /** How much room controls, tables and sheets get. */
  density?: (typeof DENSITIES)[number];
  /** localStorage keys an older theme switch used; a saved choice moves to "gs-theme" once. */
  legacyThemeKeys?: string[];
}

function oneOf(name: string, value: string | undefined, allowed: readonly string[]): string {
  if (!value) return '';
  if (!allowed.includes(value))
    throw new TypeError(`Unknown ${name} "${value}": use ${allowed.join(', ')}`);
  return ` data-${name}="${value}"`;
}

/**
 * Attributes for <html>: ` data-gs-stage="beta" data-register="quiet"`. Stage attributes are left
 * out when stable; with nothing to say it is an empty string.
 */
export function htmlAttributes(options: HtmlAttributeOptions = {}): string {
  const stage =
    options.stage !== undefined ? normaliseStage(options.stage) : stageFromEnv(options.env);
  const feedback =
    options.feedbackUrl !== undefined
      ? safeFeedbackUrl(options.feedbackUrl)
      : feedbackUrlFromEnv(options.env);
  const keys = (options.legacyThemeKeys ?? []).join(' ');
  return [
    stage === 'stable' ? '' : ` data-gs-stage="${stage}"`,
    stage !== 'stable' && feedback ? ` data-gs-feedback-url="${escape(feedback)}"` : '',
    oneOf('register', options.register, REGISTERS),
    oneOf('density', options.density, DENSITIES),
    keys ? ` data-gs-theme-keys="${escape(keys)}"` : '',
  ].join('');
}

const here = dirname(fileURLToPath(import.meta.url));

/** The shipped theme-init script and its CSP hash. */
export function themeInit(): { script: string; sha256: string; csp: string } {
  return JSON.parse(readFileSync(join(here, 'theme-init.json'), 'utf8'));
}

export interface HeadOptions {
  /** CSP nonce for the inline theme-init script. Omit when using the published hash. */
  nonce?: string;
  /** URL path where the favicon set and brand/ are served (default "/"). */
  base?: string;
  title?: string;
  description?: string;
  /** Canonical URL of the page, used for og:url. */
  url?: string;
  siteName?: string;
  /** Browser UI colour in light mode (default #372aac, brand purple). */
  themeColor?: string;
  /** Browser UI colour in dark mode (default #221d18, the dark desk). */
  themeColorDark?: string;
  /**
   * URL path where `dist/fonts/` is served. When set, the body face (Montserrat, Latin) is
   * preloaded so text doesn't swap late. Omit for no preload.
   */
  fontsUrl?: string;
}

/**
 * Everything Facade needs in <head>, in the right order: the pre-paint theme script first,
 * then favicons, manifest and Open Graph tags (og:image is always brand/og.png).
 */
export function headTags(options: HeadOptions = {}): string {
  const base = (options.base ?? '/').replace(/\/?$/, '/');
  const nonce = options.nonce ? ` nonce="${escape(options.nonce)}"` : '';
  const tags = [
    `<script${nonce}>${themeInit().script}</script>`,
    ...(options.fontsUrl
      ? [
          `<link rel="preload" href="${escape(options.fontsUrl.replace(/\/?$/, '/'))}montserrat-latin-normal.woff2" as="font" type="font/woff2" crossorigin>`,
        ]
      : []),
    `<link rel="icon" href="${base}favicon.ico" sizes="48x48">`,
    `<link rel="icon" href="${base}favicon-32.png" type="image/png" sizes="32x32">`,
    `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">`,
    `<link rel="manifest" href="${base}site.webmanifest">`,
    // One per scheme. theme.ts re-points their media when the user picks light or dark.
    `<meta name="theme-color" media="(prefers-color-scheme: light)" content="${escape(options.themeColor ?? '#372aac')}" data-gs-scheme="light">`,
    `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${escape(options.themeColorDark ?? '#221d18')}" data-gs-scheme="dark">`,
  ];
  if (options.title) tags.push(`<meta property="og:title" content="${escape(options.title)}">`);
  if (options.description) {
    tags.push(`<meta name="description" content="${escape(options.description)}">`);
    tags.push(`<meta property="og:description" content="${escape(options.description)}">`);
  }
  if (options.siteName)
    tags.push(`<meta property="og:site_name" content="${escape(options.siteName)}">`);
  if (options.url) tags.push(`<meta property="og:url" content="${escape(options.url)}">`);
  const og = options.url ? new URL(`${base}brand/og.png`, options.url).href : `${base}brand/og.png`;
  tags.push(
    `<meta property="og:type" content="website">`,
    `<meta property="og:image" content="${escape(og)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  );
  return tags.join('\n');
}

export interface LogoOptions {
  /** `logo` (initials mark) or `wordmark`. */
  kind?: 'logo' | 'wordmark';
  alt: string;
  /** URL path where brand files are served (default "/brand/"). */
  brandUrl?: string;
  /** Filesystem path of the brand folder, used to detect `.dark` variants. */
  brandDir?: string;
  className?: string;
}

/**
 * Server-rendered logo. When `<kind>.dark.svg` exists in brandDir, renders both images and lets
 * CSS pick by theme (no flash). Otherwise renders the light asset for both themes.
 */
export function logoHTML(options: LogoOptions): string {
  const kind = options.kind ?? 'logo';
  const url = (options.brandUrl ?? '/brand/').replace(/\/?$/, '/');
  const cls = `gs-logo gs-logo--${kind}${options.className ? ` ${escape(options.className)}` : ''}`;
  const alt = escape(options.alt);
  const hasDark = options.brandDir ? existsSync(join(options.brandDir, `${kind}.dark.svg`)) : false;
  if (!hasDark) {
    return `<img class="${cls}" src="${url}${kind}.svg" alt="${alt}" data-gs-logo data-gs-logo-dark="none">`;
  }
  return (
    `<span class="gs-logo-swap">` +
    `<img class="${cls} gs-logo-swap__light" src="${url}${kind}.svg" alt="${alt}">` +
    `<img class="${cls} gs-logo-swap__dark" src="${url}${kind}.dark.svg" alt="${alt}">` +
    `</span>`
  );
}

/** Stage badge markup (empty string when stable). */
export function stageBadgeHTML(stage: Stage | string = stageFromEnv()): string {
  const s = normaliseStage(stage);
  if (s === 'stable') return '';
  return `<span class="gs-stage-badge gs-stage-badge--${s}" data-gs-stage-badge>${STAGE_LABELS[s]}</span>`;
}

const ICONS = {
  light:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  dark: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  system: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
};

/** The 3-state theme toggle button (Lucide icons, inline SVG). */
export function themeToggleHTML(): string {
  const svg = (k: keyof typeof ICONS) =>
    `<svg class="gs-theme-toggle__icon gs-theme-toggle__icon--${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
  return `<button type="button" class="gs-theme-toggle" data-gs-theme-toggle aria-label="Theme">${svg('light')}${svg('dark')}${svg('system')}</button>`;
}
