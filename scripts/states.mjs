// Screenshots of the states that need a click: panels, finder, menu, form errors and success.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const base = process.env.BASE_URL || 'http://localhost:3171';
const out = process.env.OUT || 'screens';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const run = async (name, width, height, fn) => {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await fn(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/state-${name}-${width}.png` });
  await page.close();
};
for (const [w, h] of [[1440, 900], [390, 844]]) {
  await run('panel', w, h, (p) => p.locator('#services .tile', { hasText: 'Accounts preparation' }).click());
  await run('panel-mid', w, h, async (p) => { await p.locator('#services .tile', { hasText: 'Tax returns' }).scrollIntoViewIfNeeded(); p.locator('#services .tile', { hasText: 'Tax returns' }).click(); await p.waitForTimeout(w > 600 ? 190 : 160); await p.screenshot({ path: `${out}/state-panel-midframe-${w}.png` }); });
  await run('finder-1', w, h, (p) => p.getByRole('button', { name: 'Help me choose' }).click());
  await run('finder-2', w, h, async (p) => { await p.getByRole('button', { name: 'Help me choose' }).click(); await p.getByRole('dialog').getByRole('button', { name: 'Landlord' }).click(); });
  await run('finder-3', w, h, async (p) => { await p.getByRole('button', { name: 'Help me choose' }).click(); await p.getByRole('dialog').getByRole('button', { name: 'Landlord' }).click(); await p.getByRole('dialog').getByRole('button', { name: 'Send a tax return' }).click(); });
  await run('errors', w, h, async (p) => { await p.locator('#enquiry').scrollIntoViewIfNeeded(); await p.getByRole('button', { name: 'Send enquiry' }).click(); });
  await run('chosen', w, h, async (p) => { await p.locator('#services .tile', { hasText: 'Tax returns' }).click(); await p.getByRole('dialog').getByRole('link', { name: 'Ask about this' }).click(); });
  await run('failed', w, h, async (p) => {
    await p.locator('#f-name').fill('Priya Shah'); await p.locator('#f-email').fill('priya@example.com'); await p.locator('#f-who').selectOption('landlord'); await p.locator('#f-message').fill('Help with my tax return.');
    await p.locator('input[name=t]').evaluate((el) => (el.value = String(Date.now() - 9000)));
    await p.getByRole('button', { name: 'Send enquiry' }).click();
  });
  await run('sent', w, h, async (p) => {
    await p.route('**/enquiry', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
    await p.locator('#f-name').fill('Priya Shah'); await p.locator('#f-email').fill('priya@example.com'); await p.locator('#f-who').selectOption('landlord'); await p.locator('#f-message').fill('Help with my tax return.');
    await p.getByRole('button', { name: 'Send enquiry' }).click();
    await p.waitForTimeout(450); await p.screenshot({ path: `${out}/state-sending-${w}.png` });
    await p.waitForTimeout(1200);
  });
}
await run('menu', 390, 844, (p) => p.getByRole('button', { name: 'Menu' }).click());
await browser.close();
