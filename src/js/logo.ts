import { THEME_EVENT } from './theme';

// Logos/wordmarks are referenced by filename only. `<img data-gs-logo src="/brand/logo.svg">`
// shows `/brand/logo.dark.svg` in dark mode when that file exists, and keeps the light file otherwise.
// Override the dark file with `data-gs-logo-dark="<url>"`, or disable with `data-gs-logo-dark="none"`.
// For no-flash server rendering, use the `.gs-logo-swap` markup from `@gracesoft-dev/facade/server`.

const missing = new Set<string>();
let initialised = false;

/** `/brand/logo.svg` → `/brand/logo.dark.svg` (query strings and hashes preserved). */
export function darkVariant(src: string): string {
  return src.replace(/(\.[a-z0-9]+)([?#].*)?$/i, '.dark$1$2');
}

function update(img: HTMLImageElement, theme: string): void {
  const light = img.dataset.gsLogoLight ?? img.getAttribute('src') ?? '';
  if (!light) return;
  img.dataset.gsLogoLight = light;
  const override = img.dataset.gsLogoDark;
  if (override === 'none') return;
  const dark = override || darkVariant(light);
  const want = theme === 'dark' && !missing.has(dark) ? dark : light;
  if (img.getAttribute('src') === want) return;
  if (want === dark) {
    img.addEventListener(
      'error',
      () => {
        missing.add(dark);
        img.setAttribute('src', light);
      },
      { once: true },
    );
  }
  img.setAttribute('src', want);
}

export function updateLogos(theme = document.documentElement.dataset.theme ?? 'light'): void {
  document
    .querySelectorAll<HTMLImageElement>('img[data-gs-logo]')
    .forEach((img) => update(img, theme));
}

export function initLogos(): void {
  updateLogos();
  if (initialised) return;
  initialised = true;
  document.addEventListener(THEME_EVENT, (e) =>
    updateLogos((e as CustomEvent<{ theme: string }>).detail.theme),
  );
}
