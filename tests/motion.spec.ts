import { test, expect, type Page } from '@playwright/test';
import { open } from './helpers';

/** Scrolls so that the middle of the screen sits at `progress` (0 to 1) down the list of steps. */
async function seek(page: Page, progress: number) {
  await page.evaluate((p) => {
    const box = document.querySelector('[data-scene-steps]')!.getBoundingClientRect();
    scrollTo({ top: scrollY + box.top + box.height * p - innerHeight / 2, behavior: 'instant' });
  }, progress);
  await page.waitForTimeout(150);
}

const stage = (page: Page) =>
  page.evaluate(() => {
    const pic = document.querySelector('[data-scene-stage] [data-scene-pic]')!;
    const frame = pic.getBoundingClientRect();
    const pieces = [...pic.querySelectorAll('.pc')].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x - frame.x), y: Math.round(r.y - frame.y), w: Math.round(r.width), rotated: !getComputedStyle(el).transform.startsWith('matrix(1, 0, 0, 1') };
    });
    const opacity = (sel: string) => Number(getComputedStyle(pic.querySelector(sel)!).opacity);
    return { pieces, colour: opacity('.pc-c'), sheet: opacity('.scene-sheet'), months: opacity('.scene-months'), width: Math.round(frame.width) };
  });

async function checkScene(page: Page) {
  await open(page);
  await seek(page, 0.125);
  const scattered = await stage(page);
  expect(scattered.pieces).toHaveLength(24);
  expect(scattered.pieces.filter((p) => p.rotated).length).toBeGreaterThan(18);
  expect(scattered.colour).toBe(0);

  await seek(page, 0.375);
  const sorted = await stage(page);
  expect(sorted.pieces.every((p) => !p.rotated)).toBe(true);
  expect(new Set(sorted.pieces.map((p) => p.x)).size).toBe(12); // twelve columns, April to March
  expect(sorted.months).toBe(1);
  expect(sorted.colour).toBe(0);

  await seek(page, 0.625);
  const added = await stage(page);
  expect(added.colour).toBe(1);
  expect(added.sheet).toBe(0);

  await seek(page, 0.875);
  const filed = await stage(page);
  expect(filed.sheet).toBe(1);
  expect(filed.colour).toBe(0);
  expect(new Set(filed.pieces.map((p) => p.x)).size).toBe(6); // closed together into one sheet
  const xs = filed.pieces.map((p) => p.x);
  expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(filed.width * 0.4);

  // Backwards as well as forwards.
  await seek(page, 0.375);
  expect((await stage(page)).pieces.map((p) => p.x)).toEqual(sorted.pieces.map((p) => p.x));
  await seek(page, 0.125);
  expect((await stage(page)).pieces).toEqual(scattered.pieces);
}

test.describe('year at work', () => {
  test('scroll drives the same 24 pieces through four states, both ways', async ({ page }) => {
    await checkScene(page);
  });

  test('the same holds where scroll timelines are not supported', async ({ page }) => {
    await page.addInitScript(() => delete (window as any).ViewTimeline);
    await checkScene(page);
  });

  test('the picture is pinned while the steps scroll, and scrolling is never taken over', async ({ page }) => {
    await open(page);
    await seek(page, 0.3);
    const a = await page.locator('[data-scene-stage]').boundingBox();
    await seek(page, 0.6);
    const b = await page.locator('[data-scene-stage]').boundingBox();
    expect(Math.round(a!.y)).toBe(Math.round(b!.y));
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toBe('none');
  });

  test('only transform, translate and opacity are animated', async ({ page }) => {
    await open(page);
    await seek(page, 0.3);
    const props = await page.evaluate(() => {
      const used = new Set<string>();
      for (const a of document.querySelector('[data-scene]')!.getAnimations({ subtree: true }))
        for (const frame of (a.effect as KeyframeEffect).getKeyframes())
          Object.keys(frame).forEach((k) => used.add(k));
      return [...used].filter((k) => !['offset', 'computedOffset', 'easing', 'composite'].includes(k));
    });
    expect(props.filter((p) => !['opacity', 'transform', 'translate'].includes(p))).toEqual([]);
    expect(props).toContain('transform');
  });

  test('below 900px each step has its own still picture, which settles once', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await expect(page.locator('.scene-stage')).toBeHidden();
    await expect(page.locator('.scene-step .scene-pic:visible')).toHaveCount(4);
    const third = page.locator('.scene-step .scene-pic').nth(2);
    await third.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    expect(await third.locator('.pc-c').first().evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await third.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length)).toBe(0);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no drift, no scene, no growing panels, and nothing is lost', async ({ page }) => {
    await open(page);
    await expect(page.locator('.pause')).toBeHidden();
    // The hero does not answer the pointer either.
    await page.mouse.move(500, 400, { steps: 3 });
    await page.waitForTimeout(300);
    expect(await page.locator('.year i').evaluateAll((els) => els.every((el) => !getComputedStyle(el).getPropertyValue('--w')))).toBe(true);
    await expect(page.locator('.scene-stage')).toBeHidden();
    await expect(page.locator('.scene-step .scene-pic:visible')).toHaveCount(4);
    for (const heading of ['Tell me what you need', 'Send me your records', 'Check the figures', "It's filed"])
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);

    await page.locator('#services .tile', { hasText: 'Tax returns' }).click();
    await expect(page.getByRole('dialog', { name: 'Tax returns' })).toBeVisible();
    await expect(page.locator('#service-panel')).not.toHaveClass(/is-morph/);
  });
});

test.describe('hero', () => {
  test('the pause button stops the drift, and it rests when off screen', async ({ page }) => {
    await open(page);
    const running = () => page.locator('.year i').first().evaluate((el) => getComputedStyle(el, '::before').animationPlayState);
    expect(await running()).toBe('running');
    await page.locator('.pause').click();
    await expect(page.locator('.pause')).toHaveAttribute('aria-pressed', 'true');
    expect(await running()).toBe('paused');
    await page.locator('.pause').click();
    expect(await running()).toBe('running');
    await page.evaluate(() => document.querySelector('#questions')!.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('.year')).toHaveClass(/is-away/);
    expect(await running()).toBe('paused');
  });

  const levels = (page: import('@playwright/test').Page) =>
    page.locator('.year i').evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).getPropertyValue('--w')) || 0));

  test('a swell follows the pointer: highest under it, falling away either side, gone when it leaves', async ({ page }) => {
    await open(page);
    const box = (await page.locator('.year').boundingBox())!;
    await page.mouse.move(box.x + (box.width / 12) * 4.5, box.y + 300, { steps: 4 });
    await expect.poll(async () => (await levels(page))[4]).toBeGreaterThan(0.6);
    await page.waitForTimeout(900);
    const up = await levels(page);
    expect(up.indexOf(Math.max(...up))).toBe(4);
    expect(up[3]).toBeLessThan(up[4]!);
    expect(up[3]).toBeGreaterThan(up[2]!);
    expect(up[5]).toBeGreaterThan(up[6]!);
    expect(Math.abs(up[11]!)).toBeLessThan(0.05);
    // It moves the veil with translate, so the drift carries on underneath.
    const band = page.locator('.year i').nth(4);
    expect(await band.evaluate((el) => getComputedStyle(el, '::before').translate)).not.toBe('none');
    expect(await band.evaluate((el) => getComputedStyle(el, '::before').animationName)).toBe('drift');
    await page.mouse.move(box.x + 200, box.y + box.height + 150, { steps: 4 });
    await expect.poll(async () => Math.max(...(await levels(page)).map(Math.abs))).toBe(0);
  });

  test('pausing the background also stills the swell', async ({ page }) => {
    await open(page);
    const box = (await page.locator('.year').boundingBox())!;
    await page.locator('.pause').click();
    await page.mouse.move(box.x + (box.width / 12) * 4.5, box.y + 300, { steps: 4 });
    await page.waitForTimeout(500);
    expect(Math.max(...(await levels(page)).map(Math.abs))).toBe(0);
  });
});
