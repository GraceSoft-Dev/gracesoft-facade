// Native <dialog> helpers. showModal() gives focus trapping, inert background and Esc-to-close;
// this adds declarative triggers, backdrop click to close and reliable focus return.
const openers = new WeakMap<HTMLDialogElement, HTMLElement>();
let initialised = false;

export function openDialog(dialog: HTMLDialogElement, opener?: HTMLElement | null): void {
  if (dialog.open) return;
  const trigger = opener ?? (document.activeElement as HTMLElement | null);
  if (trigger) openers.set(dialog, trigger);
  dialog.showModal();
}

export function closeDialog(dialog: HTMLDialogElement, returnValue?: string): void {
  if (dialog.open) dialog.close(returnValue);
}

function onClose(dialog: HTMLDialogElement): void {
  const trigger = openers.get(dialog);
  openers.delete(dialog);
  if (trigger && trigger.isConnected) trigger.focus();
}

/**
 * - `[data-gs-dialog-open="<id>"]` opens `<dialog id="<id>">`
 * - `[data-gs-dialog-close]` inside a dialog closes it (value from the attribute, if any)
 * - clicking the backdrop closes `.gs-dialog` unless it has `data-gs-dialog-static`
 */
export function initDialogs(): void {
  if (initialised) return;
  initialised = true;

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const opener = target?.closest<HTMLElement>('[data-gs-dialog-open]');
    if (opener) {
      const dialog = document.getElementById(opener.dataset.gsDialogOpen ?? '');
      if (dialog instanceof HTMLDialogElement) {
        event.preventDefault();
        openDialog(dialog, opener);
      }
      return;
    }
    const closer = target?.closest<HTMLElement>('[data-gs-dialog-close]');
    const parent = closer?.closest('dialog');
    if (closer && parent) {
      closeDialog(parent, closer.dataset.gsDialogClose || undefined);
      return;
    }
    // A click whose target is the dialog element itself landed on the backdrop.
    if (
      target instanceof HTMLDialogElement &&
      target.open &&
      target.matches('.gs-dialog:not([data-gs-dialog-static])')
    ) {
      const e = event as MouseEvent;
      const r = target.getBoundingClientRect();
      const inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeDialog(target);
    }
  });

  // showModal() makes the page inert, but Tab can still escape to the browser UI. Wrap it.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const dialog = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')]
      .filter((d) => d.matches(':modal'))
      .pop();
    if (!dialog) return;
    const focusable = [
      ...dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  });

  // `close` doesn't bubble; capture it at the document.
  document.addEventListener(
    'close',
    (event) => {
      if (event.target instanceof HTMLDialogElement) onClose(event.target);
    },
    true,
  );
}
