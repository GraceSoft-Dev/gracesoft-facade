import { expect, test } from '@playwright/test';

test.describe('icons', () => {
  test('data-gs-icon placeholders render Lucide and every Phosphor weight from same-origin sprites', async ({
    page,
  }) => {
    const sprites = new Set<string>();
    page.on('response', (r) => {
      if (r.url().includes('/dist/icons/'))
        sprites.add(`${r.status()} ${new URL(r.url()).pathname}`);
    });
    await page.goto('/playground/components/icons.html');
    await expect(page.locator('[data-gs-icon]')).toHaveCount(0);

    const icons = page.locator('svg.gs-icon[data-icon]');
    expect(await icons.count()).toBeGreaterThanOrEqual(11);
    // Every icon actually paints (the <use> resolved to a symbol with geometry).
    await expect
      .poll(() =>
        icons.evaluateAll((els) =>
          els.every((el) => {
            const box = (el.querySelector('use') as SVGGraphicsElement).getBBox();
            return box.width > 0 && box.height > 0;
          }),
        ),
      )
      .toBe(true);

    for (const set of ['lucide', 'ph', 'ph-thin', 'ph-light', 'ph-bold', 'ph-fill', 'ph-duotone'])
      expect(sprites).toContain(`200 /dist/icons/${set}.svg`);

    await expect(page.getByRole('img', { name: 'New' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
  });

  test('icons inherit the text colour (currentColor)', async ({ page }) => {
    await page.goto('/playground/components/icons.html');
    const colours = await page
      .locator('.gs-btn--primary svg.gs-icon')
      .evaluate((svg) => [getComputedStyle(svg).color, getComputedStyle(svg.parentElement!).color]);
    expect(colours[0]).toBe(colours[1]);
  });

  test('icon browser searches, switches sets and copies a snippet', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/playground/icons.html');
    const tiles = page.locator('.pg-icon-tile');
    await expect(tiles).toHaveCount(240);
    await expect(page.locator('[data-pg-icon-count]')).toContainText('Lucide icons');

    await page.getByLabel('Search').fill('house');
    await expect(tiles.filter({ hasText: /^house$/ })).toHaveCount(1);

    await page.getByLabel('Set').selectOption('ph-bold');
    await expect(page.locator('[data-pg-icon-count]')).toContainText('Phosphor Bold');
    const house = tiles.filter({ hasText: /^house$/ });
    await expect(house.locator('use')).toHaveAttribute('href', '/dist/icons/ph-bold.svg#house');

    await house.click();
    await expect(page.locator('.gs-toast')).toContainText('<i data-gs-icon="ph-bold:house"></i>');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      '<i data-gs-icon="ph-bold:house"></i>',
    );

    await page.getByLabel('Copy as').selectOption('blade');
    await house.click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      '<x-gs::icon name="ph-bold:house" />',
    );
  });

  test('"Show more" pages through a whole set', async ({ page }) => {
    await page.goto('/playground/icons.html?set=ph-fill');
    const tiles = page.locator('.pg-icon-tile');
    await expect(tiles).toHaveCount(240);
    await page.getByRole('button', { name: 'Show more' }).click();
    await expect(tiles).toHaveCount(480);
  });
});
