// Wires `.gs-field` accessibility: label ↔ control, and help/error text via aria-describedby.
let counter = 0;
const uid = (prefix: string) => `${prefix}-${++counter}`;

const CONTROL = 'input, select, textarea';

function ensureId(el: Element, prefix: string): string {
  if (!el.id) el.id = uid(prefix);
  return el.id;
}

/** Link one `.gs-field`. Safe to call repeatedly (e.g. after changing the error text). */
export function linkField(field: Element): void {
  const control = field.querySelector<HTMLElement>(CONTROL);
  if (!control) return;
  const id = ensureId(control, 'gs-field');

  const label = field.querySelector('label.gs-label');
  if (label && !label.hasAttribute('for') && !label.contains(control))
    label.setAttribute('for', id);

  const help = field.querySelector('.gs-help');
  const error = field.querySelector<HTMLElement>('.gs-error');
  const hasError = !!error && !error.hidden && (error.textContent ?? '').trim() !== '';

  const own = new Set(
    (control.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean),
  );
  // Remove our previous references, then add the current ones in reading order (error first).
  for (const el of [help, error]) if (el?.id) own.delete(el.id);
  const ids: string[] = [];
  if (hasError) ids.push(ensureId(error!, `${id}-error`));
  if (help) ids.push(ensureId(help, `${id}-help`));
  const all = [...ids, ...own];
  if (all.length) control.setAttribute('aria-describedby', all.join(' '));
  else control.removeAttribute('aria-describedby');

  if (hasError) control.setAttribute('aria-invalid', 'true');
  else if (error) control.removeAttribute('aria-invalid');
}

/** Set or clear a field's error message (creates the `.gs-error` element if needed). */
export function setFieldError(field: Element, message: string | null): void {
  let error = field.querySelector<HTMLElement>('.gs-error');
  if (message) {
    if (!error) {
      error = document.createElement('p');
      error.className = 'gs-error';
      field.append(error);
    }
    error.textContent = message;
    error.hidden = false;
  } else if (error) {
    error.textContent = '';
  }
  linkField(field);
}

export function initFields(root: ParentNode = document): void {
  root.querySelectorAll('.gs-field').forEach(linkField);
}
