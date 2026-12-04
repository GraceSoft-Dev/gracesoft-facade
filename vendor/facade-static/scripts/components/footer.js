/**
 * Footer — responsive behaviour for the site footer.
 *
 * <footer data-component="footer" data-breakpoint="768">
 *   <details data-footer-group open><summary><h2>Group</h2></summary><ul>…</ul></details>
 *   <span data-footer-year></span>
 *   <form data-newsletter>…<p data-newsletter-status role="status"></p></form>
 *   <select> inside [data-footer-locale]
 *   <a data-back-to-top href="#main">Back to top</a>
 * </footer>
 *
 * - Below the breakpoint, link groups become collapsed accordions.
 *   At/above it they are always open and the summary is inert to clicks.
 * - Fills the current year.
 * - Newsletter: native validation + status message (demo when action="#").
 * - Back-to-top: scrolls (respecting reduced motion) and moves focus.
 *
 * State hooks: footer[data-mode="mobile|desktop"], details[data-static]
 * Events: facade:footer-subscribe { email }, facade:locale-change { locale }
 */
import { readOptions, onMedia, emit, prefersReducedMotion } from "../core/utils.js";

const DEFAULTS = { breakpoint: 768 };

export class Footer {
    constructor(footer) {
        this.footer = footer;
        this.options = readOptions(footer, DEFAULTS);
        this.groups = [...footer.querySelectorAll("[data-footer-group]")];

        this.preventToggle = (e) => {
            if (e.currentTarget.parentElement.hasAttribute("data-static")) e.preventDefault();
        };
        this.groups.forEach((group) => group.querySelector("summary")?.addEventListener("click", this.preventToggle));

        this.unwatch = onMedia(`(min-width: ${this.options.breakpoint}px)`, (desktop) =>
            this.setMode(desktop ? "desktop" : "mobile"),
        );

        this.setupYear();
        this.setupNewsletter();
        this.setupLocale();
        this.setupBackToTop();
    }

    setMode(mode) {
        this.footer.dataset.mode = mode;
        for (const group of this.groups) {
            const summary = group.querySelector("summary");
            if (mode === "desktop") {
                group.open = true;
                group.dataset.static = "";
                summary?.setAttribute("tabindex", "-1");
            } else {
                group.open = false;
                delete group.dataset.static;
                summary?.removeAttribute("tabindex");
            }
        }
    }

    setupYear() {
        this.footer.querySelectorAll("[data-footer-year]").forEach((el) => {
            el.textContent = String(new Date().getFullYear());
        });
    }

    setupNewsletter() {
        this.footer.querySelectorAll("form[data-newsletter]").forEach((form) => {
            const status = form.querySelector("[data-newsletter-status]");
            const input = form.querySelector('input[type="email"]');

            form.addEventListener("submit", (event) => {
                const valid = input.checkValidity();
                input.setAttribute("aria-invalid", String(!valid));
                if (!valid) {
                    event.preventDefault();
                    status.textContent = input.validity.valueMissing
                        ? "Enter your email address."
                        : "Enter an email address like name@example.com.";
                    input.focus();
                    return;
                }
                const proceed = emit(form, "footer-subscribe", { email: input.value });
                if (proceed && form.getAttribute("action") === "#") {
                    event.preventDefault();
                    status.textContent = `Thanks! ${input.value} is subscribed. (Demo — nothing was sent.)`;
                    form.reset();
                }
            });
        });
    }

    setupLocale() {
        this.footer.querySelectorAll("[data-footer-locale] select").forEach((select) => {
            select.addEventListener("change", () => emit(select, "locale-change", { locale: select.value }));
        });
    }

    setupBackToTop() {
        this.footer.querySelectorAll("[data-back-to-top]").forEach((link) => {
            link.addEventListener("click", (event) => {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
                const target = document.querySelector(link.getAttribute("href")) ?? document.body;
                target.focus({ preventScroll: true });
            });
        });
    }

    destroy() {
        this.unwatch?.();
        this.groups.forEach((group) => {
            group.querySelector("summary")?.removeEventListener("click", this.preventToggle);
            group.open = true;
            delete group.dataset.static;
        });
    }
}

export default (el) => new Footer(el);
