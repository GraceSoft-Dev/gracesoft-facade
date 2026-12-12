import { expect, test, type Page } from '@playwright/test';

// Placement, scrolling and joined edges: what jsdom can't lay out.
const go = async (page: Page, section: string) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/playground/components/${section}.html`);
  await expect(page.locator('[data-component]:not([data-initialised])')).toHaveCount(0);
};
const box = async (page: Page, selector: string) =>
  (await page.locator(selector).first().boundingBox())!;

test('a popover opens beside its button and closes on Escape', async ({ page }) => {
  await go(page, 'overlays');
  for (const [id, side] of [
    ['overlays-plan', 'bottom'],
    ['overlays-right', 'right'],
  ]) {
    await page.locator(`[popovertarget="${id}"]`).click();
    await expect(page.locator(`#${id}`)).toHaveAttribute('data-side', side);
    const button = await box(page, `[popovertarget="${id}"]`);
    const pop = await box(page, `#${id}`);
    const gap =
      side === 'bottom' ? pop.y - button.y - button.height : pop.x - button.x - button.width;
    expect(gap).toBeCloseTo(8, 0);
    await page.keyboard.press('Escape');
    await expect(page.locator(`#${id}`)).toBeHidden();
  }
});

test('a tooltip sits by its button, and flips at the edge of the screen', async ({ page }) => {
  await go(page, 'overlays');
  const button = page.getByRole('button', { name: 'Top', exact: true });
  const tip = page.getByRole('tooltip');
  await button.focus();
  await expect(tip).toHaveAttribute('data-side', 'top');
  const [b, t] = [(await button.boundingBox())!, (await tip.boundingBox())!];
  expect(b.y - t.y - t.height).toBeCloseTo(8, 0);
  await button.evaluate((el) =>
    Object.assign(el.style, { position: 'fixed', top: '0', left: '0' }),
  );
  await button.blur();
  await button.focus();
  await expect(tip).toHaveAttribute('data-side', 'bottom');
});

test('a drawer fills its edge', async ({ page }) => {
  await go(page, 'overlays');
  await page.locator('[data-modal-open="overlays-left"]').click();
  expect(await box(page, '#overlays-left')).toMatchObject({ x: 0, y: 0, height: 720 });
  await page.getByRole('button', { name: 'Close' }).click();
  await page.locator('[data-modal-open="overlays-bottom"]').click();
  const sheet = await box(page, '#overlays-bottom');
  expect(sheet.y + sheet.height).toBeCloseTo(720, 0);
  expect(sheet.width).toBe(1280);
});

test('scrollspy follows the section being read', async ({ page }) => {
  await go(page, 'wayfinding');
  const current = page.locator('[data-component="scrollspy"] [aria-current="location"]');
  for (const id of ['way-plan', 'way-build']) {
    await page.locator(`#${id}`).evaluate((el) => {
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 200, behavior: 'instant' });
    });
    await expect(current).toHaveAttribute('href', `#${id}`);
  }
  await page.evaluate(() => window.scrollTo({ top: 1e6, behavior: 'instant' }));
  await expect(current).toHaveAttribute('href', '#way-launch');
});

test('input and button groups join without gaps', async ({ page }) => {
  await go(page, 'groups');
  const gaps = await page
    .locator('[data-input-group], [data-button-group]:not([data-orientation])')
    .evaluateAll((groups) =>
      groups.flatMap((g) =>
        [...g.children]
          .slice(1)
          .map((c, i) =>
            Math.round(
              c.getBoundingClientRect().left - g.children[i].getBoundingClientRect().right,
            ),
          ),
      ),
    );
  expect(gaps.length).toBeGreaterThan(3);
  // Neighbours share one edge: they overlap by it, or the add-on leaves its own side off.
  expect(gaps.filter((g) => g !== -1 && g !== 0)).toEqual([]);
});

test('a floating label moves up with a value', async ({ page }) => {
  await go(page, 'groups');
  const rest = await box(page, '[data-floating] label');
  await page.getByLabel('Email address').fill('a@b.co');
  await expect.poll(async () => (await box(page, '[data-floating] label')).y).toBeLessThan(rest.y);
});

test('kanban checklist bars are thin, on the top edge, and toggle', async ({ page }) => {
  await go(page, 'kanban');
  const bars = page.locator('[data-kanban-progress]');
  const card = await box(page, '[data-kanban-card]:has(progress)');
  const bar = await box(page, '[data-kanban-progress]');
  expect(bar.height).toBe(4);
  expect(bar.y - card.y).toBeLessThanOrEqual(1);
  const toggle = page.getByRole('button', { name: 'Checklist progress' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(bars.first()).toBeHidden();
  await toggle.click();
  await expect(bars.first()).toBeVisible();
});

test('the component index is a vertical list', async ({ page }) => {
  await page.goto('/playground/components/');
  const lefts = await page
    .locator('.pg-index li')
    .evaluateAll((items) => items.map((li) => li.getBoundingClientRect().left));
  expect(new Set(lefts).size).toBe(1);
});
