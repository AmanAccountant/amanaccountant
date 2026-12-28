// Runs Lighthouse (simulated mid-range phone) against the running site and prints the brief's targets.
//   npm run build:local && npm run start:local     then, in another terminal:
//   npm run lighthouse                             BASE_URL and RUNS can be set
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const base = process.env.BASE_URL || 'http://localhost:3171';
const runs = Number(process.env.RUNS || 3);
const paths = ['/', '/start', '/privacy'];
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new'] });
let failed = false;
try {
  for (const path of paths) {
    const results = [];
    for (let i = 0; i < runs; i++) {
      const { lhr } = await lighthouse(base + path, { port: chrome.port, output: 'json', logLevel: 'error' });
      results.push(lhr);
    }
    const score = (id) => Math.round(median(results.map((r) => r.categories[id].score * 100)));
    const metric = (id) => median(results.map((r) => r.audits[id].numericValue));
    const row = {
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo'),
      lcpSeconds: +(metric('largest-contentful-paint') / 1000).toFixed(2),
      layoutShift: +metric('cumulative-layout-shift').toFixed(3),
      blockingMs: Math.round(metric('total-blocking-time')),
    };
    const ok =
      row.performance >= 95 && row.accessibility === 100 && row.bestPractices === 100 && row.seo === 100 &&
      row.lcpSeconds < 1.8 && row.layoutShift < 0.05 && row.blockingMs < 150;
    failed ||= !ok;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${path}  median of ${runs}`, row);
    if (!ok) {
      const worst = results[0];
      for (const id of ['performance', 'accessibility', 'best-practices', 'seo'])
        for (const ref of worst.categories[id].auditRefs) {
          const a = worst.audits[ref.id];
          if (ref.weight > 0 && a.score !== null && a.score < 0.9) console.log(`   ${id}: ${a.id} (${a.score}) ${a.displayValue || ''}`);
        }
    }
  }
} finally {
  chrome.kill();
}
process.exit(failed ? 1 : 0);
