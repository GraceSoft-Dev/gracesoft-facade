import { expect, test } from '@playwright/test';

test('playground loads', async ({ page }) => {
  await page.goto('/playground/');
  await expect(page.locator('h1')).toBeVisible();
});
