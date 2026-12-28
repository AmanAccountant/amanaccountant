import { test, expect } from '@playwright/test';
import { open, scrollWidthOverflow } from './helpers';

test.describe('page', () => {
  test('sections come in the order the brief sets, under one h1', async ({ page }) => {
    await open(page);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText("Accounts that add up.Tax that's filed.");
    const headings = await page.locator('main h2:visible').allTextContents();
    expect(headings).toEqual([
      'What I can help with',
      'From a pile of paperwork to a filed return',
      // The questionnaire banner. Added after the brief, at the owner's request.
      "Answer five questions. I'll show you where to start.",
      'Who I work with',
      // Testimonials are left out entirely while there are none to show.
      'The next date to remember',
      'You deal directly with me, from first call to filing.',
      'Questions people ask',
      'Tell me what you need help with',
    ]);
  });

  test('headings never skip a level', async ({ page }) => {
    await open(page);
    const levels = await page.locator('main :is(h1,h2,h3,h4), footer :is(h1,h2,h3,h4)').evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
    for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
  });

  test('all five services are named on load, with nothing hidden behind a click', async ({ page }) => {
    await open(page);
    for (const name of ['Accounting services', 'Accounts preparation and submission', 'Tax returns', 'Business advisory', 'Business financial advice'])
      await expect(page.locator('#services .tile', { hasText: name })).toBeVisible();
  });

  for (const [width, height] of [[1440, 900], [390, 844]] as const) {
    test(`first screen at ${width} by ${height} shows headline, lead and button`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      for (const target of [page.locator('h1'), page.locator('.hero .lead'), page.locator('.hero .btn')]) await expect(target).toBeInViewport({ ratio: 1 });
      if (width === 1440) await expect(page.locator('#services')).toBeInViewport();
    });
  }

  for (const width of [320, 360, 390, 768, 1024, 1440, 2560]) {
    test(`no sideways scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/', '/privacy', '/enquiry-sent', '/404']) {
        await open(page, path);
        expect(await scrollWidthOverflow(page), `${path} at ${width}`).toBeLessThanOrEqual(0);
      }
    });
  }

  test('the container stays 1240px wide on very large screens', async ({ page }) => {
    await page.setViewportSize({ width: 2560, height: 1200 });
    await open(page);
    expect((await page.locator('.services').boundingBox())!.width).toBe(1240);
    expect((await page.locator('.hero').boundingBox())!.width).toBe(2560);
    const display = await page.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(display).toBe(92);
  });

  test('skip link is the first stop and moves to the main content', async ({ page }) => {
    await open(page);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('the header marks the section in view', async ({ page }) => {
    await open(page);
    await page.locator('#questions').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.querySelector('#questions')!.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(page.locator('.site-head nav a[aria-current]')).toHaveText('Questions');
    await expect(page.locator('.site-head')).toHaveClass(/is-scrolled/);
  });

  test('other pages: privacy, confirmation, not found', async ({ page, request }) => {
    await open(page, '/privacy');
    await expect(page.locator('h1')).toHaveText('Privacy notice');
    await open(page, '/enquiry-sent');
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    const missing = await request.get('/no-such-page');
    expect(missing.status()).toBe(404);
    expect(await missing.text()).toContain("That page isn't here.");
  });

  test('search and sharing basics', async ({ page, request }) => {
    await open(page);
    await expect(page).toHaveTitle('Aman Accountants | Accounts and tax for sole traders, landlords and small companies');
    const description = await page.locator('meta[name=description]').getAttribute('content');
    expect(description!.length).toBeLessThan(155);
    expect(description).toContain('ACA');
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(data['@type']).toBe('AccountingService');
    expect(Object.keys(data).sort()).toEqual(['@context', '@type', 'hasOfferCatalog', 'name', 'telephone', 'url']);
    expect(JSON.stringify(data)).not.toMatch(/rating|review|address|openingHours/i);
    for (const path of ['/robots.txt', '/sitemap-index.xml', '/favicon.svg', '/favicon.ico', '/site.webmanifest', '/og.png', '/apple-touch-icon.png'])
      expect((await request.get(path)).status(), path).toBe(200);
  });
});
