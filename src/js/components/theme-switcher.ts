/**
 * Theme switcher: System / Light / Dark radio group. Ported from gracesoft-facade-static, wired
 * to Facade's theme API (theme.ts) so it shares storage, <html> state and events with the 1.x
 * `gs-theme-toggle` and `data-gs-theme-set` controls.
 *
 * <fieldset data-component="theme-switcher">
 *   <legend>Theme</legend>
 *   <label><input type="radio" name="theme" value="system" checked> System</label>
 *   <label><input type="radio" name="theme" value="light"> Light</label>
 *   <label><input type="radio" name="theme" value="dark"> Dark</label>
 * </fieldset>
 *
 * Native radios give the keyboard behaviour and fieldset/legend the group name: no extra ARIA.
 * Events: facade:themechange { theme: "system"|"light"|"dark", resolved: "light"|"dark" }
 *         (plus 1.x gs:themechange on document, from theme.ts)
 * API:    instance.set(theme), instance.theme, instance.resolved
 */
import { emit } from '../core/utils';
import {
  getThemeChoice,
  resolveTheme,
  setTheme,
  THEME_EVENT,
  type Theme,
  type ThemeChoice,
} from '../theme';

const THEMES: readonly string[] = ['system', 'light', 'dark'];
const isChoice = (v: string): v is ThemeChoice => THEMES.includes(v);

export class ThemeSwitcher {
  readonly el: HTMLElement;
  readonly radios: HTMLInputElement[];
  private readonly onTheme: () => void;

  constructor(el: HTMLElement) {
    this.el = el;
    this.radios = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')].filter((r) =>
      isChoice(r.value),
    );

    this.sync();
    el.addEventListener('change', (e) => {
      const radio = e.target as HTMLInputElement;
      if (this.radios.includes(radio) && isChoice(radio.value)) this.set(radio.value);
    });
    // Any theme change (another control, the OS while on System) keeps the radios in step.
    this.onTheme = () => this.sync();
    document.addEventListener(THEME_EVENT, this.onTheme);
  }

  get theme(): ThemeChoice {
    return getThemeChoice();
  }

  get resolved(): Theme {
    return resolveTheme(this.theme);
  }

  set(theme: ThemeChoice): void {
    if (!isChoice(theme)) return;
    setTheme(theme);
    this.sync();
    emit(this.el, 'themechange', { theme, resolved: this.resolved });
  }

  /** Check the radio that matches the current choice. */
  sync(): void {
    const current = this.theme;
    for (const radio of this.radios) radio.checked = radio.value === current;
  }

  destroy(): void {
    document.removeEventListener(THEME_EVENT, this.onTheme);
  }
}

export default (el: HTMLElement): ThemeSwitcher => new ThemeSwitcher(el);
