/**
 * Modal — enhances native <dialog> for modals, alert dialogs and drawers.
 *
 * <button type="button" data-modal-open="settings">Open settings</button>
 *
 * <dialog id="settings" data-component="modal" aria-labelledby="settings-title"
 *         data-dismissible="true" data-variant="modal|drawer" data-side="right">
 *   <h2 id="settings-title">Settings</h2>
 *   …
 *   <button type="button" data-modal-close>Close</button>
 *   <form method="dialog"><button value="confirm">Confirm</button></form>
 * </dialog>
 *
 * Options:
 *   data-dismissible  Escape and backdrop click close it (default true).
 *                     Set false for alert dialogs that need an explicit choice.
 *   data-variant      "modal" | "drawer" — a hook for CSS; behaviour is identical.
 *   data-side         drawer edge: left | right | top | bottom (CSS hook)
 *
 * Adds: scroll lock, focus return to the opener, returnValue in events.
 * Events: facade:modal-open { dialog, opener }, facade:modal-close { dialog, returnValue }
 */
import { readOptions, emit } from "../core/utils.js";

const DEFAULTS = { dismissible: true, variant: "modal" };
let openCount = 0;
let previousOverflow = "";

// Delegated openers work for every dialog on the page, even before init.
document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-modal-open]");
    if (!opener) return;
    const dialog = document.getElementById(opener.dataset.modalOpen);
    if (!dialog) return;
    event.preventDefault();
    (dialog.facadeModal ?? new Modal(dialog)).open(opener);
});

export class Modal {
    constructor(dialog) {
        if (dialog.facadeModal) return dialog.facadeModal;
        this.dialog = dialog;
        this.options = readOptions(dialog, DEFAULTS);
        dialog.facadeModal = this;
        dialog.dataset.variant ??= this.options.variant;
        if (!this.options.dismissible) dialog.setAttribute("role", "alertdialog");

        dialog.addEventListener("click", (e) => {
            if (e.target.closest("[data-modal-close]")) {
                this.close(e.target.closest("[data-modal-close]").value || "close");
                return;
            }
            // Backdrop click: the event target is the dialog itself, outside its content box.
            if (e.target === dialog && this.options.dismissible) {
                const r = dialog.getBoundingClientRect();
                const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
                if (!inside) this.close("backdrop");
            }
        });

        dialog.addEventListener("cancel", (e) => {
            if (!this.options.dismissible) e.preventDefault();
        });

        // A dialog can close many ways (our close(), form method="dialog", Esc, closedby).
        // Watch the `open` attribute as well as the `close` event: the event is queued
        // as a task and some embedded browsers deliver it late or not at all.
        // `this.active` makes sure cleanup runs exactly once per open.
        const settle = () => {
            if (this.active && !dialog.open) this.afterClose();
        };
        new MutationObserver(settle).observe(dialog, { attributes: true, attributeFilter: ["open"] });
        dialog.addEventListener("close", settle);
    }

    get isOpen() {
        return this.dialog.open;
    }

    open(opener = document.activeElement) {
        if (this.isOpen) return;
        this.opener = opener;
        this.active = true;
        this.dialog.showModal();
        if (openCount++ === 0) {
            previousOverflow = document.documentElement.style.overflow;
            document.documentElement.style.overflow = "hidden";
        }
        // Prefer [autofocus]; otherwise the dialog focuses its first focusable itself.
        this.dialog.querySelector("[autofocus]")?.focus();
        emit(this.dialog, "modal-open", { dialog: this.dialog, opener });
    }

    close(returnValue = "") {
        if (this.isOpen) this.dialog.close(returnValue);
    }

    afterClose() {
        this.active = false;
        if (--openCount <= 0) {
            openCount = 0;
            document.documentElement.style.overflow = previousOverflow;
        }
        if (this.opener?.isConnected) this.opener.focus();
        emit(this.dialog, "modal-close", { dialog: this.dialog, returnValue: this.dialog.returnValue });
    }
}

export default (el) => new Modal(el);
