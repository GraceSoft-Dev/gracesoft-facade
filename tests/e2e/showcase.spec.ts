import { expect, test, type Page } from '@playwright/test';

// The simulated sites (scripts/playground-showcase.mjs) and the playground's back links.
const COMPONENTS = [
  'accordion',
  'attr-switch',
  'carousel',
  'combobox',
  'disclosure',
  'dismissible',
  'dropdown',
  'footer',
  'form-validation',
  'heading-anchors',
  'kanban',
  'menu',
  'modal',
  'popover',
  'responsive-table',
  'scrollspy',
  'sortable-table',
  'stepper',
  'tabs',
  'theme-switcher',
  'toaster',
  'toc',
  'tooltip',
  'tree-view',
];
const BLOCKS = [
  'alert',
  'badge',
  'banner',
  'btn',
  'card',
  'checkbox',
  'dialog',
  'empty',
  'field',
  'footer',
  'header',
  'icon',
  'input',
  'logo',
  'nav',
  'plan',
  'pricing',
  'radio',
  'select',
  'stage-badge',
  'switch',
  'table',
  'tag',
  'textarea',
  'theme-toggle',
].map((b) => `gs-${b}`);
/** Attribute-only components (no JavaScript, no class). */
const ATTRIBUTES = [
  'button-group',
  'button-toolbar',
  'close',
  'floating',
  'input-group',
  'kanban-progress',
  'list-group',
  'nav',
  'pagination',
  'skeleton',
].map((a) => `data-${a}`);
const EVERYTHING = [...COMPONENTS, ...BLOCKS, ...ATTRIBUTES, 'progress'];
const BRAND = [
  '/playground/brand.html',
  ...['product', 'workspace', 'pricing', 'account'].map((s) => `/playground/brand/${s}.html`),
];

/** Every initialised component, class, data attribute and <progress> on the page. */
async function inventory(page: Page, path: string): Promise<string[]> {
  await page.goto(path);
  await expect(page.locator('[data-component]:not([data-initialised])')).toHaveCount(0);
  await expect(page.locator('i[data-gs-icon]:not(:has(svg)):empty')).toHaveCount(0);
  return page.evaluate(() => [
    ...[...document.querySelectorAll<HTMLElement>('[data-component]')].flatMap((el) =>
      el.dataset.component!.split(' '),
    ),
    ...[...document.querySelectorAll('main *')].flatMap((el) => [
      ...el.getAttributeNames().filter((a) => a.startsWith('data-')),
    ]),
    ...(document.querySelector('progress') ? ['progress'] : []),
    ...[...document.querySelectorAll('[class]')].flatMap((el) => [...el.classList]),
  ]);
}

test('Theming shows every component on one page', async ({ page, request }) => {
  const registry = await (await request.get('/dist/components.json')).json();
  expect(registry).toEqual(COMPONENTS); // a new component belongs in the showcases
  const found = await inventory(page, '/playground/theme.html');
  expect(EVERYTHING.filter((c) => !found.includes(c))).toEqual([]);
});

test('Theming: the accent select re-themes the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/playground/theme.html');
  const button = page.locator('.sc-hero .gs-btn--primary');
  const background = () => button.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await background()).toBe('rgb(55, 42, 172)');
  await page.getByLabel('Accent').selectOption('blue');
  await expect.poll(background).toBe('rgb(29, 78, 216)');
  await page.getByLabel('Accent').selectOption('');
  await expect.poll(background).toBe('rgb(55, 42, 172)');
});

test('Brand shows every component across its pages', async ({ page }) => {
  const found: string[] = [];
  for (const path of BRAND) found.push(...(await inventory(page, path)));
  expect(EVERYTHING.filter((c) => !found.includes(c))).toEqual([]);
});

test('Brand pages link to each other', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(BRAND[0]);
  for (const name of ['Product', 'Workspace', 'Pricing', 'Account']) {
    await page.locator('header').getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  }
});

test('demo forms stay on the page', async ({ page }) => {
  await page.goto('/playground/brand/pricing.html');
  const form = page.getByRole('form', { name: 'Book a demo' });
  await form.getByRole('button', { name: 'Book a demo' }).click();
  await expect(form.getByText('Enter your email address').first()).toBeVisible();
  await form.getByLabel('Work email').fill('ada@example.com');
  await form.getByRole('button', { name: 'Book a demo' }).click();
  await expect(page.locator('.gs-toast')).toContainText('nothing was sent');
  expect(new URL(page.url()).pathname).toBe('/playground/brand/pricing.html');
});

for (const path of ['/playground/theme.html', ...BRAND]) {
  test(`${path} links back to the playground`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole('link', { name: 'Back to playground' }).click();
    await expect(page).toHaveURL(/\/playground\/$/);
  });
}

test('component pages link back to the component index', async ({ page }) => {
  await page.goto('/playground/components/');
  const hrefs = await page
    .locator('.pg-index a')
    .evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    await page.goto(href);
    await page.getByRole('link', { name: 'Back to components' }).click();
    await expect(page).toHaveURL(/\/playground\/components\/$/);
  }
});
