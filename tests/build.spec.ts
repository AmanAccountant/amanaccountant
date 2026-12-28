// Checks on the built files themselves, and on what the server sends.
import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { TEST_INBOX } from '../playwright.config';
import { securityHeaders } from '../src/lib/security-headers';
import { testimonials, visibleTestimonials, type Testimonial } from '../src/content/testimonials';

const client = join(process.cwd(), 'dist', 'client');
function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}
const files = [...walk(join(process.cwd(), 'dist'))];
const text = (f: string) => ['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.ics', '.webmanifest', '.svg'].includes(extname(f));

test.describe('testimonials', () => {
  const real: Testimonial = { quote: 'Clear and on time.', attribution: 'Sole trader, Leeds', clientType: 'Sole trader', service: 'tax-returns', receivedOn: '2026-11-01', consent: true, incentivised: false, sample: false };

  test('production never shows a sample, whatever the switch says', () => {
    expect(visibleTestimonials(testimonials, { showSamples: true, production: true })).toEqual([]);
    expect(visibleTestimonials(testimonials, { showSamples: false, production: false })).toEqual([]);
    expect(visibleTestimonials(testimonials, { showSamples: true, production: false })).toHaveLength(3);
  });

  test('an entry shows only with consent, and never if it is a sample', () => {
    const all = [real, { ...real, consent: false }, { ...real, sample: true }, ...testimonials];
    expect(visibleTestimonials(all, { showSamples: true, production: true })).toEqual([real]);
  });

  test('every sample is plainly a placeholder', () => {
    for (const t of testimonials.filter((x) => x.sample)) {
      expect(t.quote.startsWith('Sample:')).toBe(true);
      expect(t.consent).toBe(false);
    }
  });

  test('this build contains no sample testimonial and no "Sample:"', () => {
    test.skip(process.env.PUBLIC_SHOW_SAMPLES === 'true', 'Samples are switched on for this build.');
    for (const f of files.filter((x) => x.startsWith(client) && text(x))) {
      const body = readFileSync(f, 'utf8');
      expect(body.includes('Sample:'), f).toBe(false);
      expect(body.includes('data-sample'), f).toBe(false);
    }
    expect(readFileSync(join(client, 'index.html'), 'utf8')).not.toContain('What clients say');
  });
});

test.describe('private enquiry address', () => {
  test('is in no built file', () => {
    for (const f of files.filter(text)) expect(readFileSync(f, 'utf8').toLowerCase().includes(TEST_INBOX), f).toBe(false);
  });

  test('is in no response the server sends', async ({ page, request }) => {
    const bodies: Promise<void>[] = [];
    page.on('response', (res) => {
      bodies.push(res.text().then((body) => expect(body.toLowerCase().includes(TEST_INBOX), res.url()).toBe(false), () => {}));
    });
    for (const path of ['/', '/privacy', '/enquiry-sent', '/404']) await page.goto(path, { waitUntil: 'networkidle' });
    await Promise.all(bodies);
    const rejected = await request.post('/enquiry', { form: { name: 'x' }, headers: { Origin: 'http://localhost:3181' } });
    expect((await rejected.text()).toLowerCase()).not.toContain(TEST_INBOX);
  });
});

test.describe('budgets and policy', () => {
  test('JavaScript is under 60KB compressed, and fonts under 140KB', () => {
    const size = (ext: string, zip: boolean) =>
      files.filter((f) => f.startsWith(client) && extname(f) === ext).reduce((sum, f) => sum + (zip ? gzipSync(readFileSync(f)).length : statSync(f).size), 0);
    expect(size('.js', true)).toBeLessThan(60_000);
    expect(size('.woff2', false)).toBeLessThan(140_000);
  });

  test('visitors make no third-party requests', async ({ page }) => {
    const elsewhere: string[] = [];
    page.on('request', (req) => {
      if (!req.url().startsWith('http://localhost:3181') && !req.url().startsWith('data:')) elsewhere.push(req.url());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForLoadState('networkidle');
    expect(elsewhere).toEqual([]);
    expect(await page.evaluate(() => document.cookie)).toBe('');
  });

  test('the content security policy is strict, and the page runs cleanly under it', async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (msg) => msg.type() === 'error' && problems.push(msg.text()));
    page.on('pageerror', (err) => problems.push(err.message));
    await page.goto('/', { waitUntil: 'networkidle' });
    const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
    expect(csp).toContain("default-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).not.toMatch(/https?:/);
    await page.locator('#services .tile').first().click();
    await page.keyboard.press('Escape');
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(500);
    expect(problems).toEqual([]);
    expect(readFileSync(join(client, 'index.html'), 'utf8')).not.toMatch(/\sstyle="/);
  });

  test('security headers are set for the host', async ({ request }) => {
    // Static files: Cloudflare reads public/_headers.
    const block = readFileSync(join(process.cwd(), 'public', '_headers'), 'utf8').split(/\r?\n\r?\n/)[0];
    const headers = Object.fromEntries([...block.matchAll(/^  ([\w-]+): (.+?)\r?$/gm)].map((m) => [m[1], m[2]]));
    expect(headers).toEqual(securityHeaders);
    expect(headers['Strict-Transport-Security']).toContain('max-age=');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Referrer-Policy']).toBeTruthy();
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    // The enquiry route: the server sends them itself.
    const res = await request.post('/enquiry', { form: { name: 'x' }, headers: { Origin: 'http://localhost:3181' } });
    for (const [name, value] of Object.entries(securityHeaders)) expect(res.headers()[name.toLowerCase()]).toBe(value);
  });

  test('new CSS uses the tokens: no raw colours, font names or radii', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'styles', 'site.css'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/url\("data:[^"]*"\)/g, '');
    expect(css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
    expect(css.match(/\b(rgb|rgba|hsl|hsla|oklch)\(/g) ?? []).toEqual([]);
    expect(css.match(/font-family:\s*[^v\s]/g) ?? []).toEqual([]);
    expect(css.match(/border-radius:\s*[^0v\s]/g) ?? []).toEqual([]);
    expect(css.match(/box-shadow:[^;]*\d+px \d+px \d+px/g) ?? []).toEqual([]);
    expect(css.match(/-gradient\((?![^;]*var\(--)/g) ?? []).toEqual([]);
  });
});
