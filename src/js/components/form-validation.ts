/**
 * Form validation: enhances native constraint validation. Ported from gracesoft-facade-static.
 * (1.x `data-gs-field` / `setFieldError()` in fields.ts stay alongside for server errors.)
 *
 * <form novalidate data-component="form-validation">
 *   <div data-error-summary role="alert" tabindex="-1" hidden>
 *     <h2>There is a problem</h2><ul data-error-summary-list></ul>
 *   </div>
 *   <div data-field>
 *     <label for="email">Email</label>
 *     <input id="email" type="email" required data-msg-required="Enter your email"
 *            data-msg-type="Enter a valid email">
 *     <p data-error hidden></p>
 *   </div>
 *   <input data-match="password-id" data-msg-match="Passwords do not match">
 * </form>
 *
 * Validates on submit, then live for fields already shown as invalid.
 * Events: facade:form-invalid { invalid }, facade:form-valid { data } (cancel to handle it).
 */
import { emit, ensureId } from '../core/utils';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const MESSAGE_KEYS: [keyof ValidityState, string, string][] = [
  ['valueMissing', 'required', 'This field is required'],
  ['typeMismatch', 'type', 'Enter a valid value'],
  ['patternMismatch', 'pattern', 'Use the requested format'],
  ['tooShort', 'minlength', 'This is too short'],
  ['tooLong', 'maxlength', 'This is too long'],
  ['rangeUnderflow', 'min', 'This value is too low'],
  ['rangeOverflow', 'max', 'This value is too high'],
  ['stepMismatch', 'step', 'Enter a valid value'],
  ['badInput', 'type', 'Enter a valid value'],
  ['customError', 'match', 'This value is not valid'],
];

const isControl = (el: Element): el is Control =>
  el instanceof HTMLInputElement ||
  el instanceof HTMLSelectElement ||
  el instanceof HTMLTextAreaElement;

export class FormValidation {
  readonly form: HTMLFormElement;
  readonly summary: HTMLElement | null;
  readonly summaryList: HTMLElement | null;
  readonly status: HTMLElement | null;
  /** Controls (or radio group names) already shown to the user as validated. */
  readonly touched = new Set<Control | string>();

  constructor(form: HTMLFormElement) {
    this.form = form;
    this.summary = form.querySelector('[data-error-summary]');
    this.summaryList = form.querySelector('[data-error-summary-list]');
    this.status = form.querySelector('[data-form-status]');

    form.noValidate = true;
    form.addEventListener('submit', (e) => this.onSubmit(e));
    form.addEventListener('input', (e) => this.onLive(e));
    form.addEventListener('change', (e) => this.onLive(e));
  }

  get controls(): Control[] {
    return [...this.form.elements]
      .filter(isControl)
      .filter((el) => el.willValidate && !['submit', 'reset', 'button', 'image'].includes(el.type));
  }

  /** One representative control per radio group. */
  get fields(): Control[] {
    const seen = new Set<Control | string>();
    return this.controls.filter((el) => {
      const key = el.type === 'radio' ? `radio:${el.name}` : el;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private keyOf(control: Control): Control | string {
    return control.type === 'radio' ? control.name : control;
  }

  private applyCustomRules(control: Control): void {
    const matchId = control.dataset.match;
    if (!matchId) return;
    const other = document.getElementById(matchId) as Control | null;
    control.setCustomValidity(
      other && control.value && other.value !== control.value ? 'mismatch' : '',
    );
  }

  messageFor(control: Control): string {
    const source =
      control.type === 'radio'
        ? (this.form.querySelector<Control>(
            `input[type="radio"][name="${CSS.escape(control.name)}"][data-msg-required]`,
          ) ?? control)
        : control;
    for (const [flag, key, fallback] of MESSAGE_KEYS) {
      if (!control.validity[flag]) continue;
      const attr = `msg${key[0].toUpperCase()}${key.slice(1)}`;
      return (
        source.dataset[attr] ?? (flag === 'customError' ? control.validationMessage : fallback)
      );
    }
    return '';
  }

  validateField(control: Control): boolean {
    this.applyCustomRules(control);
    const valid = control.checkValidity();
    const group =
      control.type === 'radio'
        ? [
            ...this.form.querySelectorAll<Control>(
              `input[type="radio"][name="${CSS.escape(control.name)}"]`,
            ),
          ]
        : [control];
    const field = control.closest<HTMLElement>('[data-field]');
    const error = field?.querySelector<HTMLElement>('[data-error]') ?? null;

    if (error) ensureId(error, 'error');
    for (const el of group) {
      el.setAttribute('aria-invalid', String(!valid));
      const ids = new Set((el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean));
      if (error) {
        if (valid) ids.delete(error.id);
        else ids.add(error.id);
      }
      if (ids.size) el.setAttribute('aria-describedby', [...ids].join(' '));
      else el.removeAttribute('aria-describedby');
    }
    if (field) field.dataset.state = valid ? 'valid' : 'invalid';
    if (error) {
      error.textContent = valid ? '' : this.messageFor(control);
      error.hidden = valid;
    }
    return valid;
  }

  validate(): Control[] {
    const invalid = this.fields.filter((control) => !this.validateField(control));
    invalid.forEach((c) => this.touched.add(this.keyOf(c)));
    return invalid;
  }

  private renderSummary(invalid: Control[]): void {
    if (!this.summary || !this.summaryList) return;
    this.summaryList.replaceChildren(
      ...invalid.map((control) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${ensureId(control, 'field')}`;
        a.textContent = this.messageFor(control);
        a.addEventListener('click', (e) => {
          e.preventDefault();
          control.focus();
        });
        li.append(a);
        return li;
      }),
    );
    this.summary.hidden = invalid.length === 0;
  }

  private onSubmit(event: SubmitEvent): void {
    const invalid = this.validate();
    this.renderSummary(invalid);

    if (invalid.length) {
      event.preventDefault();
      emit(this.form, 'form-invalid', { invalid });
      (this.summary ?? invalid[0]).focus();
      return;
    }
    // No backend in demos: announce success instead of navigating when action="#".
    const proceed = emit(this.form, 'form-valid', { data: new FormData(this.form) });
    if (proceed && this.form.getAttribute('action') === '#') {
      event.preventDefault();
      if (this.status) this.status.textContent = 'Form is valid. (Demo: nothing was sent.)';
    }
  }

  private onLive(event: Event): void {
    const control = event.target;
    if (!(control instanceof Element) || !isControl(control) || !control.willValidate) return;
    if (!this.touched.has(this.keyOf(control))) return;
    this.validateField(control);
    // Keep a dependent confirm field in step.
    if (control.id)
      this.form
        .querySelectorAll<Control>(`[data-match="${CSS.escape(control.id)}"]`)
        .forEach((dep) => {
          if (this.touched.has(dep)) this.validateField(dep);
        });
    if (this.summary && !this.summary.hidden)
      this.renderSummary(this.fields.filter((c) => !c.checkValidity()));
  }
}

export default (el: HTMLElement): FormValidation => {
  if (!(el instanceof HTMLFormElement))
    throw new Error('[facade] data-component="form-validation" belongs on a <form>');
  return new FormValidation(el);
};
