import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open } from './helpers';

const check = async (page: Page, label: string) => {
  // Let opening animations finish, so colours are measured at rest.
  await page.waitForTimeout(700);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`), label).toEqual([]);
};

for (const [width, height] of [[390, 844], [1440, 900]] as const) {
  test.describe(`axe at ${width}px`, () => {
    test.use({ viewport: { width, height } });

    test('home page', async ({ page }) => {
      await open(page);
      await check(page, 'home');
    });

    test('with a service panel open', async ({ page }) => {
      await open(page);
      await page.locator('#services .tile', { hasText: 'Tax returns' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await check(page, 'service panel');
    });

    test('with the finder open, at each step', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Help me choose' }).click();
      await check(page, 'finder step 1');
      await page.getByRole('dialog').getByRole('button', { name: 'Sole trader' }).click();
      await check(page, 'finder step 2');
      await page.getByRole('dialog').getByRole('button', { name: 'Get my records in order' }).click();
      await check(page, 'finder result');
    });

    test('with form errors showing', async ({ page }) => {
      await open(page);
      await page.locator('#enquiry').scrollIntoViewIfNeeded();
      await page.getByRole('button', { name: 'Send enquiry' }).click();
      await expect(page.locator('[data-summary]')).toBeVisible();
      await check(page, 'form errors');
    });

    test('privacy, confirmation and not found pages', async ({ page }) => {
      for (const path of ['/privacy', '/enquiry-sent', '/404']) {
        await open(page, path);
        await check(page, path);
      }
    });

    if (width < 860) {
      test('with the menu open', async ({ page }) => {
        await open(page);
        await page.getByRole('button', { name: 'Menu' }).click();
        await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
        await check(page, 'menu');
      });

      test('with the action bar showing', async ({ page }) => {
        await open(page);
        await page.evaluate(() => document.querySelector('#who')!.scrollIntoView({ behavior: 'instant' }));
        await expect(page.locator('[data-action-bar]')).toBeVisible();
        await check(page, 'action bar');
      });
    }
  });
}

test('every control can be reached by keyboard, with a visible focus ring', async ({ page }) => {
  await open(page);
  const seen = new Set<string>();
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(async () => {
      // Focus can start a smooth scroll. Wait until the page is still.
      for (let last = -1, still = 0; still < 4; ) {
        await new Promise(requestAnimationFrame);
        still = scrollY === last ? still + 1 : 0;
        last = scrollY;
      }
      const el = document.activeElement as HTMLElement;
      const ring = getComputedStyle(el.matches('.picker-list input') ? el.closest('label')! : el);
      const box = el.getBoundingClientRect();
      return { inHead: !!el.closest('.site-head, .skip'), id: `${el.tagName}:${(el.textContent || el.getAttribute('aria-label') || el.id || '').trim().slice(0, 30)}`, outline: parseFloat(ring.outlineWidth), top: box.top, bottom: box.bottom, vh: innerHeight };
    });
    seen.add(info.id);
    expect(info.outline, info.id).toBeGreaterThanOrEqual(3);
    // The sticky header never covers the focused element.
    if (!info.inHead) expect(info.bottom, info.id).toBeGreaterThan(73);
    expect(info.top, info.id).toBeLessThan(info.vh);
  }
  expect(seen.size).toBeGreaterThan(30);
});

test('touch targets are at least 44px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main a, main button, main summary, main select, main input:not([type=hidden]):not([tabindex="-1"]), header a, footer a')]
      .filter((el) => el.offsetParent !== null && !el.closest('.prose, p'))
      .map((el) => {
        const target = el.matches('input[type=radio]') ? el.closest('label')! : el;
        const r = target.getBoundingClientRect();
        return { text: (el.textContent || el.getAttribute('aria-label') || el.id || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) };
      })
      .filter((t) => t.h < 44 || t.w < 44),
  );
  expect(small).toEqual([]);
});
