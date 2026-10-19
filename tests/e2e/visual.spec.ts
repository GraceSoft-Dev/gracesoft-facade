import { expect, test } from '@playwright/test';
import { playgroundPages, slug } from './pages';

// Visual regression: every playground page in both themes. Baselines are per platform.
for (const theme of ['light', 'dark'] as const) {
  test.describe(`@visual ${theme}`, () => {
    for (const path of playgroundPages()) {
      test(`${slug(path)} (${theme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        // Fix the stage banner open and the theme choice so screenshots are deterministic.
        await page.addInitScript(() => sessionStorage.clear());
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${slug(path)}-${theme}.png`, { fullPage: true });
      });
    }
  });
}
