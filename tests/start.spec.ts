// The "get started" questionnaire: banner, five questions, a result, and sending it on.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open, ageForm, scrollWidthOverflow } from './helpers';
import { MAIL, TEST_INBOX, START_SITE } from '../playwright.config';
import { questions } from '../src/content/questionnaire';
import { services } from '../src/content/services';
import { readAnswers, suggest, emptyAnswers, type Answers } from '../src/lib/questionnaire';

const pick = (over: Partial<Answers>): Answers => ({ ...emptyAnswers(), ...over });
const ids = (a: Answers) => suggest(a).services.map((s) => s.id);

test.describe('questionnaire: from answers to services', () => {
  test('every answer points only to services that exist', () => {
    const known = services.map((s) => s.id as string);
    for (const q of questions) for (const o of q.options) for (const id of Object.keys(o.points ?? {})) expect(known, `${q.id}/${o.id}`).toContain(id);
    expect(questions).toHaveLength(5);
  });

  test('asking for a service by name suggests it, whatever else is said', () => {
    for (const s of services) expect(ids(pick({ who: ['individual'], need: [s.id], records: ['software'], timing: ['none'], ahead: ['steady'] }))).toContain(s.id);
  });

  test('typical answers give the expected services, strongest first, three at most', () => {
    expect(ids(pick({ who: ['landlord'], need: ['tax-returns'], records: ['software'], timing: ['months'], ahead: ['steady'] }))).toEqual(['tax-returns']);
    expect(ids(pick({ who: ['sole-trader'], need: ['unsure'], records: ['behind'], timing: ['none'], ahead: ['starting'] }))).toEqual(['accounting']);
    expect(ids(pick({ who: ['individual'], need: ['unsure'], records: ['software'], timing: ['letter'], ahead: ['steady'] }))).toEqual(['tax-returns']);
    expect(ids(pick({ who: ['small-company'], need: ['accounts', 'advisory'], records: ['software'], timing: ['none'], ahead: ['growing'] }))).toEqual(['advisory', 'accounts']);
    // On a tie, the service asked for by name comes before one the hints add up to.
    expect(ids(pick({ who: ['sole-trader'], need: ['accounts'], records: ['paper'] }))).toEqual(['accounts', 'accounting']);
    const all = ids(pick({ who: ['small-company'], need: services.map((s) => s.id), records: ['behind'], timing: ['month'], ahead: ['decision'] }));
    expect(all).toHaveLength(3);
    expect(all[0]).toBe('accounting');
  });

  test('answers that point nowhere suggest nothing, and say so', () => {
    const none = suggest(pick({ who: ['individual'], need: ['unsure'], records: ['software'], timing: ['months'], ahead: ['steady'] }));
    expect(none.services).toEqual([]);
    expect(none.urgent).toBe(false);
    expect(suggest(pick({ timing: ['month'] })).urgent).toBe(true);
    expect(suggest(pick({ timing: ['letter'] })).urgent).toBe(true);
  });

  test('unknown values are dropped, and "not sure" stands alone', () => {
    const values: Record<string, string[]> = { who: ['landlord', 'sole-trader'], q_need: ['tax-returns', 'unsure', '<script>'], q_records: ['nonsense'], q_timing: ['month'] };
    const a = readAnswers((field) => values[field] ?? []);
    expect(a).toEqual({ who: ['landlord'], need: ['unsure'], records: [], timing: ['month'], ahead: [] });
  });
});

async function answer(page: Page, label: string, button = 'Next') {
  await page.locator('.start-step:visible .options label', { hasText: label }).click();
  await page.locator('.start-step:visible').getByRole('button', { name: button }).click();
}
async function answerAll(page: Page) {
  await answer(page, 'Landlord');
  await page.locator('.start-step:visible .options label', { hasText: 'Get my records in order' }).click();
  await answer(page, 'Send a tax return');
  await answer(page, 'In a spreadsheet');
  await answer(page, 'Yes, within a month');
  await answer(page, 'Much the same as this year', 'See where to start');
}
const ready = (page: Page) => expect(page.locator('.start[data-stepped]')).toBeAttached();

test.use({ baseURL: START_SITE });

test.describe('questionnaire', () => {
  test('the home page banner leads to it', async ({ page }) => {
    await open(page);
    const banner = page.locator('#start');
    await expect(banner.getByRole('heading', { level: 2 })).toHaveText("Answer five questions. I'll show you where to start.");
    await banner.getByRole('link', { name: 'Start the five questions' }).click();
    await expect(page).toHaveURL(/\/start\/?(#q1)?$/);
    await expect(page.locator('h1')).toHaveText('Five questions to get started');
  });

  test('one question at a time, with progress, and an answer is needed to move on', async ({ page }) => {
    await open(page, '/start');
    await ready(page);
    await expect(page.locator('.start-step:visible')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 2, name: 'Which describes you best?' })).toBeVisible();
    await expect(page.locator('[data-progress-text]')).toHaveText('Question 1 of 5');
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.locator('#f-who-error')).toHaveText('Choose one to continue.');
    await expect(page.locator('#q-who-sole-trader')).toBeFocused();
    await answer(page, 'Landlord');
    await expect(page).toHaveURL(/#q2$/);
    await expect(page.locator('[data-progress-text]')).toHaveText('Question 2 of 5');
    await expect(page.getByRole('heading', { level: 2, name: 'What would you like help with?' })).toBeFocused();
    await expect(page.locator('.start-progress li[data-on]')).toHaveCount(2);
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.locator('#q-need-error')).toHaveText('Choose at least one to continue.');
  });

  test('"not sure yet" clears the other choices, and choosing another clears it', async ({ page }) => {
    await open(page, '/start');
    await ready(page);
    await answer(page, 'Sole trader');
    const option = (name: string) => page.getByRole('checkbox', { name });
    await option('Send a tax return').check({ force: true });
    await option('Get my records in order').check({ force: true });
    await option("I'm not sure yet").check({ force: true });
    await expect(option('Send a tax return')).not.toBeChecked();
    await expect(option('Get my records in order')).not.toBeChecked();
    await option('Plan a budget or forecast').check({ force: true });
    await expect(option("I'm not sure yet")).not.toBeChecked();
  });

  test('back, the browser back button and Change all return to earlier questions with answers kept', async ({ page }) => {
    await open(page, '/start');
    await ready(page);
    await answer(page, 'Small company');
    await answer(page, 'Finish my year-end accounts');
    await expect(page).toHaveURL(/#q3$/);
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page).toHaveURL(/#q2$/);
    await expect(page.getByRole('checkbox', { name: 'Finish my year-end accounts' })).toBeChecked();
    await page.goBack();
    await expect(page).toHaveURL(/#q3$/);
    await page.goBack();
    await expect(page).toHaveURL(/#q2$/);
    await page.goBack();
    await expect(page).toHaveURL(/#q1$/);
    await expect(page.getByRole('radio', { name: 'Small company' })).toBeChecked();
    // Nobody can skip ahead of an unanswered question by editing the address.
    await page.goto('/start#result');
    await ready(page);
    await expect(page).toHaveURL(/#q3$/);
    await page.reload();
    await page.goto('/start');
    await page.goto('/start#result');
    await ready(page);
    await expect(page.locator('.start-result')).toBeHidden();
  });

  test('Enter on an answer moves on and never sends the form early', async ({ page, request }) => {
    await request.delete(`${MAIL}/__sent`);
    await open(page, '/start');
    await ready(page);
    await page.locator('#q-who-landlord').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#q2$/);
    await expect(page.locator('[data-summary]')).toBeHidden();
    expect(await (await request.get(`${MAIL}/__sent`)).json()).toHaveLength(0);
  });

  test('the result names the services the answers point to, with the reasons, and says when something is due', async ({ page }) => {
    await open(page, '/start');
    await ready(page);
    await answerAll(page);
    await expect(page).toHaveURL(/#result$/);
    await expect(page.getByRole('heading', { level: 2, name: "Here's where I'd start" })).toBeFocused();
    const shown = page.locator('[data-result-service]:visible');
    await expect(shown).toHaveCount(2);
    await expect(shown.nth(0).getByRole('heading')).toHaveText('Accounting services');
    await expect(shown.nth(0)).toContainText('Because you said: Get my records in order; In a spreadsheet');
    await expect(shown.nth(1).getByRole('heading')).toHaveText('Tax returns');
    await expect(page.locator('[data-result-urgent]')).toBeVisible();
    await expect(page.locator('[data-result-urgent] a')).toHaveAttribute('href', 'tel:+447490500000');
    await expect(page.locator('.start-answers')).toContainText('Landlord');
    await expect(page.locator('.start-answers')).toContainText('Get my records in order, Send a tax return');
    // Change an answer and the result follows.
    await page.locator('.start-answers').getByRole('button', { name: /Change your answer to: What would you like help with/ }).click();
    await page.locator('.start-step:visible .options label', { hasText: "I'm not sure yet" }).click();
    for (const name of ['Next', 'Next', 'Next', 'See where to start']) await page.locator('.start-step:visible').getByRole('button', { name }).click();
    await expect(page.locator('[data-result-service]:visible')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: "Let's talk it through" })).toBeVisible();
  });

  test('sending passes the answers and the suggested services to the inbox', async ({ page, request }) => {
    await request.delete(`${MAIL}/__sent`);
    await open(page, '/start');
    await ready(page);
    await answerAll(page);
    await page.getByRole('button', { name: 'Send my answers' }).click();
    await expect(page.locator('[data-summary]')).toContainText('Enter your name.');
    await expect(page.locator('[data-summary]')).not.toContainText('Say what you need help with');
    await page.getByLabel('Your name').fill('Priya Shah');
    await page.locator('#f-email').fill('priya@example.com');
    await expect(page.locator('form[data-ready]')).toBeAttached();
    await ageForm(page);
    await page.getByRole('button', { name: 'Send my answers' }).click();
    await expect(page.locator('[data-sent]')).toHaveText("Enquiry sentThank you, Priya. I'll reply by email.");
    await expect(page.getByRole('link', { name: 'Back to the home page' })).toBeVisible();
    const sent = await (await request.get(`${MAIL}/__sent`)).json();
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toEqual([TEST_INBOX]);
    expect(sent[0].reply_to).toBe('priya@example.com');
    expect(sent[0].subject).toBe('Website enquiry: Accounting services');
    for (const line of [
      'New enquiry from the website questionnaire',
      'Describes them best: Landlord',
      'Wants help with: Get my records in order; Send a tax return',
      'Records today: In a spreadsheet',
      'Anything due soon: Yes, within a month',
      'The year ahead: Much the same as this year',
      'Suggested services: Accounting services, Tax returns',
    ])
      expect(sent[0].text).toContain(line);
  });

  test('the endpoint ignores made-up answers and still needs a name and email', async ({ request }) => {
    await request.delete(`${MAIL}/__sent`);
    const post = (form: Record<string, string>) =>
      request.post('/enquiry', { form, headers: { Origin: START_SITE, Accept: 'application/json' }, maxRedirects: 0 });
    const bad = await post({ source: 'start', who: 'landlord', q_need: 'tax-returns' });
    expect(bad.status()).toBe(422);
    expect(Object.keys((await bad.json()).errors).sort()).toEqual(['email', 'name']);
    const ok = await post({ source: 'start', name: 'Sam Okafor', email: 'sam@example.com', reply: 'email', who: 'landlord', q_need: 'tax-returns', q_records: '<b>x</b>', q_timing: 'whenever', service: 'advisory' });
    expect(ok.status()).toBe(200);
    const sent = await (await request.get(`${MAIL}/__sent`)).json();
    expect(sent[0].subject).toBe('Website enquiry: Tax returns');
    expect(sent[0].text).toContain('Records today: Not answered');
    expect(sent[0].text).not.toContain('<b>x</b>');
    expect(sent[0].html).not.toContain('<b>x</b>');
  });

  for (const [width, height] of [[390, 844], [1440, 900]] as const) {
    test(`axe finds nothing at ${width}px, on a question and on the result`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, '/start');
      await ready(page);
      const check = async (where: string) => {
        await page.waitForTimeout(500);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations.map((v) => `${where}: ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
      };
      await check('question');
      await answerAll(page);
      await check('result');
      await page.getByRole('button', { name: 'Send my answers' }).click();
      await check('errors');
    });
  }

  test('no sideways scroll at 320px, on a question and on the result', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, '/start');
    await ready(page);
    expect(await scrollWidthOverflow(page)).toBe(0);
    await answerAll(page);
    expect(await scrollWidthOverflow(page)).toBe(0);
    await open(page);
    await page.locator('#start').scrollIntoViewIfNeeded();
    expect(await scrollWidthOverflow(page)).toBe(0);
  });

  test('with reduced motion nothing animates', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/start');
    await ready(page);
    await answer(page, 'Landlord');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});

test.describe('questionnaire without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('it is one page: five questions, then contact details, and it sends', async ({ page, request }) => {
    await request.delete(`${MAIL}/__sent`);
    await page.goto('/start');
    await expect(page.locator('fieldset.start-step:visible')).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0);
    await expect(page.locator('.start-result')).toBeHidden();
    await page.getByRole('radio', { name: 'Sole trader' }).check({ force: true });
    await page.getByRole('checkbox', { name: 'Finish my year-end accounts' }).check({ force: true });
    await page.getByRole('radio', { name: 'On paper, with receipts and statements' }).check({ force: true });
    await page.getByLabel('Your name').fill('Sam Okafor');
    await page.locator('#f-email').fill('sam@example.com');
    await page.getByRole('button', { name: 'Send my answers' }).click();
    await expect(page).toHaveURL(/\/enquiry-sent\/?$/);
    const sent = await (await request.get(`${MAIL}/__sent`)).json();
    expect(sent).toHaveLength(1);
    expect(sent[0].subject).toBe('Website enquiry: Accounts preparation and submission');
    expect(sent[0].text).toContain('Wants help with: Finish my year-end accounts');
    expect(sent[0].text).toContain('Anything due soon: Not answered');
  });

  test('errors come back on the questionnaire with every answer kept', async ({ page }) => {
    await page.goto('/start');
    await page.getByRole('checkbox', { name: 'Send a tax return' }).check({ force: true });
    await page.getByRole('radio', { name: "I've had a letter from HMRC" }).check({ force: true });
    await page.getByLabel('Your name').fill('Sam Okafor');
    await page.getByRole('button', { name: 'Send my answers' }).click();
    await expect(page).toHaveURL(/\/enquiry$/);
    await expect(page.locator('h1')).toHaveText('Five questions to get started');
    await expect(page.locator('[data-summary]')).toContainText('Enter a full email address');
    await expect(page.locator('[data-summary]')).toContainText('Choose the option that describes you best.');
    await expect(page.locator('[data-summary] a').last()).toHaveAttribute('href', '#q-who-sole-trader');
    await expect(page.getByRole('checkbox', { name: 'Send a tax return' })).toBeChecked();
    await expect(page.getByRole('radio', { name: "I've had a letter from HMRC" })).toBeChecked();
    await expect(page.getByLabel('Your name')).toHaveValue('Sam Okafor');
  });
});
