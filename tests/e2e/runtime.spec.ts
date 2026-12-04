import { expect, test } from '@playwright/test';

// V2-M6: the lazy 2.x runtime in a real browser under the playground's strict CSP
// (script-src 'self' + nonce, style-src 'self').
const URL = '/tests/e2e/fixtures/runtime.html';

test.describe('2.x runtime', () => {
  test('loads only the chunks the page uses, with no CSP violations', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const chunks: string[] = [];
    page.on('request', (r) => {
      const m = /\/dist\/components\/([\w-]+)\.js/.exec(r.url());
      if (m) chunks.push(m[1]);
    });
    await page.goto(URL);
    await expect(page.locator('html')).toHaveAttribute('data-ready', '');
    await expect(page.locator('[data-component="tabs"]')).toHaveAttribute(
      'data-initialised',
      'tabs',
    );
    expect(chunks.sort()).toEqual(['menu', 'modal', 'tabs']);
    expect(errors).toEqual([]);
  });

  test('tabs, menu and modal work from the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(URL);
    await expect(page.locator('[data-component="tabs"]')).toHaveAttribute(
      'data-initialised',
      'tabs',
    );

    await page.getByRole('tab', { name: 'One' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#p1')).toBeHidden();

    await expect(page.locator('nav')).toHaveAttribute('data-initialised', 'menu');
    await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    const trigger = page.getByRole('button', { name: 'Products' });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('link', { name: 'Alpha' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();

    const opener = page.getByRole('button', { name: 'Open dialog' });
    await opener.click();
    await expect(page.locator('#dlg')).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(page.locator('#dlg')).not.toHaveAttribute('open', '');
    await expect(opener).toBeFocused();
  });

  test('collapses the menu on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 });
    await page.goto(URL);
    const toggle = page.getByRole('button', { name: 'Menu' });
    await expect(toggle).toBeVisible();
    await expect(page.locator('[data-menu-list]')).toBeHidden();
    await toggle.click();
    await expect(page.locator('[data-menu-list]')).toBeVisible();
  });

  test('initialises components added later and fills icon hosts', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('[data-icon="search"] svg use')).toHaveAttribute(
      'href',
      '/dist/icons/lucide.svg#search',
    );
    await page.evaluate(() => {
      document.querySelector('#later')!.innerHTML =
        '<button type="button" data-component="disclosure" aria-controls="more" aria-expanded="false">More</button><div id="more">x</div>';
    });
    await expect(page.locator('#more')).toBeHidden();
    await page.getByRole('button', { name: 'More' }).click();
    await expect(page.locator('#more')).toBeVisible();
  });
});
