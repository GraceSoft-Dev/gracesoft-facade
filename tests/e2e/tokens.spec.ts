import { expect, test } from '@playwright/test';

test.describe('tokens.css + fonts.css only (no build step)', () => {
  test('renders with self-hosted fonts and zero external requests', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (req) => {
      if (!req.url().startsWith('http://localhost')) external.push(req.url());
    });

    await page.goto('/playground/tokens-only.html');
    await page.evaluate(() => document.fonts.ready);

    const loaded = await page.evaluate(() =>
      [...document.fonts]
        .filter((f) => f.status === 'loaded' && !f.family.includes('Fallback'))
        .map((f) => f.family),
    );
    expect(new Set(loaded.map((f) => f.replace(/"/g, '')))).toEqual(
      new Set(['Montserrat', 'Playfair Display', 'Source Code Pro']),
    );
    expect(external).toEqual([]);

    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(246, 240, 225)');
  });

  test('follows the OS dark preference without JS', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/playground/tokens-only.html');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(34, 29, 24)');
  });

  test('data-theme overrides the OS preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/playground/tokens-only.html');
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(246, 240, 225)');
  });
});
