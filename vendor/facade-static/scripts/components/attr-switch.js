/**
 * Attribute switch — radios that set one attribute on a target element.
 * Used by the register harness to flip theme, register and density at run time.
 *
 *   <fieldset data-component="attr-switch" data-target="#harness" data-attr="data-density">
 *     <legend>Density</legend>
 *     <label><input type="radio" name="density" value="compact"> Compact</label>
 *     <label><input type="radio" name="density" value="" checked> Default</label>
 *   </fieldset>
 *
 * An empty value removes the attribute. The checked radio on load is applied straight away.
 * Fires `facade:attr-switch` ({ target, attr, value }) on the fieldset.
 */
export class AttrSwitch {
    /** @param {HTMLElement} root */
    constructor(root) {
        this.root = root;
        this.attr = root.dataset.attr;
        this.target = document.querySelector(root.dataset.target ?? "html");
        if (!this.attr || !this.target) throw new Error("attr-switch needs data-attr and a data-target that exists");
        root.addEventListener("change", (event) => {
            if (event.target instanceof HTMLInputElement && event.target.type === "radio") this.apply(event.target.value);
        });
        const checked = root.querySelector('input[type="radio"]:checked');
        if (checked) this.apply(checked.value);
    }

    /** @param {string} value */
    apply(value) {
        if (value) this.target.setAttribute(this.attr, value);
        else this.target.removeAttribute(this.attr);
        this.root.dispatchEvent(new CustomEvent("facade:attr-switch", {
            bubbles: true,
            detail: { target: this.target, attr: this.attr, value },
        }));
    }
}

export default function init(root) {
    return new AttrSwitch(root);
}
