/**
 * Stepper — multi-step form (wizard).
 *
 * <form data-component="stepper" data-linear="true" novalidate>
 *   <ol data-stepper-nav aria-label="Progress">
 *     <li><button type="button" data-stepper-goto="0">Account</button></li>
 *     …
 *   </ol>
 *   <fieldset data-stepper-step>
 *     <legend>Account</legend> …
 *   </fieldset>
 *   …
 *   <div data-stepper-controls>
 *     <button type="button" data-stepper-prev>Back</button>
 *     <button type="button" data-stepper-next>Next</button>
 *     <button type="submit" data-stepper-submit>Submit</button>
 *   </div>
 *   <p data-stepper-status role="status"></p>
 * </form>
 *
 * Options:
 *   data-linear  users can only jump to steps they have reached (default true)
 *
 * Each step is validated with native constraint validation before moving on.
 * Focus moves to the new step's legend/heading so screen readers announce it.
 * State hooks: nav button [aria-current="step"], li[data-state="complete|current|upcoming"]
 * Events: facade:step-change { index, step }, facade:stepper-submit { data }
 */
import { readOptions, emit } from "../core/utils.js";

const DEFAULTS = { linear: true };

export class Stepper {
    constructor(form) {
        this.form = form;
        this.options = readOptions(form, DEFAULTS);
        this.steps = [...form.querySelectorAll("[data-stepper-step]")];
        this.navButtons = [...form.querySelectorAll("[data-stepper-goto]")];
        this.prevBtn = form.querySelector("[data-stepper-prev]");
        this.nextBtn = form.querySelector("[data-stepper-next]");
        this.submitBtn = form.querySelector("[data-stepper-submit]");
        this.status = form.querySelector("[data-stepper-status]");
        this.index = 0;
        this.reached = 0;
        form.noValidate = true;

        this.prevBtn?.addEventListener("click", () => this.goTo(this.index - 1));
        this.nextBtn?.addEventListener("click", () => this.next());
        this.navButtons.forEach((btn) =>
            btn.addEventListener("click", () => {
                const target = Number(btn.dataset.stepperGoto);
                if (target > this.index && !this.validateStep()) return;
                this.goTo(target);
            }),
        );
        form.addEventListener("submit", (e) => this.onSubmit(e));

        this.goTo(0, { focus: false });
    }

    validateStep(index = this.index) {
        const controls = [...this.steps[index].querySelectorAll("input, select, textarea")].filter((c) => c.willValidate);
        const invalid = controls.filter((c) => !c.checkValidity());
        controls.forEach((c) => c.setAttribute("aria-invalid", String(invalid.includes(c))));
        if (invalid.length) {
            invalid[0].reportValidity();
            this.say(`Please fix ${invalid.length} field${invalid.length === 1 ? "" : "s"} before continuing.`);
            return false;
        }
        return true;
    }

    next() {
        if (this.validateStep()) this.goTo(this.index + 1);
    }

    goTo(index, { focus = true } = {}) {
        index = Math.max(0, Math.min(this.steps.length - 1, index));
        if (this.options.linear && index > this.reached + 1) return;
        this.index = index;
        this.reached = Math.max(this.reached, index);
        const last = index === this.steps.length - 1;

        this.steps.forEach((step, i) => (step.hidden = i !== index));
        this.navButtons.forEach((btn) => {
            const i = Number(btn.dataset.stepperGoto);
            const li = btn.closest("li") ?? btn;
            li.dataset.state = i < index ? "complete" : i === index ? "current" : "upcoming";
            i === index ? btn.setAttribute("aria-current", "step") : btn.removeAttribute("aria-current");
            const locked = this.options.linear && i > this.reached;
            btn.setAttribute("aria-disabled", String(locked));
            // Visually hidden status suffix for screen readers.
            let suffix = btn.querySelector("[data-step-state]");
            if (!suffix) {
                suffix = document.createElement("span");
                suffix.className = "visually-hidden";
                suffix.dataset.stepState = "";
                btn.append(suffix);
            }
            suffix.textContent = i < index ? " (completed)" : i === index ? "" : " (not started)";
        });

        if (this.prevBtn) this.prevBtn.hidden = index === 0;
        if (this.nextBtn) this.nextBtn.hidden = last;
        if (this.submitBtn) this.submitBtn.hidden = !last;

        if (focus) {
            const heading = this.steps[index].querySelector("legend, h1, h2, h3, h4, h5, h6") ?? this.steps[index];
            heading.tabIndex = -1;
            heading.focus();
        }
        this.say(`Step ${index + 1} of ${this.steps.length}`);
        emit(this.form, "step-change", { index, step: this.steps[index] });
    }

    say(text) {
        if (this.status) this.status.textContent = text;
    }

    onSubmit(event) {
        if (!this.validateStep()) {
            event.preventDefault();
            return;
        }
        const proceed = emit(this.form, "stepper-submit", { data: new FormData(this.form) });
        if (proceed && this.form.getAttribute("action") === "#") {
            event.preventDefault();
            this.say("All steps complete. (Demo — nothing was sent.)");
        }
    }
}

export default (el) => new Stepper(el);
