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

// Registers repaint the desk, sheets, headings and highlighter: contrast and target size again, on
// every page in each register. Markup doesn't change, so the other axe rules needn't run again.
for (const register of ['expressive', 'editorial', 'quiet']) {
  test.describe(`axe register ${register}`, () => {
    for (const path of playgroundPages()) {
      test(`${slug(path)} (${register})`, async ({ page }) => {
        test.slow(path.startsWith('/playground/v2/'));
        await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        for (const theme of ['light', 'dark'] as const) {
          await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
          await page.evaluate(
            ([r, t]) => {
              document.documentElement.dataset.register = r;
              document.documentElement.dataset.theme = t;
              // quiet pages are the dense ones
              if (r === 'quiet') document.documentElement.dataset.density = 'compact';
            },
            [register, theme],
          );
          // Reduced motion's 0.01ms transitions restart at each level an inherited colour passes.
          await page.waitForTimeout(150);
          const { violations } = await new AxeBuilder({ page })
            .withRules(['color-contrast', 'target-size', 'link-in-text-block'])
            .analyze();
          expect(
            violations.flatMap((v) =>
              v.nodes.map((n) => `${theme} ${v.id}: ${n.target.join(' ')}`),
            ),
          ).toEqual([]);
        }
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
