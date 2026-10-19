import { expect, test } from '@playwright/test';
import { playgroundPages, slug } from './pages';

// Every page runs under `default-src 'self'` (see scripts/serve.mjs).
for (const path of playgroundPages()) {
  test(`${slug(path)}: no third-party requests, no CSP violations, no cookies`, async ({
    page,
    context,
  }) => {
    const external: string[] = [];
    const errors: string[] = [];
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (!['localhost', '127.0.0.1'].includes(url.hostname) && url.protocol !== 'data:')
        external.push(r.url());
    });
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const w = window as unknown as { __csp: string[] };
      w.__csp = [];
      document.addEventListener('securitypolicyviolation', (e) =>
        w.__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
      );
    });

    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    // Exercise theme + stage behaviour so their storage use is covered.
    const setDark = page.locator('[data-gs-theme-set="dark"]');
    if (await setDark.count()) await setDark.first().click();

    expect(external).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp)).toEqual([]);
    expect(errors).toEqual([]);
    expect(await context.cookies()).toEqual([]);

    const storage = await page.evaluate(() => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
    }));
    for (const key of storage.local) expect(key).toBe('gs-theme');
    for (const key of storage.session) expect(key).toMatch(/^gs-dismissed:/);
  });
}

test('layout is stable while fonts load (CLS < 0.1)', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entry.hadRecentInput) w.__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  // Slow fonts down so the fallback faces are what first renders.
  await page.route('**/*.woff2', async (route) => {
    await new Promise((r) => setTimeout(r, 400));
    await route.continue();
  });
  await page.goto('/playground/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
  expect(cls).toBeLessThan(0.1);
});

test('text is visible while fonts load (font-display: swap)', async ({ page }) => {
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  await page.route('**/*.woff2', async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto('/playground/', { waitUntil: 'domcontentloaded' });
  const h1 = page.locator('h1');
  await expect(h1).toBeVisible();
  const box = await h1.boundingBox();
  expect(box!.width).toBeGreaterThan(50); // rendered with the fallback, not invisible
  release();
});
