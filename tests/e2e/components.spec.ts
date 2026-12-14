import { expect, test } from '@playwright/test';
import { playgroundPages, slug } from './pages';

test.describe('density', () => {
  // The playground's own selector, on gs-* components (2.x markup reads the same tokens).
  for (const [path, selector] of [
    ['/playground/components/buttons.html', '.gs-btn'],
    ['/playground/components/buttons.html', '.gs-btn--sm'],
    ['/playground/components/forms.html', '.gs-input'],
    ['/playground/components/cards.html', '.gs-card__body'],
    ['/playground/components/table.html', '.gs-table td'],
    ['/playground/components/alerts.html', '.gs-alert'],
    ['/playground/components/empty.html', '.gs-empty'],
    ['/playground/components/pricing.html', '.gs-plan'],
    ['/playground/components/paper.html', '.sheet'],
  ] as const) {
    test(`changes ${selector}`, async ({ page }) => {
      await page.goto(path);
      const target = page.locator(`main ${selector}`).first();
      const heights: number[] = [];
      for (const label of ['compact', 'comfortable', 'spacious']) {
        await page.getByLabel('Density').selectOption({ label });
        heights.push((await target.boundingBox())!.height);
      }
      const [compact, comfortable, spacious] = heights as [number, number, number];
      expect(compact).toBeLessThan(comfortable);
      expect(comfortable).toBeLessThan(spacious);
      expect(compact).toBeGreaterThanOrEqual(24);
    });
  }
});

test.describe('buttons', () => {
  test('hover, active, focus-visible and disabled are visually distinct', async ({ page }) => {
    // Sample settled states, not colours mid-transition.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/playground/components/buttons.html');
    const btn = page.getByRole('button', { name: 'Primary' }).first();
    const style = () =>
      btn.evaluate(async (el) => {
        await new Promise((r) => setTimeout(r, 50)); // past reduced motion's 0.01ms transitions
        const s = getComputedStyle(el);
        return `${s.backgroundColor}|${s.outlineStyle}|${s.boxShadow}|${s.color}`;
      });
    const rest = await style();
    await btn.hover();
    const hover = await style();
    await page.mouse.down();
    const active = await style();
    await page.mouse.up();
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab'); // move focus somewhere first
    await btn.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const focus = await style();
    const disabled = await page.locator('button[disabled].gs-btn--primary').evaluate((el) => {
      const s = getComputedStyle(el);
      return `${s.backgroundColor}|${s.outlineStyle}|${s.boxShadow}|${s.color}`;
    });
    expect(new Set([rest, hover, active, focus, disabled]).size).toBe(5);
  });

  test('loading state blocks repeat clicks and is announced', async ({ page }) => {
    await page.goto('/playground/components/buttons.html');
    const btn = page.locator('[data-pg-loading-demo]');
    await expect(btn).toHaveAccessibleName('Click to load');
    await btn.click();
    // The label stays the accessible name while busy.
    await expect(btn).toHaveAccessibleName('Click to load');
    await expect(btn).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('[data-gs-announcer]')).toHaveText('Loading…');
    // While busy, clicks are swallowed and the button keeps focus.
    await btn.click({ force: true });
    await expect(btn).toBeFocused();
    await expect(btn).not.toHaveAttribute('aria-busy', 'true', { timeout: 3000 });
  });
});

test.describe('forms', () => {
  test('labels, help and errors are linked; submit validates', async ({ page }) => {
    await page.goto('/playground/components/forms.html');
    const email = page.getByRole('textbox', { name: 'Email (required)' });
    await expect(email).toHaveAccessibleDescription(
      'Enter a valid email address, like name@example.com. We never share your email.',
    );
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('textbox', { name: 'Full name' })).toHaveAccessibleDescription(
      'As it should appear on invoices.',
    );

    await email.fill('ada@example.com');
    await page.getByRole('button', { name: 'Save settings' }).click();
    await expect(email).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('.gs-toast')).toContainText('Settings saved.');
  });

  test('checkbox, radio and switch work with the keyboard', async ({ page }) => {
    await page.goto('/playground/components/forms.html');
    const digest = page.getByRole('checkbox', { name: 'Weekly digest' });
    await digest.focus();
    await page.keyboard.press('Space');
    await expect(digest).toBeChecked();
    const profile = page.getByRole('switch', { name: 'Public profile' });
    await profile.focus();
    await page.keyboard.press('Space');
    await expect(profile).toBeChecked();
    const monthly = page.getByRole('radio', { name: 'Monthly' });
    await monthly.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('radio', { name: 'Yearly (save 20%)' })).toBeChecked();
  });
});

test.describe('dialog', () => {
  test('traps focus, closes on Esc and returns focus to the trigger', async ({ page }) => {
    await page.goto('/playground/components/dialog.html');
    const trigger = page.getByRole('button', { name: 'Delete project…' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Delete project?' });
    await expect(dialog).toBeVisible();

    // Tab many times: focus never leaves the dialog.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('#pg-dialog'))).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('closes on backdrop click unless static', async ({ page }) => {
    await page.goto('/playground/components/dialog.html');
    await page.getByRole('button', { name: 'Delete project…' }).click();
    await page.mouse.click(5, 5);
    await expect(page.getByRole('dialog', { name: 'Delete project?' })).toBeHidden();

    await page.getByRole('button', { name: 'Static dialog…' }).click();
    await page.mouse.click(5, 5);
    await expect(page.getByRole('dialog', { name: 'Session expiring' })).toBeVisible();
    await page.getByRole('button', { name: 'Stay signed in' }).click();
    await expect(page.getByRole('dialog', { name: 'Session expiring' })).toBeHidden();
  });
});

test.describe('toast', () => {
  test('is announced via a live region and does not steal focus', async ({ page }) => {
    await page.goto('/playground/components/alerts.html');
    const trigger = page.getByRole('button', { name: 'Success toast' });
    await trigger.click();
    const region = page.locator('.gs-toast-region');
    await expect(region).toHaveAttribute('aria-live', 'polite');
    await expect(region.locator('.gs-toast')).toContainText('Your settings were updated.');
    await expect(trigger).toBeFocused();
    await region.getByRole('button', { name: 'Dismiss notification' }).click();
    await expect(region.locator('.gs-toast')).toHaveCount(0);
  });
});

test.describe('table', () => {
  test('scrolls horizontally inside its container on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/playground/components/table.html');
    const wrap = page.locator('.gs-table-wrap').first();
    const { scroll, client } = await wrap.evaluate((el) => ({
      scroll: el.scrollWidth,
      client: el.clientWidth,
    }));
    expect(scroll).toBeGreaterThan(client);
    const pageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(pageOverflow).toBe(false);
    // Keyboard users can reach and scroll the region.
    await wrap.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => wrap.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });
});

test.describe('mobile nav', () => {
  test('menu is keyboard and screen-reader accessible', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/playground/');
    const toggle = page.getByRole('button', { name: 'Menu' });
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Kitchen sink' })).toBeFocused();
    await expect(nav.getByRole('link', { name: 'Kitchen sink' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('desktop shows the nav without the toggle', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/playground/');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
  });
});

test.describe('responsive', () => {
  for (const width of [320, 768, 1440]) {
    for (const path of playgroundPages()) {
      test(`${slug(path)} has no horizontal scroll at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }
});

test.describe('layout', () => {
  for (const width of [1200, 1280, 1440]) {
    test(`2.x header: the menu and search box don't overlap at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/playground/v2/components/card.html');
      const header = page.locator('header[data-site-header]');
      await expect(header.locator('nav[data-mode="desktop"]')).toBeVisible();
      const lastItem = (await header.locator('nav > ul > li').last().boundingBox())!;
      const search = (await header.locator('search').boundingBox())!;
      const input = (await header.locator('input[type="search"]').boundingBox())!;
      expect(lastItem.x + lastItem.width).toBeLessThanOrEqual(search.x);
      expect(input.width).toBeGreaterThanOrEqual(80);
    });
  }

  test('form fields fill their form', async ({ page }) => {
    await page.goto('/playground/components/forms.html');
    const widths = await page
      .locator('main form > .gs-field')
      .evaluateAll((fields) =>
        fields.map((field) => [field.clientWidth, field.parentElement!.clientWidth]),
      );
    expect(widths.length).toBeGreaterThan(0);
    for (const [field, form] of widths) expect(field).toBe(form);
  });

  test('a long checkbox label stays beside its box', async ({ page }) => {
    await page.goto('/playground/v2/templates/sign-up.html');
    const box = (await page.locator('#su-terms').boundingBox())!;
    const label = (await page.locator('label[for="su-terms"]').boundingBox())!;
    expect(label.x).toBeGreaterThanOrEqual(box.x + box.width);
    expect(label.y).toBeLessThan(box.y + box.height);
  });

  test('kitchen-sink links line up', async ({ page }) => {
    await page.goto('/playground/');
    const [first, second] = await page
      .locator('.pg-toc a')
      .evaluateAll((links) => links.map((link) => link.getBoundingClientRect().top));
    expect(first).toBe(second);
  });
});

test.describe('print', () => {
  test('sortable tables keep their column headings', async ({ page }) => {
    await page.goto('/playground/v2/templates/dashboard.html');
    const headings = page.locator('table [data-sort-button]');
    await expect(headings.first()).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    for (const heading of await headings.all()) await expect(heading).toBeVisible();
    // Ordinary buttons still don't print.
    await expect(page.getByRole('button', { name: 'Export CSV' })).toBeHidden();
  });

  test('accordions keep their section titles', async ({ page }) => {
    await page.goto('/playground/v2/components/accordion.html');
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByText('What is included?').first()).toBeVisible();
  });
});

test.describe('page shell', () => {
  test('gs-page fills the viewport from the first paint; footer sits at the bottom', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 1400 });
    // Check before any script runs: the layout is pure CSS.
    await page.goto('/playground/reports/lighthouse-desktop.html', { waitUntil: 'commit' });
    await page.waitForSelector('footer.gs-footer', { state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    const { bodyHeight, footerBottom, viewport } = await page.evaluate(() => ({
      bodyHeight: document.body.getBoundingClientRect().height,
      footerBottom: document.querySelector('footer')!.getBoundingClientRect().bottom,
      viewport: window.innerHeight,
    }));
    expect(bodyHeight).toBeGreaterThanOrEqual(viewport);
    expect(Math.round(footerBottom)).toBe(viewport);
  });

  test('footer links to the mobile and desktop Lighthouse reports', async ({ page, request }) => {
    await page.goto('/playground/');
    const reports = page.getByRole('navigation', { name: 'Lighthouse reports' });
    for (const name of ['Lighthouse report (mobile)', 'Lighthouse report (desktop)']) {
      const href = await reports.getByRole('link', { name }).getAttribute('href');
      expect((await request.get(href!)).status(), name).toBe(200);
    }
  });
});

test.describe('colour variants', () => {
  const bg = (page: import('@playwright/test').Page, selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);

  test('cards, empty states, alerts, table headers and rows differ per colour', async ({
    page,
  }) => {
    await page.goto('/playground/');
    const variants = ['neutral', 'brand', 'success', 'warning', 'danger', 'info'];
    const groups: Record<string, string[]> = {
      card: variants.map((v) => `.gs-card--${v}`),
      empty: variants.map((v) => `.gs-empty--${v}`),
      row: variants.map((v) => `tr.gs-table__row--${v}`),
    };
    for (const [name, selectors] of Object.entries(groups)) {
      const colours = await Promise.all(selectors.map((s) => bg(page, s)));
      expect(new Set(colours).size, name).toBe(variants.length);
    }
    const brandAlert = await bg(page, '.gs-alert--brand');
    const infoAlert = await bg(page, '.gs-alert--info');
    expect(brandAlert).not.toBe(infoAlert);
    expect(await bg(page, '.gs-table--brand thead th')).toBe(brandAlert);
  });
});

test.describe('motion', () => {
  test('prefers-reduced-motion disables animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/playground/components/alerts.html');
    await page.getByRole('button', { name: 'Info toast' }).click();
    const duration = await page
      .locator('.gs-toast')
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
    expect(duration).toBeLessThan(0.01);
    const token = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--gs-duration-base').trim(),
    );
    expect(parseFloat(token)).toBe(0);
  });
});

test.describe('accent', () => {
  test('overriding --gs-accent re-themes accent elements', async ({ page }) => {
    await page.goto('/playground/components/buttons.html');
    const primary = page.getByRole('button', { name: 'Primary' }).first();
    const before = await primary.evaluate((el) => getComputedStyle(el).backgroundColor);
    await page.locator('[data-pg-accent]').fill('#115e59');
    expect(before).toBe('rgb(55, 42, 172)');
    // Poll: the background-color transition takes a moment.
    await expect
      .poll(() => primary.evaluate((el) => getComputedStyle(el).backgroundColor))
      .toBe('rgb(17, 94, 89)');
    await expect(page.locator('[data-pg-accent-report]')).toContainText('OK');
  });
});

test.describe('tailwind override', () => {
  test('w-full on gs-btn wins over component styles', async ({ page }) => {
    // Emulates the compiled Tailwind layer order: utilities are declared after components.
    // A constructed stylesheet stands in for Tailwind's output (inline <style> is blocked by CSP).
    await page.goto('/playground/components/buttons.html');
    const ratio = await page.evaluate(() => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync('@layer utilities { .w-full { width: 100%; } }');
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
      const btn = document.querySelector<HTMLElement>('.gs-btn--primary')!;
      btn.classList.add('w-full');
      return btn.getBoundingClientRect().width / btn.parentElement!.getBoundingClientRect().width;
    });
    expect(ratio).toBeGreaterThan(0.99);
  });
});
