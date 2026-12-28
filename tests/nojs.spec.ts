import { test, expect } from '@playwright/test';
import { MAIL } from '../playwright.config';

// Everything important works without JavaScript: reading, navigation, calling, sending the form.
test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  test('the page is complete and readable', async ({ page }) => {
    await page.goto('/');
    for (const text of ['What I can help with', 'Tax returns', 'Tell me what you need', "It's filed", 'Report rental income correctly', 'days until 31 January', 'We agree the fee first', 'Do you give investment or pension advice?'])
      await expect(page.getByText(text).first()).toBeAttached();
    // Four still pictures with their copy.
    await expect(page.locator('.scene-step .scene-pic')).toHaveCount(4);
    await expect(page.locator('.scene-step .scene-pic').first()).toBeVisible();
    await expect(page.locator('.scene-stage')).toBeHidden();
    // The figure is never blank.
    await expect(page.locator('[data-days]')).toHaveText(/^\d+$/);
    // Calling and navigating are plain links.
    await expect(page.locator('.site-head a[href="tel:+447490500000"]')).toBeVisible();
    await page.locator('.site-head nav a', { hasText: 'Questions' }).click();
    await expect(page).toHaveURL(/#questions$/);
    // A service tile leads to the enquiry form.
    await expect(page.locator('#services a.tile').first()).toHaveAttribute('href', '#enquiry');
  });

  test('the form sends with a normal post and lands on the confirmation page', async ({ page, request }) => {
    await request.delete(`${MAIL}/__sent`);
    await page.goto('/#enquiry');
    await page.getByLabel('Your name').fill('Sam Okafor');
    await page.locator('#f-email').fill('sam@example.com');
    await page.getByLabel('Which describes you best?').selectOption('sole-trader');
    await page.getByLabel('What do you need help with?').fill('Year-end accounts please.');
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page).toHaveURL(/\/enquiry-sent\/?$/);
    await expect(page.locator('h1')).toHaveText('Enquiry sent');
    const sent = await (await request.get(`${MAIL}/__sent`)).json();
    expect(sent).toHaveLength(1);
    expect(sent[0].reply_to).toBe('sam@example.com');
  });

  test('errors come back on the page with everything typed kept', async ({ page }) => {
    await page.goto('/#enquiry');
    await page.getByLabel('Your name').fill('Sam Okafor');
    await page.locator('#f-email').fill('not-an-email');
    await page.getByLabel('What do you need help with?').fill('Keep this message.');
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page).toHaveURL(/\/enquiry$/);
    await expect(page.locator('h1')).toHaveText('Tell me what you need help with');
    await expect(page.locator('[data-summary]')).toContainText('Enter a full email address');
    await expect(page.locator('[data-summary]')).toContainText('Choose the option that describes you best.');
    await expect(page.getByLabel('Your name')).toHaveValue('Sam Okafor');
    await expect(page.getByLabel('What do you need help with?')).toHaveValue('Keep this message.');
    await expect(page.locator('#f-email')).toHaveAttribute('aria-invalid', 'true');
  });
});
