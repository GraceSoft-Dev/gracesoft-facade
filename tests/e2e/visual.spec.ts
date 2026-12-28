import { expect, test } from '@playwright/test';
import { playgroundPages, slug } from './pages';

// Visual regression: every playground page in both themes. Baselines are per platform.
// The 2.x pages (/playground/v2/, ported from gracesoft-facade-static) are long reference pages
// whose content static owns: they're captured above the fold (header, hero, first examples),
// which keeps the baselines small and the screenshots fast.
// The longest page (the brand guide, 20,000px) needs two matching captures to make a baseline, and
// one takes several seconds on a CI runner: the default limits cut it off.
test.describe.configure({ timeout: 90_000 });
const CAPTURE_TIMEOUT = 45_000;

for (const theme of ['light', 'dark'] as const) {
  test.describe(`@visual ${theme}`, () => {
    for (const path of playgroundPages()) {
      test(`${slug(path)} (${theme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        // Fix the stage banner open and the theme choice so screenshots are deterministic.
        await page.addInitScript(() => sessionStorage.clear());
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${slug(path)}-${theme}.png`, {
          fullPage: !path.startsWith('/playground/v2/'),
          timeout: CAPTURE_TIMEOUT,
        });
      });
    }
  });
}

// What colour schemes don't cover: Windows high contrast, and paper. Key pages only.
const KEY_PAGES = [
  '/playground/components/buttons.html',
  '/playground/components/forms.html',
  '/playground/components/paper.html',
  '/playground/components/reading.html',
  '/playground/v2/templates/landing.html',
  '/playground/v2/templates/policy.html',
  '/playground/v2/templates/dashboard.html',
];
for (const [name, media] of [
  ['forced-colors', { forcedColors: 'active' }],
  ['print', { media: 'print' }],
] as const) {
  test.describe(`@visual ${name}`, () => {
    for (const path of KEY_PAGES) {
      test(`${slug(path)} (${name})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce', ...media });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        let fullPage = !path.startsWith('/playground/v2/');
        if (name === 'forced-colors' && fullPage) {
          // Chromium (Playwright 1.66) drops forced colours during a full-page capture, although
          // matchMedia still reports them. Grow the viewport to the page and capture that instead.
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({ width: page.viewportSize()!.width, height });
          fullPage = false;
        }
        await expect(page).toHaveScreenshot(`${slug(path)}-${name}.png`, {
          fullPage,
          timeout: CAPTURE_TIMEOUT,
          // The default (0.2) can't tell our cream paper from white, so a page that lost forced
          // colours would still pass.
          ...(name === 'forced-colors' && { threshold: 0.05 }),
        });
      });
    }
  });
}
