import { initBanners } from './banner';
import {
  normaliseStage,
  safeFeedbackUrl,
  STAGE_LABELS,
  STAGE_MESSAGES,
  type Stage,
} from './stages';

export { STAGES, STAGE_LABELS, normaliseStage, type Stage } from './stages';

/** The product stage from <html data-gs-stage>. Missing or unknown → stable. */
export function getStage(): Stage {
  return normaliseStage(document.documentElement.dataset.gsStage);
}

/** The feedback URL from <html data-gs-feedback-url>, if set and safe. */
export function getFeedbackUrl(): string | null {
  return safeFeedbackUrl(document.documentElement.dataset.gsFeedbackUrl);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

const CLOSE_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

/**
 * Render stage UI into slots. Slots are filled only if empty, so server-rendered markup wins.
 *  - `[data-gs-stage-badge]`  → "Beta" badge (hidden when stable)
 *  - `[data-gs-stage-banner]` → dismissible banner with message + feedback link (hidden when stable)
 *  - `[data-gs-feedback-link]` → href set to the feedback URL (hidden when none, or when stable)
 */
export function renderStage(stage: Stage = getStage(), feedbackUrl = getFeedbackUrl()): void {
  const stable = stage === 'stable';

  document.querySelectorAll<HTMLElement>('[data-gs-stage-badge]').forEach((slot) => {
    slot.hidden = stable;
    slot.className = stable ? '' : `gs-stage-badge gs-stage-badge--${stage}`;
    slot.textContent = STAGE_LABELS[stage];
    if (!stable) slot.setAttribute('title', `${STAGE_LABELS[stage]} release`);
  });

  document.querySelectorAll<HTMLAnchorElement>('[data-gs-feedback-link]').forEach((link) => {
    const show = !stable && !!feedbackUrl;
    link.hidden = !show;
    if (show) link.href = feedbackUrl!;
  });

  document.querySelectorAll<HTMLElement>('[data-gs-stage-banner]').forEach((slot) => {
    slot.hidden = stable;
    if (stable) return;
    slot.classList.add('gs-banner', 'gs-banner--stage', `gs-banner--${stage}`);
    slot.setAttribute('role', 'region');
    slot.setAttribute('aria-label', `${STAGE_LABELS[stage]} notice`);
    slot.dataset.gsDismissible = `stage-${stage}`;
    slot.replaceChildren();

    const body = el('p', { class: 'gs-banner__body' });
    body.append(
      el('span', { class: 'gs-stage-badge gs-stage-badge--' + stage }, STAGE_LABELS[stage]),
    );
    body.append(' ', STAGE_MESSAGES[stage]);
    if (feedbackUrl) {
      body.append(' ');
      body.append(el('a', { class: 'gs-banner__link', href: feedbackUrl }, 'Send feedback'));
    }
    const close = el('button', {
      type: 'button',
      class: 'gs-banner__close',
      'data-gs-dismiss': '',
      'aria-label': 'Dismiss notice',
    });
    close.innerHTML = CLOSE_ICON;
    slot.append(body, close);
  });

  initBanners();
}

export function initStage(): void {
  renderStage();
}
