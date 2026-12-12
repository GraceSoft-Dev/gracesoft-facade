/**
 * Attribute switch: radios that set one attribute on a target element (register, density,
 * direction). Ported from gracesoft-facade-static. For the theme use theme-switcher, which also
 * remembers the choice.
 *
 * <fieldset data-component="attr-switch" data-target="#panel" data-attr="data-density">
 *   <legend>Density</legend>
 *   <label><input type="radio" name="density" value="compact"> Compact</label>
 *   <label><input type="radio" name="density" value="" checked> Default</label>
 * </fieldset>
 *
 * Options: data-attr (required); data-target, a selector (default: <html>). An empty value
 * removes the attribute. The checked radio is applied on load.
 * Events: facade:attr-switch { target, attr, value }
 */
import { emit } from '../core/utils';

export class AttrSwitch {
  readonly root: HTMLElement;
  readonly attr: string;
  readonly target: Element;

  constructor(root: HTMLElement) {
    this.root = root;
    const target = document.querySelector(root.dataset.target ?? 'html');
    if (!root.dataset.attr || !target)
      throw new Error('[facade] attr-switch needs data-attr and a data-target that exists');
    this.attr = root.dataset.attr;
    this.target = target;
    root.addEventListener('change', (event) => {
      const input = event.target;
      if (input instanceof HTMLInputElement && input.type === 'radio') this.apply(input.value);
    });
    const checked = root.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    if (checked) this.apply(checked.value);
  }

  apply(value: string): void {
    if (value) this.target.setAttribute(this.attr, value);
    else this.target.removeAttribute(this.attr);
    emit(this.root, 'attr-switch', { target: this.target, attr: this.attr, value });
  }
}

export default (el: HTMLElement): AttrSwitch => new AttrSwitch(el);
