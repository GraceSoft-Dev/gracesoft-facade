/**
 * Stepper: multi-step form (wizard). Ported from gracesoft-facade-static.
 *
 * <form data-component="stepper" data-linear="true" novalidate>
 *   <ol data-stepper-nav aria-label="Progress">
 *     <li><button type="button" data-stepper-goto="0">Account</button></li> …
 *   </ol>
 *   <fieldset data-stepper-step><legend>Account</legend> …</fieldset> …
 *   <div data-stepper-controls>
 *     <button type="button" data-stepper-prev>Back</button>
 *     <button type="button" data-stepper-next>Next</button>
 *     <button type="submit" data-stepper-submit>Submit</button>
 *   </div>
 *   <p data-stepper-status role="status"></p>
 * </form>
 *
 * data-linear: users only jump to steps they have reached (default true). Each step is checked
 * with native constraint validation; focus moves to the new step's legend/heading.
 * State hooks: nav button [aria-current="step"], li[data-state="complete|current|upcoming"]
 * Events: facade:step-change { index, step }, facade:stepper-submit { data }
 */
import { emit, readOptions } from '../core/utils';

const DEFAULTS = { linear: true };
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export class Stepper {
  readonly form: HTMLFormElement;
  readonly options: typeof DEFAULTS;
  readonly steps: HTMLElement[];
  readonly navButtons: HTMLElement[];
  readonly prevBtn: HTMLElement | null;
  readonly nextBtn: HTMLElement | null;
  readonly submitBtn: HTMLElement | null;
  readonly status: HTMLElement | null;
  index = 0;
  reached = 0;

  constructor(form: HTMLFormElement) {
    this.form = form;
    this.options = readOptions(form, DEFAULTS);
    this.steps = [...form.querySelectorAll<HTMLElement>('[data-stepper-step]')];
    this.navButtons = [...form.querySelectorAll<HTMLElement>('[data-stepper-goto]')];
    this.prevBtn = form.querySelector('[data-stepper-prev]');
    this.nextBtn = form.querySelector('[data-stepper-next]');
    this.submitBtn = form.querySelector('[data-stepper-submit]');
    this.status = form.querySelector('[data-stepper-status]');
    form.noValidate = true;

    this.prevBtn?.addEventListener('click', () => this.goTo(this.index - 1));
    this.nextBtn?.addEventListener('click', () => this.next());
    for (const btn of this.navButtons)
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.stepperGoto);
        if (target > this.index && !this.validateStep()) return;
        this.goTo(target);
      });
    form.addEventListener('submit', (e) => this.onSubmit(e));

    this.goTo(0, { focus: false });
  }

  validateStep(index = this.index): boolean {
    const step = this.steps[index];
    if (!step) return true;
    const controls = [...step.querySelectorAll<Control>('input, select, textarea')].filter(
      (c) => c.willValidate,
    );
    const invalid = controls.filter((c) => !c.checkValidity());
    controls.forEach((c) => c.setAttribute('aria-invalid', String(invalid.includes(c))));
    if (invalid.length) {
      invalid[0].reportValidity();
      this.say(
        `Please fix ${invalid.length} field${invalid.length === 1 ? '' : 's'} before continuing.`,
      );
      return false;
    }
    return true;
  }

  next(): void {
    if (this.validateStep()) this.goTo(this.index + 1);
  }

  goTo(target: number, { focus = true } = {}): void {
    const index = Math.max(0, Math.min(this.steps.length - 1, target));
    if (this.options.linear && index > this.reached + 1) return;
    this.index = index;
    this.reached = Math.max(this.reached, index);
    const last = index === this.steps.length - 1;

    this.steps.forEach((step, i) => (step.hidden = i !== index));
    for (const btn of this.navButtons) {
      const i = Number(btn.dataset.stepperGoto);
      const li = btn.closest('li') ?? btn;
      li.dataset.state = i < index ? 'complete' : i === index ? 'current' : 'upcoming';
      if (i === index) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
      btn.setAttribute('aria-disabled', String(this.options.linear && i > this.reached));
      // Visually hidden status suffix for screen readers.
      let suffix = btn.querySelector<HTMLElement>('[data-step-state]');
      if (!suffix) {
        suffix = document.createElement('span');
        suffix.className = 'visually-hidden';
        suffix.dataset.stepState = '';
        btn.append(suffix);
      }
      suffix.textContent = i < index ? ' (completed)' : i === index ? '' : ' (not started)';
    }

    if (this.prevBtn) this.prevBtn.hidden = index === 0;
    if (this.nextBtn) this.nextBtn.hidden = last;
    if (this.submitBtn) this.submitBtn.hidden = !last;

    const step = this.steps[index];
    if (focus && step) {
      const heading = step.querySelector<HTMLElement>('legend, h1, h2, h3, h4, h5, h6') ?? step;
      heading.tabIndex = -1;
      heading.focus();
    }
    this.say(`Step ${index + 1} of ${this.steps.length}`);
    emit(this.form, 'step-change', { index, step });
  }

  private say(text: string): void {
    if (this.status) this.status.textContent = text;
  }

  private onSubmit(event: SubmitEvent): void {
    if (!this.validateStep()) {
      event.preventDefault();
      return;
    }
    const proceed = emit(this.form, 'stepper-submit', { data: new FormData(this.form) });
    if (proceed && this.form.getAttribute('action') === '#') {
      event.preventDefault();
      this.say('All steps complete. (Demo: nothing was sent.)');
    }
  }
}

export default (el: HTMLElement): Stepper => {
  if (!(el instanceof HTMLFormElement))
    throw new Error('[facade] data-component="stepper" belongs on a <form>');
  return new Stepper(el);
};
