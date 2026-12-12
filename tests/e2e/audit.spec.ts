import { expect, test } from '@playwright/test';
import { playgroundPages, slug } from './pages';

// Static's smoke audit (playground/audit.js) on every page: what axe doesn't report as blocking
// (tables without a name, skipped heading levels, two landmarks with the same name).
for (const path of playgroundPages()) {
  test(`${slug(path)} passes static's audit`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('[data-component]:not([data-initialised])')).toHaveCount(0);
    const found = await page.evaluate(async () => {
      const { issues } = await import(/* @vite-ignore */ '/playground/audit.js' as string);
      return [...new Set(issues(document) as string[])];
    });
    // The registers page shows one panel in three registers, on purpose.
    const allowed = path.endsWith('/layout/registers.html') ? /^duplicate landmark/ : /^$/;
    expect(found.filter((issue) => !allowed.test(issue))).toEqual([]);
  });
}
