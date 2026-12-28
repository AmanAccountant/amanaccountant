// Takes review screenshots of the running site.
//   node scripts/screens.mjs                  full pages at the five review widths
//   node scripts/screens.mjs scene            the Year at work scene at eight scroll positions
//   node scripts/screens.mjs top 390x844      just the first screen at one size
// BASE_URL defaults to the local production server (npm run build:local && npm run start:local).
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.env.BASE_URL || 'http://localhost:3171';
const [mode = 'full', arg] = process.argv.slice(2);
const out = process.env.OUT || 'screens';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const shot = async (name, width, height, fn, opts = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, ...opts });
  const page = await context.newPage();
  await page.goto(base + (opts.path || '/'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await fn(page, name);
  await context.close();
};

if (mode === 'full') {
  for (const width of [360, 768, 1024, 1440, 1920]) {
    await shot(`full-${width}`, width, width < 700 ? 780 : 900, async (page, name) => {
      // Walk the page once so anything that settles on first view has done so.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(60);
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    });
  }
} else if (mode === 'scene') {
  const [w, h] = (arg || '1440x900').split('x').map(Number);
  await shot('scene', w, h, async (page) => {
    const box = await page.evaluate(() => {
      const el = document.querySelector('[data-scene-steps]');
      const r = el.getBoundingClientRect();
      return { top: r.top + scrollY, height: r.height };
    });
    const points = [-0.05, 0.125, 0.22, 0.27, 0.375, 0.47, 0.53, 0.625, 0.72, 0.78, 0.875, 1.02];
    for (const [i, p] of points.entries()) {
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), box.top + box.height * p - h / 2);
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${out}/scene-${w}-${String(i).padStart(2, '0')}.png` });
    }
  });
} else if (mode === 'walk') {
  // One screen at a time, top to bottom, for close review.
  const [w, h] = (arg || '1440x900').split('x').map(Number);
  await shot('walk', w, h, async (page) => {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    let i = 0;
    for (let y = 0; y < height - 80; y += Math.round(h * 0.86)) {
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${out}/walk-${w}-${String(i++).padStart(2, '0')}.png` });
    }
  });
} else if (mode === 'top') {
  const [w, h] = (arg || '1440x900').split('x').map(Number);
  await shot(`top-${w}x${h}`, w, h, async (page, name) => {
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/${name}.png` });
  });
}
await browser.close();
