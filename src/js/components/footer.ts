/**
 * Footer: responsive behaviour for the site footer. Ported from gracesoft-facade-static.
 *
 * <footer data-site-footer data-component="footer" data-breakpoint="768">
 *   <details data-footer-group open><summary><h2>Group</h2></summary><ul>…</ul></details>
 *   <span data-footer-year></span>
 *   <form data-newsletter>…<p data-newsletter-status role="status"></p></form>
 *   <div data-footer-locale><select>…</select></div>
 *   <a data-back-to-top href="#main">Back to top</a>
 * </footer>
 *
 * Below the breakpoint, link groups collapse into accordions; at/above it they are always open.
 * Fills the current year; newsletter validation + status; back-to-top scroll (respects reduced
 * motion) that moves focus.
 * State hooks: footer[data-mode="mobile|desktop"], details[data-static]
 * Events: facade:footer-subscribe { email }, facade:locale-change { locale }
 */
import { emit, onMedia, prefersReducedMotion, readOptions } from '../core/utils';

const DEFAULTS = { breakpoint: 768 };

export class Footer {
  readonly footer: HTMLElement;
  readonly options: typeof DEFAULTS;
  readonly groups: HTMLDetailsElement[];
  private readonly preventToggle: (e: Event) => void;
  private readonly unwatch: () => void;

  constructor(footer: HTMLElement) {
    this.footer = footer;
    this.options = readOptions(footer, DEFAULTS);
    this.groups = [...footer.querySelectorAll<HTMLDetailsElement>('details[data-footer-group]')];

    this.preventToggle = (e) => {
      const summary = e.currentTarget as HTMLElement;
      if (summary.parentElement?.hasAttribute('data-static')) e.preventDefault();
    };
    this.groups.forEach((g) =>
      g.querySelector('summary')?.addEventListener('click', this.preventToggle),
    );

    this.unwatch = onMedia(`(min-width: ${this.options.breakpoint}px)`, (desktop) =>
      this.setMode(desktop ? 'desktop' : 'mobile'),
    );

    this.setupYear();
    this.setupNewsletter();
    this.setupLocale();
    this.setupBackToTop();
  }

  setMode(mode: 'mobile' | 'desktop'): void {
    this.footer.dataset.mode = mode;
    for (const group of this.groups) {
      const summary = group.querySelector('summary');
      if (mode === 'desktop') {
        group.open = true;
        group.dataset.static = '';
        summary?.setAttribute('tabindex', '-1');
      } else {
        group.open = false;
        delete group.dataset.static;
        summary?.removeAttribute('tabindex');
      }
    }
  }

  private setupYear(): void {
    this.footer.querySelectorAll('[data-footer-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  private setupNewsletter(): void {
    this.footer.querySelectorAll<HTMLFormElement>('form[data-newsletter]').forEach((form) => {
      const status = form.querySelector<HTMLElement>('[data-newsletter-status]');
      const input = form.querySelector<HTMLInputElement>('input[type="email"]');
      if (!input) return;
      const say = (text: string) => {
        if (status) status.textContent = text;
      };

      form.addEventListener('submit', (event) => {
        const valid = input.checkValidity();
        input.setAttribute('aria-invalid', String(!valid));
        if (!valid) {
          event.preventDefault();
          say(
            input.validity.valueMissing
              ? 'Enter your email address.'
              : 'Enter an email address like name@example.com.',
          );
          input.focus();
          return;
        }
        const proceed = emit(form, 'footer-subscribe', { email: input.value });
        if (proceed && form.getAttribute('action') === '#') {
          event.preventDefault();
          say(`Thanks! ${input.value} is subscribed. (Demo: nothing was sent.)`);
          form.reset();
        }
      });
    });
  }

  private setupLocale(): void {
    this.footer
      .querySelectorAll<HTMLSelectElement>('[data-footer-locale] select')
      .forEach((select) => {
        select.addEventListener('change', () =>
          emit(select, 'locale-change', { locale: select.value }),
        );
      });
  }

  private setupBackToTop(): void {
    this.footer.querySelectorAll<HTMLAnchorElement>('[data-back-to-top]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        const href = link.getAttribute('href') ?? '';
        const target =
          (href.startsWith('#') && href.length > 1
            ? document.querySelector<HTMLElement>(href)
            : null) ?? document.body;
        target.focus({ preventScroll: true });
      });
    });
  }

  destroy(): void {
    this.unwatch();
    for (const group of this.groups) {
      group.querySelector('summary')?.removeEventListener('click', this.preventToggle);
      group.open = true;
      delete group.dataset.static;
    }
  }
}

export default (el: HTMLElement): Footer => new Footer(el);
