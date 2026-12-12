// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  feedbackUrlFromEnv,
  headTags,
  htmlAttributes,
  logoHTML,
  stageBadgeHTML,
  stageFromEnv,
  themeInit,
  themeToggleHTML,
} from '@gracesoft-dev/facade/server';

describe('@gracesoft-dev/facade/server', () => {
  it('reads GRACESOFT_STAGE', () => {
    expect(stageFromEnv({ GRACESOFT_STAGE: 'beta' })).toBe('beta');
    expect(stageFromEnv({ GRACESOFT_STAGE: 'Early_Access' })).toBe('early-access');
    expect(stageFromEnv({})).toBe('stable');
    expect(stageFromEnv({ GRACESOFT_STAGE: 'nope' })).toBe('stable');
  });

  it('reads GRACESOFT_FEEDBACK_URL safely', () => {
    expect(feedbackUrlFromEnv({ GRACESOFT_FEEDBACK_URL: 'https://x.dev/f' })).toBe(
      'https://x.dev/f',
    );
    expect(feedbackUrlFromEnv({ GRACESOFT_FEEDBACK_URL: 'javascript:alert(1)' })).toBeNull();
  });

  it('renders <html> attributes, nothing for stable', () => {
    expect(htmlAttributes({ env: { GRACESOFT_STAGE: 'preview' } })).toBe(
      ' data-gs-stage="preview"',
    );
    expect(htmlAttributes({ stage: 'beta', feedbackUrl: 'https://x.dev/f?a=1&b="2"' })).toBe(
      ' data-gs-stage="beta" data-gs-feedback-url="https://x.dev/f?a=1&amp;b=&quot;2&quot;"',
    );
    expect(htmlAttributes({ env: {} })).toBe('');
  });

  it('puts the register, density and old theme keys on <html>', () => {
    expect(
      htmlAttributes({
        env: {},
        register: 'quiet',
        density: 'compact',
        legacyThemeKeys: ['a', 'b'],
      }),
    ).toBe(' data-register="quiet" data-density="compact" data-gs-theme-keys="a b"');
    expect(() => htmlAttributes({ env: {}, register: 'loud' as never })).toThrow(
      /Unknown register/,
    );
  });

  it('renders head tags with the theme script first, nonce applied and og:image = og.png', () => {
    const html = headTags({ nonce: 'abc', url: 'https://app.gracesoft.dev/page', title: 'T' });
    const first = html.split('\n')[0];
    expect(first).toBe(`<script nonce="abc">${themeInit().script}</script>`);
    expect(html).toContain('<link rel="icon" href="/favicon.ico" sizes="48x48">');
    expect(html).toContain('<link rel="manifest" href="/site.webmanifest">');
    expect(html).toContain(
      '<meta property="og:image" content="https://app.gracesoft.dev/brand/og.png">',
    );
    expect(headTags({ base: '/app' })).toContain('href="/app/apple-touch-icon.png"');
  });

  it('renders a theme-color pair, one per scheme', () => {
    const html = headTags({ themeColor: '#123456', themeColorDark: '#0a0a0a' });
    expect(html).toContain(
      '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#123456" data-gs-scheme="light">',
    );
    expect(html).toContain(
      '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" data-gs-scheme="dark">',
    );
    expect(headTags()).toContain('content="#372aac" data-gs-scheme="light"');
    expect(headTags()).toContain('content="#221d18" data-gs-scheme="dark"');
  });

  it('preloads the body face only when fontsUrl is set', () => {
    expect(headTags()).not.toContain('rel="preload"');
    const tags = headTags({ fontsUrl: '/assets/fonts' }).split('\n');
    expect(tags[1]).toBe(
      '<link rel="preload" href="/assets/fonts/montserrat-latin-normal.woff2" as="font" type="font/woff2" crossorigin>',
    );
  });

  it('renders a no-flash logo pair only when the .dark file exists', () => {
    const dir = mkdtempSync(join(tmpdir(), 'facade-brand-'));
    try {
      expect(logoHTML({ alt: 'GraceSoft', brandDir: dir })).toBe(
        '<img class="gs-logo gs-logo--logo" src="/brand/logo.svg" alt="GraceSoft" data-gs-logo data-gs-logo-dark="none">',
      );
      writeFileSync(join(dir, 'wordmark.dark.svg'), '<svg/>');
      const pair = logoHTML({ kind: 'wordmark', alt: 'G "S"', brandDir: dir });
      expect(pair).toContain(
        'gs-logo-swap__light" src="/brand/wordmark.svg" alt="G &quot;S&quot;"',
      );
      expect(pair).toContain('gs-logo-swap__dark" src="/brand/wordmark.dark.svg"');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('renders the stage badge and theme toggle', () => {
    expect(stageBadgeHTML('beta')).toBe(
      '<span class="gs-stage-badge gs-stage-badge--beta" data-gs-stage-badge>Beta</span>',
    );
    expect(stageBadgeHTML('stable')).toBe('');
    const toggle = themeToggleHTML();
    expect(toggle).toContain('data-gs-theme-toggle');
    expect(toggle.match(/gs-theme-toggle__icon--/g)).toHaveLength(3);
  });
});
