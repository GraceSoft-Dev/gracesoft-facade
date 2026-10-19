import { expect, test, type Page } from '@playwright/test';

/**
 * Records the theme at the moment <body> is created, i.e. before first paint.
 * If data-theme is already correct then, there is no flash of the wrong theme.
 */
async function recordThemeAtBody(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __themeAtBody?: string | null };
    new MutationObserver((_, obs) => {
      if (document.body) {
        w.__themeAtBody = document.documentElement.getAttribute('data-theme');
        obs.disconnect();
      }
    }).observe(document, { childList: true, subtree: true });
  });
}

async function collectCspViolations(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __csp: string[] };
    w.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      w.__csp.push(`${e.violatedDirective}: ${e.blockedURI}`),
    );
  });
}

const scenarios = [
  { stored: 'light', os: 'dark', expected: 'light' },
  { stored: 'dark', os: 'light', expected: 'dark' },
  { stored: null, os: 'dark', expected: 'dark' },
  { stored: null, os: 'light', expected: 'light' },
] as const;

for (const csp of ['nonce', 'hash'] as const) {
  test.describe(`theme-init under strict CSP (${csp})`, () => {
    for (const s of scenarios) {
      test(`no flash: stored=${s.stored ?? 'system'}, OS=${s.os}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: s.os });
        if (s.stored) {
          await page.addInitScript((v) => localStorage.setItem('gs-theme', v), s.stored);
        }
        await recordThemeAtBody(page);
        await collectCspViolations(page);
        await page.goto(`/playground/theme.html${csp === 'hash' ? '?csp=hash' : ''}`);

        const atBody = await page.evaluate(
          () => (window as unknown as { __themeAtBody: string }).__themeAtBody,
        );
        expect(atBody).toBe(s.expected);
        const violations = await page.evaluate(
          () => (window as unknown as { __csp: string[] }).__csp,
        );
        expect(violations).toEqual([]);
      });
    }
  });
}

test('a tampered inline script is blocked by the hash CSP (hash is enforced)', async ({ page }) => {
  // Sanity check that the CSP is real: an unknown inline script must not run.
  await collectCspViolations(page);
  await page.goto('/playground/theme.html?csp=hash');
  const ran = await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.__evil = true';
    document.head.appendChild(s);
    return (window as unknown as { __evil?: boolean }).__evil === true;
  });
  expect(ran).toBe(false);
});

test('toggle cycles Light → Dark → System and persists across reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/playground/theme.html');
  const toggle = page.locator('[data-gs-theme-toggle]');
  const html = page.locator('html');

  await page.locator('[data-gs-theme-set="light"]').click();
  await expect(toggle).toHaveAccessibleName('Theme: Light. Switch to dark.');

  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAccessibleName('Theme: Dark. Switch to system.');
  await expect(page.locator('.gs-theme-toggle__icon--dark')).toBeVisible();

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('gs-theme'))).toBe('dark');

  await toggle.click();
  await expect(html).toHaveAttribute('data-gs-theme-choice', 'system');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.gs-theme-toggle__icon--system')).toBeVisible();
  await expect(page.locator('[data-gs-announcer]')).toHaveText('Theme: System (light)');
});

test('system mode follows OS changes live', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/playground/theme.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('changing theme in one tab updates other tabs', async ({ context }) => {
  const a = await context.newPage();
  const b = await context.newPage();
  await a.goto('/playground/theme.html');
  await b.goto('/playground/theme.html');
  await a.locator('[data-gs-theme-set="dark"]').click();
  await expect(b.locator('html')).toHaveAttribute('data-theme', 'dark');
  await a.locator('[data-gs-theme-set="light"]').click();
  await expect(b.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('works without errors when localStorage is blocked', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/playground/theme.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('[data-gs-theme-set="light"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(errors).toEqual([]);
});
