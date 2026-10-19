import { beforeEach, describe, expect, it, vi } from 'vitest';

const root = document.documentElement;

async function load() {
  vi.resetModules();
  return import('../../src/js/stage');
}

beforeEach(() => {
  sessionStorage.clear();
  delete root.dataset.gsStage;
  delete root.dataset.gsFeedbackUrl;
  document.body.innerHTML = `
    <main>
      <span data-gs-stage-badge></span>
      <a data-gs-feedback-link>Feedback</a>
    </main>
    <div data-gs-stage-banner></div>`;
});

describe('normaliseStage', () => {
  it.each([
    ['beta', 'beta'],
    ['BETA', 'beta'],
    [' early_access ', 'early-access'],
    ['early access', 'early-access'],
    ['preview', 'preview'],
    ['alpha', 'alpha'],
    ['', 'stable'],
    [undefined, 'stable'],
    ['gamma', 'stable'],
  ])('%s → %s', async (input, expected) => {
    const { normaliseStage } = await load();
    expect(normaliseStage(input)).toBe(expected);
  });
});

describe('renderStage', () => {
  it.each([
    ['alpha', 'Alpha'],
    ['beta', 'Beta'],
    ['early-access', 'Early access'],
    ['preview', 'Preview'],
  ])('%s renders the "%s" badge and banner', async (stage, label) => {
    root.dataset.gsStage = stage;
    const { renderStage } = await load();
    renderStage();
    const badge = document.querySelector<HTMLElement>('[data-gs-stage-badge]')!;
    expect(badge.hidden).toBe(false);
    expect(badge.textContent).toBe(label);
    expect(badge.className).toBe(`gs-stage-badge gs-stage-badge--${stage}`);
    const banner = document.querySelector<HTMLElement>('[data-gs-stage-banner]')!;
    expect(banner.hidden).toBe(false);
    expect(banner.getAttribute('role')).toBe('region');
    expect(banner.textContent).toContain(label);
  });

  it('stable renders no badge, banner or feedback link', async () => {
    root.dataset.gsStage = 'stable';
    root.dataset.gsFeedbackUrl = 'https://example.com/feedback';
    const { renderStage } = await load();
    renderStage();
    expect(document.querySelector<HTMLElement>('[data-gs-stage-badge]')!.hidden).toBe(true);
    expect(document.querySelector<HTMLElement>('[data-gs-stage-badge]')!.textContent).toBe('');
    expect(document.querySelector<HTMLElement>('[data-gs-stage-banner]')!.hidden).toBe(true);
    expect(document.querySelector<HTMLElement>('[data-gs-feedback-link]')!.hidden).toBe(true);
  });

  it('missing data-gs-stage is stable', async () => {
    const { getStage } = await load();
    expect(getStage()).toBe('stable');
  });

  it('uses the configured feedback URL and hides the link when none is set', async () => {
    root.dataset.gsStage = 'beta';
    const { renderStage } = await load();
    renderStage();
    expect(document.querySelector<HTMLElement>('[data-gs-feedback-link]')!.hidden).toBe(true);
    expect(document.querySelector('.gs-banner__link')).toBeNull();

    root.dataset.gsFeedbackUrl = 'https://example.com/feedback';
    renderStage();
    const link = document.querySelector<HTMLAnchorElement>('[data-gs-feedback-link]')!;
    expect(link.hidden).toBe(false);
    expect(link.getAttribute('href')).toBe('https://example.com/feedback');
    expect(document.querySelector('.gs-banner__link')!.getAttribute('href')).toBe(
      'https://example.com/feedback',
    );
  });

  it('rejects javascript: feedback URLs', async () => {
    root.dataset.gsStage = 'beta';
    root.dataset.gsFeedbackUrl = 'javascript:alert(1)';
    const { renderStage } = await load();
    renderStage();
    expect(document.querySelector<HTMLElement>('[data-gs-feedback-link]')!.hidden).toBe(true);
  });

  it('banner dismissal persists for the session', async () => {
    root.dataset.gsStage = 'beta';
    const { renderStage } = await load();
    renderStage();
    const banner = document.querySelector<HTMLElement>('[data-gs-stage-banner]')!;
    banner.querySelector<HTMLButtonElement>('[data-gs-dismiss]')!.click();
    expect(banner.hidden).toBe(true);
    expect(sessionStorage.getItem('gs-dismissed:stage-beta')).toBe('1');
    expect(document.activeElement?.tagName).toBe('MAIN');

    // Simulate a reload.
    document.body.innerHTML = '<div data-gs-stage-banner></div>';
    const again = await load();
    again.renderStage();
    expect(document.querySelector<HTMLElement>('[data-gs-stage-banner]')!.hidden).toBe(true);
  });

  it('a new stage shows the banner again', async () => {
    sessionStorage.setItem('gs-dismissed:stage-alpha', '1');
    root.dataset.gsStage = 'beta';
    const { renderStage } = await load();
    renderStage();
    expect(document.querySelector<HTMLElement>('[data-gs-stage-banner]')!.hidden).toBe(false);
  });
});
