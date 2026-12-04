/**
 * Modal: enhances native <dialog> for modals, alert dialogs and drawers. Ported from
 * gracesoft-facade-static. (1.x `gs-dialog` / `openDialog()` stay alongside: dialog.ts.)
 *
 * <button type="button" data-modal-open="settings">Open settings</button>
 * <dialog id="settings" data-component="modal" aria-labelledby="settings-title"
 *         data-dismissible="true" data-variant="modal|drawer" data-side="right">
 *   <h2 id="settings-title">Settings</h2> …
 *   <button type="button" data-modal-close>Close</button>
 *   <form method="dialog"><button value="confirm">Confirm</button></form>
 * </dialog>
 *
 * Options: data-dismissible (Escape and backdrop close it, default true; false for alert dialogs),
 * data-variant / data-side (CSS hooks).
 * Adds scroll lock (CSSOM, CSP-safe), focus return to the opener, returnValue in events.
 * Events: facade:modal-open { dialog, opener }, facade:modal-close { dialog, returnValue }
 */
import { closestTo, emit, readOptions } from '../core/utils';

const DEFAULTS = { dismissible: true, variant: 'modal' };
const registry = new WeakMap<HTMLDialogElement, Modal>();
let openCount = 0;
let previousOverflow = '';
let delegated = false;

/** Delegated openers work for every dialog on the page, even before init. */
function delegate(): void {
  if (delegated || typeof document === 'undefined') return;
  delegated = true;
  document.addEventListener('click', (event) => {
    const opener = closestTo(event, '[data-modal-open]');
    if (!opener) return;
    const dialog = document.getElementById(opener.dataset.modalOpen ?? '');
    if (!(dialog instanceof HTMLDialogElement)) return;
    event.preventDefault();
    modalFor(dialog).open(opener);
  });
}
delegate();

/** The Modal for a dialog, creating it on first use. */
export const modalFor = (dialog: HTMLDialogElement): Modal =>
  registry.get(dialog) ?? new Modal(dialog);

export class Modal {
  readonly dialog!: HTMLDialogElement;
  readonly options!: typeof DEFAULTS;
  opener: Element | null = null;
  private active = false;

  constructor(dialog: HTMLDialogElement) {
    const existing = registry.get(dialog);
    if (existing) return existing;
    this.dialog = dialog;
    this.options = readOptions(dialog, DEFAULTS);
    registry.set(dialog, this);
    dialog.dataset.variant ??= this.options.variant;
    if (!this.options.dismissible) dialog.setAttribute('role', 'alertdialog');

    dialog.addEventListener('click', (e) => {
      const closer = closestTo<HTMLButtonElement>(e, '[data-modal-close]');
      if (closer) {
        this.close(closer.value || 'close');
        return;
      }
      // Backdrop click: the target is the dialog itself, outside its content box.
      if (e.target === dialog && this.options.dismissible) {
        const r = dialog.getBoundingClientRect();
        const inside =
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom;
        if (!inside) this.close('backdrop');
      }
    });

    dialog.addEventListener('cancel', (e) => {
      if (!this.options.dismissible) e.preventDefault();
    });

    // A dialog closes many ways (close(), form method="dialog", Esc, closedby). Watch `open` as
    // well as the `close` event, which some embedded browsers deliver late or not at all.
    const settle = () => {
      if (this.active && !dialog.open) this.afterClose();
    };
    new MutationObserver(settle).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    dialog.addEventListener('close', settle);
  }

  get isOpen(): boolean {
    return this.dialog.open;
  }

  open(opener: Element | null = document.activeElement): void {
    if (this.isOpen) return;
    this.opener = opener;
    this.active = true;
    this.dialog.showModal();
    if (openCount++ === 0) {
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    }
    // Prefer [autofocus]; otherwise the dialog focuses its first focusable itself.
    this.dialog.querySelector<HTMLElement>('[autofocus]')?.focus();
    emit(this.dialog, 'modal-open', { dialog: this.dialog, opener });
  }

  close(returnValue = ''): void {
    if (this.isOpen) this.dialog.close(returnValue);
  }

  private afterClose(): void {
    this.active = false;
    if (--openCount <= 0) {
      openCount = 0;
      document.documentElement.style.overflow = previousOverflow;
    }
    if (this.opener instanceof HTMLElement && this.opener.isConnected) this.opener.focus();
    emit(this.dialog, 'modal-close', {
      dialog: this.dialog,
      returnValue: this.dialog.returnValue,
    });
  }
}

export default (el: HTMLElement): Modal => {
  if (!(el instanceof HTMLDialogElement))
    throw new Error('[facade] data-component="modal" belongs on a <dialog>');
  return modalFor(el);
};
