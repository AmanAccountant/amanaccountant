import { test, expect } from '@playwright/test';
import { open, settledBox } from './helpers';

test.describe('service panels', () => {
  test('a tile opens its panel, traps focus, and Escape returns focus to the tile', async ({ page }) => {
    await open(page);
    const tile = page.locator('#services .tile', { hasText: 'Tax returns' });
    await tile.focus();
    await page.keyboard.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Tax returns' });
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Good for');
    await expect(panel).toContainText('What to have ready');
    await expect(panel).toContainText('Any letters from HMRC');
    // Focus stays inside while tabbing all the way round.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      // Focus is in the dialog, or has passed to the browser's own controls. Never the page behind.
      expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('dialog'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(tile).toBeFocused();
  });

  test('the Close button works, and so does Space on the tile', async ({ page }) => {
    await open(page);
    const tile = page.locator('#services .tile', { hasText: 'Business advisory' });
    await tile.focus();
    await page.keyboard.press('Space');
    const panel = page.getByRole('dialog', { name: 'Business advisory' });
    await expect(panel).toBeVisible();
    await panel.getByRole('button', { name: 'Close' }).click();
    await expect(panel).toBeHidden();
    await expect(tile).toBeFocused();
  });

  test('Ask about this closes the panel, goes to the form and selects the service', async ({ page }) => {
    await open(page);
    await page.locator('#services .tile', { hasText: 'Accounts preparation' }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Ask about this' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByLabel('What is it about?')).toHaveValue('accounts');
    await expect(page.getByLabel('What is it about?')).toBeFocused();
    await expect(page.locator('[data-chosen="service"]')).toHaveText("Chosen for you. Change it if it's wrong.");
    await expect(page.locator('#enquiry')).toBeInViewport();
    // Changing the field removes the note.
    await page.getByLabel('What is it about?').selectOption('not-sure');
    await expect(page.locator('[data-chosen="service"]')).toBeHidden();
  });

  test('on a phone the panel fills the screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.locator('#services .tile', { hasText: 'Tax returns' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await settledBox(page, '#service-panel')).toEqual({ x: 0, y: 0, width: 390, height: 844 });
  });
});

test.describe('service finder', () => {
  test('two taps lead to a suggestion, which fills in the form', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Help me choose' }).click();
    const finder = page.getByRole('dialog', { name: 'Help me choose' });
    await expect(finder.getByRole('heading', { name: 'Which describes you best?' })).toBeVisible();
    await finder.getByRole('button', { name: 'Landlord' }).click();
    await expect(finder.getByRole('heading', { name: 'What do you need?' })).toBeFocused();
    await finder.getByRole('button', { name: 'Send a tax return' }).click();
    await expect(finder.getByRole('heading', { name: 'Tax returns' })).toBeVisible();
    await expect(finder).toContainText('Unique Taxpayer Reference (UTR), if you have one');
    // It suggests a service. It never works anything out.
    await expect(finder).not.toContainText(/£|\d+%/);
    await finder.getByRole('link', { name: 'Ask about this' }).click();
    await expect(finder).toBeHidden();
    await expect(page.getByLabel('What is it about?')).toHaveValue('tax-returns');
    await expect(page.getByLabel('Which describes you best?')).toHaveValue('landlord');
    await expect(page.locator('[data-chosen="who"]')).toBeVisible();
  });

  test('Back steps through, and Escape closes and returns focus', async ({ page }) => {
    await open(page);
    const opener = page.getByRole('button', { name: 'Help me choose' });
    await opener.click();
    const finder = page.getByRole('dialog', { name: 'Help me choose' });
    await finder.getByRole('button', { name: 'Small company' }).click();
    await finder.getByRole('button', { name: 'Plan a budget or forecast' }).click();
    await expect(finder.getByRole('heading', { name: 'Business financial advice' })).toBeVisible();
    await finder.getByRole('button', { name: 'Back' }).click();
    await expect(finder.getByRole('heading', { name: 'What do you need?' })).toBeVisible();
    await finder.getByRole('button', { name: 'Back' }).click();
    await expect(finder.getByRole('heading', { name: 'Which describes you best?' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(finder).toBeHidden();
    await expect(opener).toBeFocused();
  });
});

test.describe('who I work with', () => {
  test('arrow keys move between choices and the card follows', async ({ page }) => {
    await open(page);
    await expect(page.locator('.picker .card:visible h3')).toHaveText('Keep records straight and file on time');
    await page.getByRole('radio', { name: 'Sole traders' }).focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('radio', { name: 'Landlords' })).toBeChecked();
    await expect(page.locator('.picker .card:visible')).toHaveCount(1);
    await expect(page.locator('.picker .card:visible h3')).toHaveText('Report rental income correctly');
    await page.locator('.picker .card:visible').getByRole('link', { name: 'Ask about landlord tax' }).click();
    await expect(page.getByLabel('Which describes you best?')).toHaveValue('landlord');
    await expect(page.locator('[data-chosen="who"]')).toBeVisible();
  });

  test('below 700px it is an accordion: the answer sits under the choice', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.getByText('Small companies', { exact: true }).click();
    const label = (await page.locator('.picker-list label', { hasText: 'Small companies' }).boundingBox())!;
    const card = (await page.locator('.picker .card:visible').boundingBox())!;
    const next = (await page.locator('.picker-list label', { hasText: 'Landlords' }).boundingBox())!;
    expect(card.y).toBeGreaterThan(label.y);
    expect(card.y + card.height).toBeLessThan(next.y);
    await expect(page.locator('.picker .card:visible h3')).toHaveText('Close the year and plan the next');
  });
});

test.describe('deadline, questions, phone number', () => {
  test('the counter shows days to the next 31 January, in London time', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-01-30T23:30:00Z') });
    await open(page);
    await expect(page.locator('[data-days]')).toHaveText('1');
    await expect(page.locator('[data-days-label]')).toHaveText('day until 31 January 2027');
    await expect(page.locator('[data-calendar]')).toHaveAttribute('href', '/calendar/self-assessment-2027.ics');
  });

  test('on 31 January it says Due today, and the day after it counts to next year', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-01-31T12:00:00Z') });
    await open(page);
    await expect(page.locator('[data-days-label]')).toHaveText('Due today: 31 January 2027');
    await page.clock.install({ time: new Date('2027-02-01T00:30:00Z') });
    await open(page);
    await expect(page.locator('[data-days]')).toHaveText('364');
    await expect(page.locator('[data-days-label]')).toHaveText('days until 31 January 2028');
    await expect(page.locator('[data-calendar]')).toHaveAttribute('href', '/calendar/self-assessment-2028.ics');
  });

  test('the calendar file is for 31 January with a reminder a month before', async ({ page, request }) => {
    await open(page);
    const href = await page.locator('[data-calendar]').getAttribute('href');
    const res = await request.get(href!);
    expect(res.headers()['content-type']).toContain('text/calendar');
    const ics = await res.text();
    const year = href!.match(/(\d{4})\.ics/)![1];
    expect(ics).toContain(`DTSTART;VALUE=DATE:${year}0131`);
    expect(ics).toContain('TRIGGER:-P31D');
    expect(ics).toContain('BEGIN:VALARM');
  });

  test('questions open one at a time', async ({ page }) => {
    await open(page);
    await page.getByText('Who do you work with?').click();
    await expect(page.locator('.faq details[open]')).toHaveCount(1);
    await expect(page.locator('.faq details[open] summary')).toHaveText('Who do you work with?');
  });

  test('Copy number is offered on desktop', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(page);
    await page.getByRole('button', { name: 'Copy number' }).click();
    await expect(page.locator('[data-copy]')).toHaveText('Number copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('+44 7490 500000');
  });
});

test.describe('phone: menu and action bar', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('the menu opens full screen, traps focus, closes on Escape and locks the page', async ({ page }) => {
    await open(page);
    const opener = page.getByRole('button', { name: 'Menu' });
    await opener.click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await expect(menu).toBeVisible();
    expect(await settledBox(page, '#menu')).toEqual({ x: 0, y: 0, width: 390, height: 844 });
    await expect(menu.getByRole('link', { name: '+44 7490 500000' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Make an enquiry' })).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
    for (let i = 0; i < 9; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('dialog'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(opener).toBeFocused();
    await opener.click();
    await menu.getByRole('link', { name: 'Questions' }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#questions$/);
  });

  test('the action bar appears after the hero and hides by the form and footer', async ({ page }) => {
    await open(page);
    const bar = page.locator('[data-action-bar]');
    await expect(bar).toBeHidden();
    await page.evaluate(() => document.querySelector('#who')!.scrollIntoView({ behavior: 'instant' }));
    await expect(bar).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Call' })).toHaveAttribute('href', 'tel:+447490500000');
    await bar.getByRole('link', { name: 'Make an enquiry' }).click();
    await expect(page.locator('#enquiry')).toBeInViewport();
    await expect(bar).toBeHidden();
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(bar).toBeHidden();
  });

  test('the action bar stays out of the way while typing', async ({ page }) => {
    await open(page);
    await page.evaluate(() => document.querySelector('#who')!.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('[data-action-bar]')).toBeVisible();
    await page.evaluate(() => document.querySelector<HTMLElement>('#f-name')!.focus({ preventScroll: true }));
    await expect(page.locator('[data-action-bar]')).toBeHidden();
  });
});
