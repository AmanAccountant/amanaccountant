// The site with the enquiry form switched off (src/content/features.ts).
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open, scrollWidthOverflow } from './helpers';
import { PHONE_SITE } from '../playwright.config';

test.use({ baseURL: PHONE_SITE });

test('the home page has no form or questionnaire, and shows the phone number', async ({ page }) => {
  await open(page);
  await expect(page.locator('form')).toHaveCount(0);
  await expect(page.locator('a[href*="/start"]')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/send an enquiry|make an enquiry|first enquiry/i);
  await expect(page.locator('#enquiry .phone')).toHaveAttribute('href', /^tel:\+44/);
});

test('every contact link leads to the phone number', async ({ page }) => {
  await open(page);
  await page.locator('.hero-actions .btn').click();
  await expect(page.locator('#enquiry .phone')).toBeInViewport();
  await page.locator('#services .tile').first().click();
  await page.locator('[data-service-panel] [data-ask-service]:visible').click();
  await expect(page.locator('[data-service-panel]')).not.toBeVisible();
  await expect(page.locator('#enquiry .phone')).toBeInViewport();
  await expect(page.locator('#enquiry .phone')).toBeFocused();
});

test('old form addresses go to the phone number, and a stray post is never reported as sent', async ({ page, request }) => {
  for (const path of ['/start', '/enquiry-sent', '/enquiry']) {
    await page.goto(path);
    await page.waitForURL('**/#enquiry');
  }
  const form = { name: 'x' };
  const json = await request.post('/enquiry', { form, headers: { Origin: PHONE_SITE, Accept: 'application/json' } });
  expect(json.status()).toBe(503);
  expect((await json.json()).ok).toBe(false);
  const plain = await request.post('/enquiry', { form, headers: { Origin: PHONE_SITE }, maxRedirects: 0 });
  expect(plain.status()).toBe(303);
  expect(plain.headers()['location']).toContain('#enquiry');
});

test('the privacy notice matches a site with no form', async ({ page }) => {
  await open(page, '/privacy');
  await expect(page.locator('main')).toContainText('This site has no forms');
  await expect(page.locator('main')).not.toContainText(/Resend|enquiry form|questionnaire/);
});

for (const width of [320, 390, 1440])
  test(`fits and is accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/privacy']) {
      await open(page, path);
      expect(await scrollWidthOverflow(page)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    }
  });
