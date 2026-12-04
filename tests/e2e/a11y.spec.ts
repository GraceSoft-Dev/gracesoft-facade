import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { playgroundPages, slug } from './pages';

// axe-core on every playground page, both themes. Fails on serious/critical violations.
for (const theme of ['light', 'dark'] as const) {
  test.describe(`axe ${theme}`, () => {
    for (const path of playgroundPages()) {
      test(`${slug(path)} (${theme})`, async ({ page }) => {
        // The 2.x reference pages are long: axe needs more than 30s on a loaded CI runner.
        test.slow(path.startsWith('/playground/v2/'));
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        const blocking = results.violations
          .filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
          }));
        expect(blocking).toEqual([]);
      });
    }
  });
}

test('the open dialog has no violations (both themes)', async ({ page }) => {
  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto('/playground/components/dialog.html');
    await page.getByRole('button', { name: 'Delete project…' }).click();
    const results = await new AxeBuilder({ page }).include('#pg-dialog').analyze();
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);
  }
});

test('the open mobile menu has no violations', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/playground/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const results = await new AxeBuilder({ page }).include('.gs-header').analyze();
  expect(
    results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([]);
});
