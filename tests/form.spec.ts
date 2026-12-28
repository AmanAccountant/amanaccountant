import { test, expect } from '@playwright/test';
import { open, fillEnquiry, ageForm } from './helpers';
import { MAIL, UNCONFIGURED, TEST_INBOX } from '../playwright.config';

test.describe('enquiry form', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.delete(`${MAIL}/__sent`);
    await open(page);
    await page.locator('#enquiry').scrollIntoViewIfNeeded();
    await expect(page.locator('form[data-enquiry][data-ready]')).toBeAttached();
  });

  test('a field is checked when you leave it, not while you type', async ({ page }) => {
    const email = page.locator('#f-email');
    await email.pressSequentially('priya@');
    await expect(page.locator('#f-email-error')).toBeHidden();
    await email.blur();
    await expect(page.locator('#f-email-error')).toHaveText('Enter a full email address, like name@example.com.');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await email.pressSequentially('example.com');
    await expect(page.locator('#f-email-error')).toBeHidden();
  });

  test('phone is required only when a reply by phone is chosen', async ({ page }) => {
    await fillEnquiry(page);
    await page.getByRole('radio', { name: 'Phone' }).check();
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.locator('#f-phone-error')).toHaveText('Enter a phone number, so I can call you back.');
    await page.getByRole('radio', { name: 'Email' }).check();
    await expect(page.locator('#f-phone-error')).toBeHidden();
  });

  test('a failed send shows a summary that links to each field, and takes focus', async ({ page }) => {
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    const summary = page.locator('[data-summary]');
    await expect(summary).toBeFocused();
    await expect(summary.getByRole('link')).toHaveText([
      'Enter your name.',
      'Enter a full email address, like name@example.com.',
      'Choose the option that describes you best.',
      'Say what you need help with, in a line or two.',
    ]);
    await summary.getByRole('link', { name: 'Choose the option' }).click();
    await expect(page.getByLabel('Which describes you best?')).toBeFocused();
  });

  test('success: the form is replaced by the notice, and the email reaches the inbox', async ({ page, request }) => {
    await fillEnquiry(page, { name: 'Priya Shah', email: 'priya@example.com', message: 'Help with rental income <b>please</b>' });
    await page.getByLabel('What is it about?').selectOption('tax-returns');
    await ageForm(page);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    const notice = page.locator('[data-sent]');
    await expect(notice).toBeVisible();
    await expect(notice).toHaveText("Enquiry sentThank you, Priya. I'll reply by email.");
    await expect(notice).toBeFocused();
    await expect(page.locator('[data-enquiry]')).toBeHidden();

    const sent = await (await request.get(`${MAIL}/__sent`)).json();
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toEqual([TEST_INBOX]);
    expect(sent[0].reply_to).toBe('priya@example.com');
    expect(sent[0].subject).toBe('Website enquiry: Tax returns');
    expect(sent[0].text).toContain('Describes them best: Landlord');
    expect(sent[0].html).toContain('&lt;b&gt;please&lt;/b&gt;');
    expect(sent[0].authorization).toBe('Bearer test-key');
  });

  test('while sending, the button reads Sending and cannot be pressed twice', async ({ page, request }) => {
    await fillEnquiry(page, { phone: '07700 900123' });
    await page.getByRole('radio', { name: 'Phone' }).check();
    await ageForm(page);
    await page.route('**/enquiry', async (route) => {
      await new Promise((r) => setTimeout(r, 600));
      await route.continue();
    });
    const button = page.locator('[data-send]');
    await button.click();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveText('Sending');
    await button.click({ force: true });
    await button.click({ force: true });
    await expect(page.locator('[data-sent]')).toHaveText("Enquiry sentThank you, Priya. I'll reply by phone.");
    expect(await (await request.get(`${MAIL}/__sent`)).json()).toHaveLength(1);
  });

  test('offline: everything typed is kept and the failure message shows', async ({ page, context }) => {
    await fillEnquiry(page, { message: 'Still here after a failure.' });
    await ageForm(page);
    await context.setOffline(true);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    const fail = page.locator('[data-fail]');
    await expect(fail).toHaveText("Your enquiry wasn't sent. Try again, or call +44 7490 500000.");
    await expect(fail).toBeFocused();
    await expect(page.getByLabel('What do you need help with?')).toHaveValue('Still here after a failure.');
    await expect(page.getByRole('button', { name: 'Send enquiry' })).toHaveAttribute('aria-busy', 'false');
    // Trying again once back online works.
    await context.setOffline(false);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.locator('[data-sent]')).toBeVisible();
  });

  test('when the email provider fails, the visitor is told, not misled', async ({ page, request }) => {
    await fillEnquiry(page, { message: 'provider-down' });
    await ageForm(page);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.locator('[data-fail]')).toBeVisible();
    await expect(page.locator('[data-sent]')).toBeHidden();
    expect(await (await request.get(`${MAIL}/__sent`)).json()).toHaveLength(0);
  });
});

test.describe('enquiry endpoint', () => {
  const valid = { name: 'Priya Shah', email: 'priya@example.com', who: 'landlord', service: 'not-sure', reply: 'email', message: 'Hello' };
  const post = (request: import('@playwright/test').APIRequestContext, base: string, form: Record<string, string>, headers: Record<string, string> = {}) =>
    request.post(`${base}/enquiry`, { form, headers: { Origin: base, Accept: 'application/json', ...headers }, maxRedirects: 0 });

  test('with no email settings it fails honestly', async ({ request }) => {
    const res = await post(request, UNCONFIGURED, valid);
    expect(res.status()).toBe(503);
    expect(await res.json()).toEqual({ ok: false, message: "Your enquiry wasn't sent. Try again, or call +44 7490 500000." });
  });

  test('the hidden field, a too-fast form, another origin and an oversized body are all refused', async ({ request }) => {
    expect((await post(request, UNCONFIGURED, { ...valid, website: 'https://spam.example' })).status()).toBe(400);
    expect((await post(request, UNCONFIGURED, { ...valid, t: String(Date.now() - 200) })).status()).toBe(400);
    expect((await post(request, UNCONFIGURED, valid, { Origin: 'https://elsewhere.example' })).status()).toBe(403);
    expect((await post(request, UNCONFIGURED, { ...valid, message: 'a'.repeat(40_000) })).status()).toBe(413);
  });

  test('line breaks cannot be used to add email headers', async ({ request }) => {
    const res = await post(request, UNCONFIGURED, { ...valid, email: 'a@example.com\r\nBcc: other@example.com' });
    expect(res.status()).toBe(422);
    expect((await res.json()).errors.email).toBeTruthy();
  });

  test('repeated sends from one address are limited', async ({ request }) => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) statuses.push((await post(request, UNCONFIGURED, valid)).status());
    expect(statuses.slice(-1)[0]).toBe(429);
    expect(statuses.filter((s) => s === 503).length).toBeLessThanOrEqual(5);
  });

  test('a GET goes back to the form on the home page', async ({ request }) => {
    const res = await request.get('/enquiry', { maxRedirects: 0 });
    expect(res.status()).toBe(303);
    expect(res.headers().location).toBe('/#enquiry');
  });
});
