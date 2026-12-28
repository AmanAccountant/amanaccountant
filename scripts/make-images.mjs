// Draws the share image and the icon set from the design tokens, and writes them to /public.
// Run again only if the mark, the headline or the tokens change:  node scripts/make-images.mjs
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';

const font = (file) => `data:font/woff2;base64,${readFileSync(`public/fonts/${file}`).toString('base64')}`;
const mark = readFileSync('public/favicon.svg', 'utf8');
const months = ['April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'March'];

// The hero, held still: twelve bands on the spectrum, each veiled to its resting height.
const og = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:N;src:url(${font('newsreader.woff2')});font-weight:300 500}
@font-face{font-family:M;src:url(${font('geist-mono.woff2')});font-weight:500}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;position:relative;overflow:hidden;background:#fff;color:#081230;font-family:N,serif}
.year{position:absolute;inset:0;display:grid;grid-template-columns:repeat(12,1fr);background:linear-gradient(90deg,#E39A4B,#6BCDC7 48%,#5DB6F7)}
.year i{position:relative;overflow:hidden;background:linear-gradient(90deg,rgb(255 255 255/.3),transparent 70%)}
.year i::before{content:"";position:absolute;inset:-30% 0 -25%;background:linear-gradient(#fff 46%,rgb(255 255 255/.88) 58%,rgb(255 255 255/.5) 74%,rgb(255 255 255/.28) 90%);transform:translateY(var(--rest))}
.year span{position:absolute;left:0;right:0;bottom:22px;font:500 15px/1 M;text-align:center}
.logo{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:14px;font:400 30px/1 N;letter-spacing:-.035em}
.logo svg{width:38px;height:42px}
h1{position:absolute;left:64px;right:64px;top:168px;font:300 104px/.98 N;letter-spacing:-.045em}
h1 span{display:block}
</style>
<div class="year">${months.map((m, i) => `<i style="--rest:${(2 + 9 * Math.cos((i / 11) * Math.PI * 1.6)).toFixed(1)}%"><span>${m}</span></i>`).join('')}</div>
<div class="logo"><svg viewBox="0 0 40 44"><path d="M20 1 37 10 20 19 3 10Z" fill="#5DB6F7"/><path d="M2 13.5 18.7 22.4V28.5L10.5 42.3 2 37.7Z" fill="#081230"/><path d="M38 13.5 21.3 22.4V28.5L29.5 42.3 38 37.7Z" fill="#2F55A8"/></svg>Aman Accountants</div>
<h1><span>Accounts that add up.</span><span>Tax that's filed.</span></h1>`;

const browser = await chromium.launch({ channel: 'chrome' });
const render = async (html, width, height, path) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const buffer = await page.screenshot({ path, type: 'png' });
  await page.close();
  return buffer;
};

await render(og, 1200, 630, 'public/og.png');
const icon = (size) => `<!doctype html><style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${mark}`;
await render(icon(180), 180, 180, 'public/apple-touch-icon.png');
await render(icon(192), 192, 192, 'public/icon-192.png');
await render(icon(512), 512, 512, 'public/icon-512.png');

// favicon.ico: one 32px PNG in an ICO wrapper, for browsers that ask for it by name.
const png = await render(icon(32), 32, 32, undefined);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6); header.writeUInt8(32, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18);
writeFileSync('public/favicon.ico', Buffer.concat([header, png]));

await browser.close();
console.log('Wrote og.png, apple-touch-icon.png, icon-192.png, icon-512.png and favicon.ico to /public');
