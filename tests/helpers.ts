import type { Page } from '@playwright/test';

/** Goes to a page and waits for scripts and fonts. */
export async function open(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** Fills the enquiry form with valid details. */
export async function fillEnquiry(page: Page, over: Partial<Record<'name' | 'email' | 'phone' | 'message' | 'who', string>> = {}) {
  await page.getByLabel('Your name').fill(over.name ?? 'Priya Shah');
  await page.locator('#f-email').fill(over.email ?? 'priya@example.com');
  if (over.phone) await page.locator('#f-phone').fill(over.phone);
  await page.getByLabel('Which describes you best?').selectOption(over.who ?? 'landlord');
  await page.getByLabel('What do you need help with?').fill(over.message ?? 'I need help with my tax return.');
}

/** The server refuses forms completed in under 2.5 seconds. Tests type faster than people. */
export async function ageForm(page: Page, ms = 6000) {
  await page.locator('input[name="t"]').evaluate((el, age) => ((el as HTMLInputElement).value = String(Date.now() - age)), ms);
}

export const scrollWidthOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Waits for an element's opening animation to finish, then returns its box in whole pixels. */
export async function settledBox(page: Page, selector: string) {
  return page.locator(selector).evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {})));
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
  });
}
