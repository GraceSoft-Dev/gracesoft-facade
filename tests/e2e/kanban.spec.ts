import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The kanban board in a real browser: pointer drags need layout, which jsdom doesn't have.
const URL = '/playground/v2/components/kanban.html';

const open = async (page: Page) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL);
  await expect(page.locator('#kanban-demo')).toHaveAttribute('data-initialised', 'kanban');
  await page.locator('#kanban-demo').scrollIntoViewIfNeeded();
};
const column = (page: Page, id: string) => page.locator(`#kanban-demo [data-id="${id}"]`);
const titles = (page: Page, id: string) =>
  column(page, id).locator('[data-kanban-title]').allTextContents();
const card = (page: Page, title: string) =>
  page.locator('#kanban-demo [data-kanban-card]').filter({ hasText: title });
const centre = async (page: Page, title: string) => {
  const box = (await card(page, title).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const dragTo = async (page: Page, title: string, target: string) => {
  const from = await centre(page, title);
  const to = await centre(page, target);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  // Above the target's middle: the card goes before it.
  await page.mouse.move(to.x, to.y - 12, { steps: 8 });
  await expect(page.locator('[data-kanban-ghost]')).toBeVisible();
  await expect(column(page, 'progress').locator('[data-kanban-marker]')).toBeVisible();
};

test.describe('kanban', () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test('drags a card to another column without opening it', async ({ page }) => {
    await open(page);
    await dragTo(page, 'Blog index page', 'Case studies template');
    await page.mouse.up();
    expect(await titles(page, 'progress')).toEqual([
      'Homepage hero and navigation',
      'Blog index page',
      'Case studies template',
      'Fix contact form spam',
    ]);
    await expect(column(page, 'backlog').locator('[data-kanban-count]')).toHaveText('2');
    await expect(column(page, 'progress').locator('[data-kanban-count]')).toHaveText('4');
    await expect(page.locator('#kanban-panel')).toBeHidden();
    await expect(page.locator('[data-kanban-ghost], [data-kanban-marker]')).toHaveCount(0);
  });

  test('Escape cancels a drag', async ({ page }) => {
    await open(page);
    const before = await titles(page, 'backlog');
    await dragTo(page, 'Blog index page', 'Case studies template');
    await page.keyboard.press('Escape');
    await page.mouse.up();
    expect(await titles(page, 'backlog')).toEqual(before);
    await expect(page.locator('[data-kanban-ghost]')).toHaveCount(0);
  });

  test('scrolls the columns when dragging to the edge', async ({ page }) => {
    await open(page);
    const list = page.locator('#kanban-demo [data-kanban-columns]');
    const box = (await list.boundingBox())!;
    const from = await centre(page, 'Blog index page');
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 10, from.y, { steps: 5 });
    await expect.poll(() => list.evaluate((el) => el.scrollLeft)).toBeGreaterThan(200);
    await page.mouse.up();
  });

  test('moves with the keyboard, and shows what to do', async ({ page }) => {
    await open(page);
    const grip = page.getByRole('button', { name: 'Move Blog index page' });
    await grip.focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#kanban-demo [data-kanban-status]')).toBeInViewport();
    expect((await new AxeBuilder({ page }).include('#kanban-demo').analyze()).violations).toEqual(
      [],
    );
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(grip).toBeFocused();
    expect((await titles(page, 'progress'))[1]).toBe('Blog index page');
  });

  test('moves with two clicks (WCAG 2.5.7)', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Move Blog index page' }).click();
    await column(page, 'review')
      .locator('header')
      .click({ position: { x: 20, y: 20 } });
    expect((await titles(page, 'review')).at(-1)).toBe('Blog index page');
  });

  test('opens, edits and saves a card; adds cards and columns', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Blog index page', exact: true }).click();
    const panel = page.locator('#kanban-panel');
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(Math.round(box.x + box.width)).toBe(1440);
    expect(Math.round(box.height)).toBe(1000);
    expect((await new AxeBuilder({ page }).include('#kanban-panel').analyze()).violations).toEqual(
      [],
    );
    await panel.getByLabel('Title').fill('Blog list');
    await panel.getByText('Green').click();
    await panel.getByRole('button', { name: 'Save card' }).click();
    await expect(panel).toBeHidden();
    await expect(card(page, 'Blog list')).toHaveAttribute('data-color', 'green');

    await page.getByLabel('New card in Backlog').fill('Fresh card');
    await page.keyboard.press('Enter');
    expect((await titles(page, 'backlog')).at(-1)).toBe('Fresh card');
    await page.getByLabel('New column').fill('Archive');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Archive' })).toBeVisible();
    await page.getByRole('button', { name: 'Delete Archive' }).click();
    await expect(page.getByRole('heading', { name: 'Archive' })).toHaveCount(0);
  });

  test('touch: the grip drags, the card face does not', async ({ browser }) => {
    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width: 800, height: 900 },
    });
    const page = await context.newPage();
    await open(page);
    const cdp = await context.newCDPSession(page);
    const touch = async (selector: string, dy: number) => {
      const box = (await page.locator(selector).first().boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const at = (type: 'touchStart' | 'touchMove' | 'touchEnd', py?: number) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: py === undefined ? [] : [{ x, y: py }],
        });
      await at('touchStart', y);
      for (let i = 1; i <= 5; i++) await at('touchMove', y + (dy * i) / 5);
      await page.waitForTimeout(100);
      await at('touchEnd');
    };
    const before = await titles(page, 'backlog');
    await touch('#kanban-demo [data-id="backlog"] [data-kanban-title]', -60);
    expect(await titles(page, 'backlog')).toEqual(before);
    await page.locator('#kanban-demo').scrollIntoViewIfNeeded();
    await touch('#kanban-demo [data-id="backlog"] [data-kanban-grip]', 110);
    expect((await titles(page, 'backlog'))[0]).not.toBe(before[0]);
    await context.close();
  });
});
