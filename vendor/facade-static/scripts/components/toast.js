/**
 * Toast — transient notifications.
 *
 * Region (one per page; created automatically if missing):
 *   <section data-component="toaster" aria-label="Notifications" data-position="bottom-end" data-max="5">
 *   </section>
 *
 * Trigger without JS:
 *   <button type="button" data-toast='{"title":"Saved","message":"Your changes are live.","variant":"success"}'>
 *
 * From JS:
 *   import { toast } from "./scripts/components/toast.js";
 *   toast({ title, message, variant: "info|success|warning|error", duration: 5000,
 *           dismissible: true, action: { label: "Undo", onClick() {} } });
 *   // or Facade.toast({...})
 *
 * Accessibility: polite live region for info/success, assertive for errors.
 * Timers pause on hover/focus; duration 0 = stays until dismissed.
 * Toasts with actions default to no auto-dismiss (WCAG 2.2.1).
 */
import { readOptions, emit } from "../core/utils.js";

const DEFAULTS = { position: "bottom-end", max: 5 };
let toaster = null;

export class Toaster {
    constructor(region) {
        this.region = region;
        this.options = readOptions(region, DEFAULTS);
        region.dataset.position = this.options.position;
        if (!region.hasAttribute("aria-label")) region.setAttribute("aria-label", "Notifications");

        // Live regions must exist before content is injected to be announced.
        this.polite = this.ensureList("polite");
        this.assertive = this.ensureList("assertive");
        toaster = this;
    }

    ensureList(politeness) {
        let list = this.region.querySelector(`[data-toast-list="${politeness}"]`);
        if (!list) {
            list = document.createElement("ol");
            list.dataset.toastList = politeness;
            list.setAttribute("role", "list");
            this.region.append(list);
        }
        list.setAttribute("aria-live", politeness);
        list.setAttribute("aria-relevant", "additions");
        return list;
    }

    show({ title = "", message = "", variant = "info", duration, dismissible = true, action = null } = {}) {
        duration ??= action ? 0 : variant === "error" ? 8000 : 5000;
        const list = variant === "error" ? this.assertive : this.polite;

        const item = document.createElement("li");
        item.dataset.toast = "";
        item.dataset.variant = variant;

        const body = document.createElement("div");
        body.dataset.toastBody = "";
        if (title) {
            const strong = document.createElement("strong");
            strong.textContent = title;
            body.append(strong);
        }
        if (message) {
            const p = document.createElement("p");
            p.textContent = message;
            body.append(p);
        }
        item.append(body);

        if (action) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.dataset.toastAction = "";
            btn.textContent = action.label;
            btn.addEventListener("click", () => {
                action.onClick?.();
                this.dismiss(item);
            });
            item.append(btn);
        }
        if (dismissible) {
            const close = document.createElement("button");
            close.type = "button";
            close.dataset.toastClose = "";
            close.setAttribute("aria-label", `Dismiss${title ? `: ${title}` : " notification"}`);
            close.textContent = "×";
            close.addEventListener("click", () => this.dismiss(item));
            item.append(close);
        }

        list.append(item);
        this.trim();

        if (duration > 0) {
            let remaining = duration;
            let started = Date.now();
            let timer = setTimeout(() => this.dismiss(item), remaining);
            const pause = () => { clearTimeout(timer); remaining -= Date.now() - started; };
            const resume = () => {
                if (item.matches(":hover, :focus-within")) return;
                started = Date.now();
                timer = setTimeout(() => this.dismiss(item), Math.max(remaining, 1000));
            };
            item.addEventListener("pointerenter", pause);
            item.addEventListener("pointerleave", resume);
            item.addEventListener("focusin", pause);
            item.addEventListener("focusout", resume);
        }

        emit(this.region, "toast-show", { item, variant });
        return { element: item, dismiss: () => this.dismiss(item) };
    }

    dismiss(item) {
        if (!item.isConnected) return;
        // Don't strand keyboard focus inside a removed toast.
        const hadFocus = item.contains(document.activeElement);
        item.remove();
        if (hadFocus) document.querySelector("main")?.focus();
        emit(this.region, "toast-dismiss", { item });
    }

    trim() {
        const all = [...this.region.querySelectorAll("[data-toast]")];
        all.slice(0, Math.max(0, all.length - this.options.max)).forEach((t) => this.dismiss(t));
    }
}

function getToaster() {
    if (toaster?.region.isConnected) return toaster;
    const existing = document.querySelector('[data-component~="toaster"]');
    if (existing) return new Toaster(existing);
    const region = document.createElement("section");
    region.dataset.component = "toaster";
    document.body.append(region);
    return new Toaster(region);
}

/** Show a toast. */
export function toast(options) {
    return getToaster().show(options);
}

// Declarative triggers: <button data-toast='{"title":"…"}'>
document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-toast]:not(li)");
    if (!trigger) return;
    let options;
    try {
        options = JSON.parse(trigger.dataset.toast || "{}");
    } catch {
        options = { message: trigger.dataset.toast };
    }
    toast(options);
});

export default (el) => new Toaster(el);
