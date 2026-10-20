// Toasts: announced through a polite live region; never take focus.
export type ToastVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral' | 'brand';

export interface ToastOptions {
  variant?: ToastVariant;
  title?: string;
  /** Milliseconds before auto-dismiss. 0 keeps it until closed. Default 5000. */
  duration?: number;
}

const ICONS: Record<ToastVariant, string> = {
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  success: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  warning:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  danger: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  neutral: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  // Lucide "sparkles"
  brand:
    '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
};

const svg = (paths: string, cls: string) =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

function region(): HTMLElement {
  let el = document.querySelector<HTMLElement>('.gs-toast-region');
  if (!el) {
    el = document.createElement('div');
    el.className = 'gs-toast-region';
    document.body.append(el);
  }
  // A live region must exist before content is added for it to be announced reliably.
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-relevant', 'additions');
  return el;
}

/** Show a toast. Returns a function that dismisses it. */
export function toast(message: string, options: ToastOptions = {}): () => void {
  const variant = options.variant ?? 'info';
  const duration = options.duration ?? 5000;
  const host = region();

  const el = document.createElement('div');
  el.className = `gs-alert gs-alert--${variant} gs-toast`;
  el.innerHTML = svg(ICONS[variant], 'gs-alert__icon');

  const content = document.createElement('div');
  content.className = 'gs-alert__content';
  if (options.title) {
    const title = document.createElement('p');
    title.className = 'gs-alert__title';
    title.textContent = options.title;
    content.append(title);
  }
  const body = document.createElement('p');
  body.className = 'gs-alert__body';
  body.textContent = message;
  content.append(body);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'gs-alert__close';
  close.setAttribute('aria-label', 'Dismiss notification');
  close.innerHTML = svg('<path d="M18 6 6 18M6 6l12 12"/>', '');

  el.append(content, close);

  let timer: ReturnType<typeof setTimeout> | undefined;
  const dismiss = () => {
    clearTimeout(timer);
    if (!el.isConnected) return;
    el.setAttribute('data-leaving', '');
    setTimeout(() => el.remove(), 150);
  };
  const schedule = () => {
    if (duration > 0) timer = setTimeout(dismiss, duration);
  };
  close.addEventListener('click', dismiss);
  // Pause while the user is reading or interacting.
  el.addEventListener('mouseenter', () => clearTimeout(timer));
  el.addEventListener('mouseleave', schedule);
  el.addEventListener('focusin', () => clearTimeout(timer));
  el.addEventListener('focusout', schedule);

  host.append(el);
  schedule();
  return dismiss;
}
