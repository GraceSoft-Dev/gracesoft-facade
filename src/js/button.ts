import { announce } from './announce';

let initialised = false;

/**
 * Put a button into (or out of) its loading state: shows a spinner, blocks repeat clicks
 * (it stays focusable, unlike `disabled`) and announces the change to screen readers.
 */
export function setButtonLoading(
  button: HTMLElement,
  loading: boolean,
  options: { label?: string; doneLabel?: string } = {},
): void {
  if (loading) {
    button.setAttribute('aria-busy', 'true');
    button.setAttribute('aria-disabled', 'true');
    announce(options.label ?? 'Loading…');
  } else {
    button.removeAttribute('aria-busy');
    button.removeAttribute('aria-disabled');
    if (options.doneLabel) announce(options.doneLabel);
  }
}

/**
 * - Blocks clicks on `.gs-btn[aria-disabled="true"]` / `[aria-busy="true"]` (capture phase).
 * - `<form data-gs-loading>`: on submit, puts the submitter into the loading state and blocks
 *   double submission.
 */
export function initButtons(): void {
  if (initialised) return;
  initialised = true;

  document.addEventListener(
    'click',
    (event) => {
      const btn = (event.target as Element | null)?.closest(
        '.gs-btn[aria-disabled="true"], .gs-btn[aria-busy="true"]',
      );
      if (btn) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );

  // Capture phase: runs before the app's own submit handlers, so a repeat submit never reaches them.
  // If the app cancels the submit (e.g. client-side validation), it calls resetFormLoading(form).
  document.addEventListener(
    'submit',
    (event) => {
      const form = event.target as HTMLFormElement;
      if (!form.matches('form[data-gs-loading]')) return;
      if (form.dataset.gsSubmitting === 'true') {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      form.dataset.gsSubmitting = 'true';
      const submitter =
        (event as SubmitEvent).submitter ??
        form.querySelector<HTMLElement>('button[type="submit"], button:not([type])');
      if (submitter) setButtonLoading(submitter as HTMLElement, true);
    },
    true,
  );
}

/** Re-enable a `data-gs-loading` form after an async submit finishes. */
export function resetFormLoading(form: HTMLFormElement): void {
  delete form.dataset.gsSubmitting;
  form
    .querySelectorAll<HTMLElement>('[aria-busy="true"]')
    .forEach((b) => setButtonLoading(b, false));
}
