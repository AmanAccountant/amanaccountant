# Aman Accountants design system

Version 2. This file is the full specification for building the Aman Accountants website: rules, tokens, component code and content. It stands alone; no other file is needed.

**Contents**

1. [How to use this file](#1-how-to-use-this-file)
2. [Business facts](#2-business-facts)
3. [Principles](#3-principles)
4. [Colour](#4-colour)
5. [Typography](#5-typography)
6. [Layout and shape](#6-layout-and-shape)
7. [Logo and icons](#7-logo-and-icons)
8. [Hero: the moving year](#8-hero-the-moving-year)
9. [Calls to action](#9-calls-to-action)
10. [Components](#10-components)
11. [Voice and content](#11-voice-and-content)
12. [Accessibility and quality](#12-accessibility-and-quality)
13. [Code: tokens](#13-code-tokens)
14. [Code: base and component CSS](#14-code-base-and-component-css)
15. [Code: SVG sprite](#15-code-svg-sprite)
16. [Code: scripts](#16-code-scripts)
17. [Confirm before launch](#17-confirm-before-launch)

---

## 1. How to use this file

- Sections 13 to 16 are the source of truth for values and code. Copy them as they are. If the prose ever disagrees with the code, the code wins.
- Use the token names in new CSS. Never write a raw hex value or a one-off font size.
- Add no new colours, fonts, corner radii, shadows or gradients.
- Reuse the component classes before writing a new one. A new component must be built only from the tokens.
- The class names assume plain HTML and CSS. In a framework, keep the same tokens, structure and states.

## 2. Business facts

| Item | Detail |
|---|---|
| Name | Aman Accountants (working name, see section 17) |
| Person | Aman Shahid |
| Qualification | ACA Chartered Accountant (ICAEW) |
| Experience | Over five years, including two top ten accounting firms |
| Clients | Sole traders, small companies, landlords, and other individuals and businesses needing help with accounts or tax |
| Fees | Agreed after discussing what the client needs, before work starts |
| Phone | +44 7490 500000 |
| Enquiries | Through the website form only |
| Independence | These are Aman's own services, not offered on behalf of any current or former employer |

**Services, in this order**

| Service | Description on the site | Icon |
|---|---|---|
| Accounting services | Financial records kept accurate and useful. | `i-ledger` |
| Accounts preparation and submission | Year-end accounts prepared and filed. | `i-filed` |
| Tax returns | For individuals, sole traders, landlords and companies. | `i-tax` |
| Business advisory | Cash flow, structure and growth. | `i-advice` |
| Business financial advice | Budgeting, forecasting and planning decisions. | `i-plan` |

## 3. Principles

1. **Calm above, colour below.** Headlines sit on white. Colour gathers at the foot of the hero and in one band further down the page.
2. **Square means exact.** No rounded corners anywhere. Grouped tiles meet at 8px gaps, like cells in a sheet.
3. **Colour marks time.** Amber is the start of the tax year and sky is the end. The spectrum always runs amber, teal, sky.
4. **Real numbers only.** Large figures count days, dates and facts from Aman's background. Never results nobody can check.

## 4. Colour

The site has a light theme only.

| Name | Token | Hex | Use |
|---|---|---|---|
| Paper | `--paper` | `#FFFFFF` | Page ground and tiles |
| Navy | `--navy` | `#081230` | Text, dark tiles, footer |
| Sky | `--sky` | `#5DB6F7` | Primary button, end of the tax year |
| Teal | `--teal` | `#6BCDC7` | Middle of the tax year |
| Amber | `--amber` | `#E39A4B` | Start of the tax year, tax notices |
| Steel | `--steel` | `#2F55A8` | Icons and focus ring |
| Slate | `--slate` | `#525C78` | Secondary text, on paper or mist only |
| Edge | `--edge` | `#7C859C` | Field borders |
| Line | `--line` | `#DCE1EA` | Dividers |
| Mist | `--mist` | `#EEF1F6` | Quiet panels, secondary button |
| Error | `--error` | `#B3261E` | Field errors, always with words |

**Gradients**

- `--spectrum`: left to right, amber to teal to sky. For the hero and progress bars.
- `--field`: teal ground with amber lower left and pale blue upper right. For one full-width band per page, behind white tiles.

**Approved pairings**

| Text on ground | Contrast | Use |
|---|---|---|
| Navy on white | 18.4 to 1 | Headings and body text |
| White on navy | 18.4 to 1 | Dark tile and footer |
| Navy on sky, teal or amber | 7.9 to 1 or higher | Buttons, and headings on the colour field |
| Steel on white | 7.0 to 1 | Icons and the focus ring |
| Slate on white or mist | 5.9 to 1 or higher | Hints, captions, unselected choices |
| White on sky, teal or amber | 2.3 to 1 or lower | **Never.** Use navy. |

## 5. Typography

Load from Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400..600&family=Geist:wght@400..600&family=Newsreader:opsz,wght@6..72,300..500&display=swap" rel="stylesheet">
```

| Family | Role | Weights |
|---|---|---|
| Newsreader | Headlines, tile titles, selector choices | Light 300; regular 400 at 26px and below |
| Geist | Body, fields, large figures | Regular 400; medium 500 for links; semibold 600 for labels |
| Geist Mono | Buttons and chart labels only | Medium 500, never below 14px |

| Style | Token | Size | Line height | Tracking |
|---|---|---|---|---|
| Display | `--t-display` | 44 to 92px | 0.98 | -0.045em |
| Heading 1 | `--t-h1` | 38 to 64px | 1 | -0.04em |
| Heading 2 | `--t-h2` | 32 to 48px | 1.04 | -0.035em |
| Heading 3 | `--t-h3` | 26px | 1.12 | -0.025em |
| Lead | `--t-lead` | 20px | 1.5 | 0 |
| Body | `--t-body` | 17px | 1.6 | 0 |
| Small | `--t-small` | 15px | 1.5 | 0 |
| Caption | `--t-caption` | 14px | 1.45 | 0 |
| Figure | `--t-figure` | 80 to 176px | 0.84 | -0.065em |

- Use sentence case everywhere, including buttons and navigation.
- Keep reading text under 62 characters a line.
- Use one large figure per page, with a serif line under it saying what it counts.
- Align stacked figures right, in tabular numerals.
- Write dates as 31 January 2027 and tax years as 2026 to 27.
- Set two-sentence headlines with one sentence per line.

## 6. Layout and shape

- Centre the hero and the heading on the colour band. Align everything else left.
- Radius is 0 on tiles, buttons, fields and photographs.
- Tiles in a group sit 8px apart. Separate groups sit at least 48px apart.
- White tiles sit on colour with no border. On a white page, a panel gets a 1px `--line` border.
- In a service tile, the icon sits at the top and the text at the bottom.
- One shadow exists, `--lift`, for the card on the blue pattern.

**Space, 4px base:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`--s-1` to `--s-10`).

| Screen | Columns | Side gutter | Section padding | What changes |
|---|---|---|---|---|
| Phone, up to 560px | 1 | 16px | 56px | Tiles stack, hero months shorten to one letter |
| Tablet, 561 to 860px | 2 | 5% | 64px | Menu collapses, selector sits above its card |
| Desktop, 861px and up | 12, in a 1240px container | 64px | 96 to 112px | Three tiles across, selector beside its card |

**Homepage order:** header, hero, facts, client selector, services on the colour field, deadline counter, fees, questions, enquiry form, footer.

## 7. Logo and icons

The mark is one solid block seen from its corner, with a peaked opening cut into the base to make a letter A. The name is set in Newsreader Regular.

```html
<!-- Primary: three tones, on white -->
<a class="logo" href="/" style="--m1:var(--sky);--m2:var(--navy);--m3:var(--steel)">
  <svg viewBox="0 0 40 44" aria-hidden="true"><use href="#mark"/></svg>Aman Accountants
</a>

<!-- Reversed: inherits one colour, on navy -->
<span class="logo"><svg viewBox="0 0 40 44" aria-hidden="true"><use href="#mark"/></svg>Aman Accountants</span>
```

- Favicon and social avatar: the mark alone, navy on `--field`.
- Keep clear space equal to half the mark's height on every side.
- Minimum size: 20px high for the mark, 130px wide for the full logo.
- Never rotate it, round its corners or fill it with the spectrum.
- Write the ICAEW qualification in text. Don't place ICAEW's logo beside this one unless its rules allow it.

**Icons:** 32px grid, 1.5 stroke, square joins, steel on white. One per service, always beside its name. The sprite is in section 15.

**Photography:** one real portrait of Aman, 4 to 5 ratio, on a mid-grey studio ground with even light and square corners. No stock people and no team grid.

## 8. Hero: the moving year

The brand's signature graphic. Twelve vertical bands stand for the months of the tax year, April to March. Colour rises and falls through them like a slow tide.

```html
<section class="hero">
  <div class="year" data-year aria-hidden="true"></div>
  <h1 class="display">
    <span style="display:block">Accounts that add up.</span>
    <span style="display:block">Tax that's filed.</span>
  </h1>
  <p class="lead">I'm a chartered accountant for sole traders, landlords and small companies.</p>
  <a class="btn btn-large" href="#enquiry"><span>Make an enquiry</span></a>
  <button class="pause" type="button" aria-label="Pause background motion" aria-pressed="false"></button>
</section>
```

- The colours stay still. Only a white veil over each band moves.
- Each rise takes 11 seconds, set by `--drift`. Each band trails the one before it by 1.7 seconds.
- A small navy square marks January, when online returns are due.
- Navy text sits straight on the background. Never put a panel over it.
- Always include the pause button. With reduced motion on, the bands hold still in a gentle curve and the button hides.
- Use it once per page. The movement is decorative, so never present it as data.
- Do not speed it up, add parallax, or replace it with video, 3D or a library.

## 9. Calls to action

Every page leads to one of two actions: make an enquiry, or call. Each button is a square block with a chevron, then a mono label inside a `<span>`.

```html
<a class="btn" href="#enquiry"><span>Make an enquiry</span></a>
<a class="btn btn-secondary" href="tel:+447490500000"><span>Call Aman</span></a>
<a class="link" href="/services">See all services</a>
```

| Type | Class | Use |
|---|---|---|
| Primary | `.btn` | Sky. One per screen. Opens or sends the enquiry form. |
| Secondary | `.btn .btn-secondary` | Mist, on white pages. For the phone call. Show the number as text nearby. |
| On the hero or colour field | `.btn .btn-paper` | White with a 1px navy line |
| Secondary on navy | `.btn .btn-glass` | Translucent white with a white label |
| Text link | `.link` | Underlined, no chevron. For moving around the site. |

| Size | Class | Height | Use |
|---|---|---|---|
| Large | `.btn-large` | 56px | Heroes |
| Standard | none | 48px | Sections and forms |
| Small | `.btn-small` | 44px | Header |

| State | Behaviour |
|---|---|
| Hover | The block fills navy, the chevron turns white and the fill lightens |
| Focus | 3px steel ring, 3px gap. White ring inside `.on-dark` |
| Pressed | Navy block with a 2px navy inset line |
| Busy | `aria-busy="true"`. The block becomes a loader and the label changes |
| Unavailable | `aria-disabled="true"`. Say why beside it |

| Moment | Write | Avoid |
|---|---|---|
| Hero and closing band | Make an enquiry | Start a conversation |
| Phone | Call Aman | Contact us today |
| Service page | Ask about your tax return | Learn more |
| Form | Send enquiry, then Sending, then Enquiry sent | Submit |

## 10. Components

### Header and footer

These two are layout only, so their CSS is here rather than in section 14.

```css
.site-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px var(--gutter); border-bottom: 1px solid var(--line); }
.site-head nav { display: flex; gap: 28px; }
.site-head nav a { display: inline-flex; align-items: center; min-height: 44px; font-size: var(--t-small); text-decoration: none; }
.site-head nav a:hover { text-decoration: underline; }
.site-foot { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 32px; align-items: end; padding: clamp(40px, 7vw, 96px) var(--gutter); background: var(--navy); color: var(--paper); }
.site-foot h2 { margin-bottom: 24px; max-width: 14ch; }
@media (max-width: 860px) { .site-head nav { display: none; } .site-foot { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 420px) { .site-head .logo { font-size: 1.25rem; gap: .35em; } .site-head .btn::before { display: none; } }
```

Below 860px, replace the hidden navigation with a labelled Menu button that opens the same links.

```html
<header class="site-head">
  <a class="logo" href="/" style="--m1:var(--sky);--m2:var(--navy);--m3:var(--steel)"><svg viewBox="0 0 40 44" aria-hidden="true"><use href="#mark"/></svg>Aman Accountants</a>
  <nav aria-label="Main"><a href="#services">Services</a><a href="#about">About</a><a href="#fees">Fees</a><a href="#questions">Questions</a></nav>
  <a class="btn btn-secondary btn-small" href="tel:+447490500000"><span>Call Aman</span></a>
</header>
```

```html
<footer class="site-foot on-dark">
  <div>
    <h2>Tell me what you need help with</h2>
    <div class="row"><a class="btn" href="#enquiry"><span>Make an enquiry</span></a><a class="link" href="tel:+447490500000">+44 7490 500000</a></div>
  </div>
  <p class="small">Aman Shahid, ACA chartered accountant (ICAEW). These are my own services, not offered on behalf of any current or former employer. <a href="/privacy">Privacy notice</a></p>
</footer>
```

### Facts

Background from the brief only. No client numbers, savings or ratings.

```html
<ul class="facts">
  <li><b>ACA</b>Chartered accountant, ICAEW</li>
  <li><b>5+</b>Years of experience</li>
  <li><b>2</b>Top ten accounting firms worked in</li>
  <li><b>5</b>Services, from records to returns</li>
</ul>
```

### Client selector

Vertical tabs that work with arrow keys. The script fills in the choices. Add sectors only once Aman confirms them.

```html
<div class="picker" data-picker>
  <div role="tablist" aria-label="Who I work with" aria-orientation="vertical"></div>
  <div class="pattern" role="tabpanel" id="picker-panel" tabindex="0"><div class="card"></div></div>
</div>
```

### Service tiles

Five white links, then one navy tile holding the call to action. The script fills the grid from the services list. On hover the title underlines and the tile stays still.

```html
<section class="field-band" id="services">
  <h2 style="max-width:16ch;margin:0 auto 48px;text-align:center">From the first receipt to the final return</h2>
  <div class="services" data-services></div>
</section>
```

### Deadline counter

Counts days to the next 31 January from the visitor's own date, and shows today's position in the tax year.

```html
<div class="deadline" data-deadline>
  <div><p class="figure" data-days>31</p><h3 data-days-label>January is the date to remember</h3></div>
  <div>
    <p>Online Self Assessment returns, and any tax owed, are due by 31 January.</p>
    <div class="yearbar"><span class="now data" data-now></span><div class="track"><div class="fill" data-fill style="width:0"></div></div><span class="due data" data-due>31 January</span></div>
    <p class="data" style="display:flex;justify-content:space-between"><span>6 April</span><span>5 April</span></p>
  </div>
</div>
```

### Enquiry form

Labels sit above fields. Errors appear when the visitor leaves a field or sends the form, and say how to fix the problem. Send the form from the server.

```html
<form id="enquiry" style="display:grid;gap:20px;max-width:560px" novalidate>
  <div class="input"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required></div>
  <div class="input"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
  <div class="input"><label for="who">Which describes you best?</label>
    <select id="who" name="who"><option>Sole trader</option><option>Small company</option><option>Landlord</option><option>Another individual or business</option></select></div>
  <div class="input"><label for="message">What do you need help with?</label><span class="hint" id="message-hint">Leave out bank details and National Insurance numbers.</span>
    <textarea id="message" name="message" aria-describedby="message-hint" required></textarea></div>
  <p class="small">Your details are used only to reply to your enquiry. <a href="/privacy">Read the privacy notice</a></p>
  <div><button class="btn" type="submit"><span>Send enquiry</span></button></div>
</form>
```

Error state:

```html
<div class="input">
  <label for="email-error-demo">Email</label>
  <input id="email-error-demo" type="email" aria-invalid="true" aria-describedby="email-error">
  <span class="error" id="email-error">Enter a full email address, like name@example.com.</span>
</div>
```

### Notices

Sky for confirmations. Add `.tax` for an amber tax notice.

```html
<div class="notice" role="status"><span><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg></span><div><strong>Enquiry sent</strong>Aman will reply to the email address you gave.</div></div>
<div class="notice tax"><span><svg class="icon" aria-hidden="true"><use href="#i-info"/></svg></span><div><strong>Online returns are due by 31 January</strong>Any tax you owe is due the same day.</div></div>
```

### Questions

Native `details`, so it works without script.

```html
<div class="faq" id="questions">
  <details open name="faq"><summary>How are fees set?</summary><p>We agree the fee after talking through what you need, and before any work starts.</p></details>
  <details name="faq"><summary>What qualification does Aman hold?</summary><p>Aman Shahid is an ACA chartered accountant (ICAEW), with over five years of experience including two top ten accounting firms.</p></details>
  <details name="faq"><summary>Is investment or pension advice available?</summary><p>No. That advice is regulated and isn't part of these services. Budgeting, forecasting and planning are.</p></details>
</div>
```

## 11. Voice and content

Write as Aman, in the first person singular, in British English. Short, exact and calm. Speak to the reader as "you".

| Subject | Write | Avoid |
|---|---|---|
| Service | I prepare your year-end accounts and file them. | End-to-end compliance solutions for modern businesses. |
| Fees | We agree the fee before any work starts. | Competitive, transparent pricing. |
| Experience | Over five years, including two top ten accounting firms. | Naming a client or a past employer. |
| Advice | Budgeting, forecasting and planning decisions. | Anything that offers investment or pension advice. |
| Figures | Days to a deadline, dates, qualifications. | Retention rates, money saved, clients served. |

**Content rules**

- State that these are Aman's own services, not offered on behalf of any current or former employer.
- Never show the enquiry email address on a page or leave it in the page source. Store it as a server setting.
- Do not name clients or past employers.
- Do not offer regulated investment or pension advice.
- Include a privacy notice for enquiry details. Link it beside the form and in the footer.
- Show no prices.
- List only sectors Aman has confirmed.
- Publish no invented testimonials, client logos, ratings or results.

**Tax dates used on the site**

| Date | Meaning |
|---|---|
| 6 April | The tax year starts |
| 31 July | Second payment on account, for people who make them |
| 5 October | Register for Self Assessment, if you need to file and haven't before |
| 31 January | Online return and payment due |
| 5 April | The tax year ends |

## 12. Accessibility and quality

- Meet WCAG 2.2 AA.
- Touch targets are at least 44px.
- Keep the focus ring on every control.
- Use one `h1` per page and keep headings in order.
- Never signal anything by colour alone.
- Anything that moves for more than five seconds can be paused. All motion stops when reduced motion is on.
- Works from 360px wide with no sideways scroll, and at 200% zoom.
- Content never waits for scroll to appear.

**Never use:** rounded corners, bracketed labels, all-caps labels, tile shadows, gradients outside `--spectrum`, `--field` and the selector pattern, white text on the spectrum, stock photography, or scroll-reveal animation.

## 13. Code: tokens

```css
:root {
  /* Base */
  --paper: #FFFFFF;  /* page ground and tiles */
  --navy:  #081230;  /* text, dark tiles, footer */
  --slate: #525C78;  /* secondary text on paper or mist only */
  --edge:  #7C859C;  /* field borders */
  --line:  #DCE1EA;  /* dividers */
  --mist:  #EEF1F6;  /* quiet panels */

  --steel: #2F55A8;  /* icons and focus ring */

  /* Spectrum: warm is the start of the tax year, blue is the end */
  --amber: #E39A4B;
  --teal:  #6BCDC7;
  --sky:   #5DB6F7;  /* also the primary button */
  --spectrum: linear-gradient(90deg, var(--amber), var(--teal) 48%, var(--sky));
  --field: radial-gradient(90% 90% at 0% 100%, var(--amber), transparent 62%), radial-gradient(70% 90% at 88% 0%, #8CCBEB, transparent 70%), var(--teal);

  /* Status */
  --error: #B3261E;

  /* Type */
  --serif: "Newsreader", "Iowan Old Style", Georgia, serif;
  --sans:  "Geist", "Helvetica Neue", Arial, sans-serif;
  --mono:  "Geist Mono", ui-monospace, Menlo, monospace;
  --t-display: clamp(2.75rem, 1.5rem + 5vw, 5.75rem);
  --t-h1:      clamp(2.375rem, 1.6rem + 3vw, 4rem);
  --t-h2:      clamp(2rem, 1.5rem + 1.9vw, 3rem);
  --t-h3:      1.625rem;
  --t-lead:    1.25rem;
  --t-body:    1.0625rem;
  --t-small:   0.9375rem;
  --t-caption: 0.875rem;
  --t-figure:  clamp(5rem, 2.5rem + 10vw, 11rem);

  /* Space, 4px base */
  --s-1: 4px;  --s-2: 8px;  --s-3: 12px; --s-4: 16px; --s-5: 24px;
  --s-6: 32px; --s-7: 48px; --s-8: 64px; --s-9: 96px; --s-10: 128px;

  /* Shape: every corner is square */
  --radius: 0;
  --lift: 0 24px 48px -20px rgb(8 18 48 / .38);  /* a card on the blue pattern only */

  /* Layout */
  --wide: 1240px;
  --text: 62ch;
  --gutter: clamp(16px, 5vw, 64px);
  --quick: 160ms;   /* hover and press */
  --drift: 11s;     /* one rise of the hero bands */
}
```

## 14. Code: base and component CSS

Load after the tokens.

```css
*, *::before, *::after { box-sizing: border-box; min-width: 0; }
html { color-scheme: light; scroll-padding-top: 76px; -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--paper); color: var(--navy); font: 400 var(--t-body)/1.6 var(--sans); overflow-x: clip; }
h1, h2, h3, p, ul, ol, figure { margin: 0; }
h1, h2, h3, .display { font-family: var(--serif); font-weight: 300; font-optical-sizing: auto; text-wrap: balance; }
.display { font-size: var(--t-display); line-height: .98; letter-spacing: -.045em; }
h1 { font-size: var(--t-h1); line-height: 1; letter-spacing: -.04em; }
h2 { font-size: var(--t-h2); line-height: 1.04; letter-spacing: -.035em; }
h3 { font-size: var(--t-h3); line-height: 1.12; letter-spacing: -.025em; font-weight: 400; }
.lead { font-size: var(--t-lead); line-height: 1.5; max-width: 52ch; text-wrap: pretty; }
.small { font-size: var(--t-small); line-height: 1.5; }
.caption { font-size: var(--t-caption); line-height: 1.45; color: var(--slate); }
.data { font: 500 var(--t-caption)/1.4 var(--mono); }
.figure { font: 400 var(--t-figure)/.84 var(--sans); letter-spacing: -.065em; font-variant-numeric: tabular-nums; }
a { color: inherit; text-underline-offset: .22em; text-decoration-thickness: 1px; }
a:hover { text-decoration-thickness: 2px; }
:focus-visible { outline: 3px solid var(--steel); outline-offset: 3px; }
.on-dark :focus-visible, .on-dark .is-focus { outline-color: var(--paper); }
.icon { width: 32px; height: 32px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linejoin: miter; flex: none; }

/* Logo */
.logo { display: inline-flex; align-items: center; gap: .5em; font: 400 1.5rem/1 var(--serif); letter-spacing: -.035em; text-decoration: none; white-space: nowrap; }
.logo svg { height: 1.4em; width: auto; flex: none; }

/* Buttons: a square block with a chevron, then the label */
.btn { display: inline-flex; align-items: stretch; min-height: 48px; padding: 4px; border: 0; border-radius: 0; background: var(--sky); color: var(--navy); font: 500 var(--t-small)/1.2 var(--mono); letter-spacing: -.02em; text-decoration: none; white-space: nowrap; cursor: pointer; transition: background-color var(--quick), box-shadow var(--quick); }
.btn::before { content: ""; flex: none; width: 40px; background: var(--paper) var(--chev) center/12px no-repeat; transition: background-color var(--quick); --chev: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 16' fill='none' stroke='%23081230' stroke-width='2.250'%3E%3Cpath d='m2.500 1.500 6.500 6.500-6.500 6.500'/%3E%3C/svg%3E"); }
.btn > span { display: flex; align-items: center; padding: 0 18px 0 16px; }
.btn:hover, .btn.is-hover { background: #8CCBFA; }
.btn:hover::before, .btn.is-hover::before, .btn:active::before, .btn.is-pressed::before { background-color: var(--navy); --chev: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 16' fill='none' stroke='%23fff' stroke-width='2.250'%3E%3Cpath d='m2.500 1.500 6.500 6.500-6.500 6.500'/%3E%3C/svg%3E"); }
.btn:active, .btn.is-pressed { background: var(--sky); box-shadow: inset 0 0 0 2px var(--navy); }
.btn.is-focus { outline: 3px solid var(--steel); outline-offset: 3px; }
.btn-secondary { background: var(--mist); }
.btn-secondary:hover, .btn-secondary.is-hover { background: var(--line); }
.btn-secondary:active, .btn-secondary.is-pressed { background: var(--mist); }
.btn-paper { background: var(--paper); box-shadow: inset 0 0 0 1px var(--navy); }
.btn-paper:hover, .btn-paper.is-hover { background: var(--mist); }
.btn-paper:active { background: var(--paper); }
.btn-glass { background: rgb(255 255 255 / .18); color: var(--paper); }
.btn-glass:hover, .btn-glass.is-hover { background: rgb(255 255 255 / .3); }
.btn-large { min-height: 56px; font-size: 1rem; } .btn-large::before { width: 48px; } .btn-large > span { padding: 0 24px 0 20px; }
.btn-small { min-height: 44px; font-size: var(--t-caption); } .btn-small::before { width: 36px; } .btn-small > span { padding: 0 14px 0 12px; }
.btn[aria-disabled=true] { background: var(--mist); color: var(--slate); cursor: not-allowed; box-shadow: none; }
.btn[aria-disabled=true]::before { background: var(--line); }
.btn[aria-busy=true] { cursor: progress; background: var(--sky); }
.btn[aria-busy=true]::before { background: linear-gradient(var(--navy) 0 0) left/45% 100% no-repeat var(--paper); animation: load 1.1s ease-in-out infinite alternate; }
@keyframes load { from { background-position: left; } to { background-position: right; } }
.link { display: inline-flex; align-items: center; min-height: 44px; font-weight: 500; }

/* Hero: twelve monthly bands. The spectrum sits still; a white veil over each band drifts up and down. */
.hero { position: relative; isolation: isolate; display: grid; justify-items: center; align-content: start; min-height: clamp(600px, 52vw, 760px); padding: clamp(56px, 7vw, 104px) var(--gutter) 200px; overflow: hidden; text-align: center; }
.hero .lead { margin: 22px auto 30px; }
.year { position: absolute; inset: 0; z-index: -1; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); overflow: hidden; background: var(--spectrum); }
.year i { position: relative; overflow: hidden; background: linear-gradient(90deg, rgb(255 255 255 / .3), transparent 70%); }
.year i::before { content: ""; position: absolute; inset: -30% 0 -25%; background: linear-gradient(var(--paper) 46%, rgb(255 255 255 / .88) 58%, rgb(255 255 255 / .5) 74%, rgb(255 255 255 / .28) 90%); transform: translateY(var(--rest)); animation: drift var(--drift) ease-in-out infinite alternate; animation-delay: var(--at); }
.year span { position: absolute; left: 0; right: 0; bottom: 18px; font: 500 var(--t-caption)/1 var(--mono); font-style: normal; text-align: center; }
.year .due span::before { content: ""; display: block; width: 8px; height: 8px; margin: 0 auto 8px; background: var(--navy); }
.year.is-paused i::before { animation-play-state: paused; }
@keyframes drift { from { transform: translateY(-9%); } to { transform: translateY(13%); } }
.pause { position: absolute; right: 16px; bottom: 48px; width: 44px; height: 44px; padding: 0; border: 0; background: none; color: var(--navy); cursor: pointer; }
.pause::before { content: ""; display: block; width: 12px; height: 14px; margin: auto; border: solid currentColor; border-width: 0 3px; }
.pause[aria-pressed=true]::before { width: 0; height: 0; border: solid transparent; border-width: 8px 0 8px 13px; border-left-color: currentColor; }
.pause:hover { background: rgb(255 255 255 / .5); }
@media (prefers-reduced-motion: reduce) { .pause { display: none; } }

/* Rows of actions */
.row { display: flex; flex-wrap: wrap; gap: 12px 16px; align-items: center; }

/* Service grid: white tiles on the colour field, navy tile last */
.field-band { background: var(--field); padding: clamp(40px, 6vw, 88px) var(--gutter); }
.services { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.tile { display: flex; flex-direction: column; gap: 10px; min-height: 232px; padding: 24px; background: var(--paper); text-decoration: none; }
.tile .icon { margin-bottom: auto; color: var(--steel); }
.tile h3 { margin-top: 20px; }
a.tile:hover h3 { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .16em; }
.tile-dark { background: var(--navy); color: var(--paper); justify-content: flex-end; align-items: flex-start; }
.tile-dark h3 { margin: 0 0 8px; }

/* Deadline counter */
.deadline { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 32px clamp(32px, 6vw, 88px); align-items: end; }
.deadline h3 { margin-top: 24px; }
.yearbar { position: relative; padding: 52px 0 34px; }
.yearbar .track { height: 28px; background: repeating-linear-gradient(135deg, var(--line) 0 1px, var(--mist) 1px 5px); }
.yearbar .fill { height: 100%; background: var(--spectrum); }
.yearbar .now, .yearbar .due { position: absolute; white-space: nowrap; }
.yearbar .now { top: 18px; transform: translateX(-100%); padding-right: 8px; border-right: 2px solid var(--navy); height: 62px; }
.yearbar .due { bottom: 6px; height: 56px; display: flex; align-items: flex-end; transform: translateX(-100%); padding-right: 8px; border-right: 2px solid var(--navy); }

/* Facts */
.facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px 24px; padding: 0; list-style: none; }
.facts b { display: block; margin-bottom: 8px; font: 400 clamp(2.25rem, 4vw, 3.25rem)/1 var(--sans); letter-spacing: -.05em; }

/* Client selector */
.picker { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: clamp(28px, 5vw, 72px); align-items: stretch; }
.picker [role=tablist] { display: grid; align-content: center; gap: 4px; }
.picker [role=tab] { display: flex; align-items: center; gap: 16px; min-height: 60px; padding: 0; border: 0; background: none; color: var(--slate); font: 300 clamp(1.625rem, 3vw, 2.25rem)/1.1 var(--serif); letter-spacing: -.03em; text-align: left; cursor: pointer; }
.picker [role=tab]::before { content: ""; flex: none; width: 24px; height: 24px; background: var(--line); transition: background-color var(--quick); }
.picker [role=tab]:hover, .picker [aria-selected=true] { color: var(--navy); }
.picker [aria-selected=true]::before { background: var(--sky); box-shadow: inset 0 0 0 7px var(--sky), inset 0 0 0 20px var(--navy); }
.pattern { display: grid; place-items: center; min-height: 400px; padding: 28px; background: repeating-linear-gradient(0deg, transparent 0 13px, rgb(255 255 255 / .22) 13px 14px), repeating-linear-gradient(90deg, transparent 0 41px, rgb(255 255 255 / .22) 41px 42px), radial-gradient(80% 70% at 100% 100%, var(--teal), transparent 75%), linear-gradient(170deg, #4478D2, #5D9BE6); }
.card { width: min(100%, 380px); padding: 26px; background: var(--paper); box-shadow: var(--lift); }
.card ul { display: grid; gap: 12px; margin: 18px 0 0; padding: 18px 0 0; border-top: 1px solid var(--line); list-style: none; }
.card li { display: flex; gap: 12px; align-items: center; font-size: var(--t-small); line-height: 1.35; }
.card li .icon { width: 24px; height: 24px; color: var(--steel); }

/* Fields and notices */
.input { display: grid; gap: 6px; }
.input label { font-weight: 600; font-size: var(--t-small); }
.input .hint { font-size: var(--t-caption); color: var(--slate); line-height: 1.4; }
.input :is(input, select, textarea) { width: 100%; min-height: 52px; padding: 12px 16px; border: 1px solid var(--edge); border-radius: 0; background: var(--paper); color: var(--navy); font: 400 var(--t-body)/1.4 var(--sans); }
.input textarea { min-height: 120px; resize: vertical; }
.input select { appearance: none; padding-right: 44px; background: var(--paper) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' fill='none' stroke='%23081230' stroke-width='2'%3E%3Cpath d='m1 1 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 18px center; }
.input :is(input, select, textarea):hover { border-color: var(--navy); }
.input :is(input, select, textarea):focus-visible, .input .is-focus { border-color: var(--navy); outline: 3px solid var(--sky); outline-offset: 0; }
.input [aria-invalid=true] { border: 2px solid var(--error); }
.input .error { color: var(--error); font-size: var(--t-small); font-weight: 500; line-height: 1.4; }
.notice { display: grid; grid-template-columns: 52px minmax(0, 1fr); background: var(--mist); font-size: var(--t-small); line-height: 1.5; }
.notice > :first-child { display: grid; place-items: center; background: var(--sky); } .notice.tax > :first-child { background: var(--amber); }
.notice .icon { width: 24px; height: 24px; } .notice div { padding: 14px 18px; } .notice strong { display: block; font-size: var(--t-body); font-weight: 600; }

/* Questions */
.faq details { border-top: 1px solid var(--line); } .faq details:last-child { border-bottom: 1px solid var(--line); }
.faq summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 68px; padding-block: 12px; font: 400 1.5rem/1.2 var(--serif); letter-spacing: -.025em; cursor: pointer; list-style: none; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: ""; flex: none; width: 28px; height: 28px; background: linear-gradient(var(--navy) 0 0) center/12px 2px no-repeat, linear-gradient(var(--navy) 0 0) center/2px 12px no-repeat, var(--mist); }
.faq details[open] summary::after { background: linear-gradient(var(--navy) 0 0) center/12px 2px no-repeat, var(--sky); }
.faq details p { padding-bottom: 24px; max-width: var(--text); }

@media (max-width: 860px) {
  .deadline, .picker { grid-template-columns: minmax(0, 1fr); }
  .services, .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tile { min-height: 200px; }
}
@media (max-width: 560px) { .services { grid-template-columns: minmax(0, 1fr); } .tile { min-height: 168px; } .year span b { display: none; } .pattern { min-height: 340px; padding: 20px; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
```

## 15. Code: SVG sprite

Place once, straight after `<body>`. Use an icon with `<svg class="icon" aria-hidden="true"><use href="#i-tax"/></svg>`.

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="mark" viewBox="0 0 40 44"><path d="M20 1 37 10 20 19 3 10Z" fill="var(--m1, currentColor)"/><path d="M2 13.500 18.700 22.400V28.500L10.500 42.300 2 37.700Z" fill="var(--m2, currentColor)"/><path d="M38 13.500 21.300 22.400V28.500L29.500 42.300 38 37.700Z" fill="var(--m3, currentColor)"/></symbol>
  <symbol id="i-ledger" viewBox="0 0 32 32"><path d="M5 4.500h22v23H5zM11 4.500v23M15 11h8M15 16h8M15 21h5"/></symbol>
  <symbol id="i-filed" viewBox="0 0 32 32"><path d="M6 4.500h13l7 7v16H6zM19 4.500v7h7M11 19.500l3.500 3.500 6.500-7"/></symbol>
  <symbol id="i-tax" viewBox="0 0 32 32"><path d="M4.500 7.500h23v20h-23zM4.500 13.500h23M11 4v7M21 4v7M19.500 17l-7 7M12 17h2v2h-2zM18 22h2v2h-2z"/></symbol>
  <symbol id="i-advice" viewBox="0 0 32 32"><path d="M4.500 18.500h6v9h-6zM13 12.500h6v15h-6zM21.500 4.500h6v23h-6z"/></symbol>
  <symbol id="i-plan" viewBox="0 0 32 32"><path d="M4.500 4v23.500H28M9 21l6-6 4 4 8-9M21.500 10H27v5.500"/></symbol>
  <symbol id="i-info" viewBox="0 0 32 32"><path d="M4.500 4.500h23v23h-23zM16 14v8.500M16 9v2"/></symbol>
  <symbol id="i-check" viewBox="0 0 32 32"><path d="M4.500 4.500h23v23h-23zM10 16.500l4 4 8-9"/></symbol>
</svg>
```

## 16. Code: scripts

Place at the end of `<body>`. It fills the hero bands, pause button, deadline counter, service tiles and client selector.

```js
{
  const all = q => document.querySelectorAll(q);

  // Hero bands: April to March. Each band trails the one before it, so the drift travels across the year.
  const months = ['April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'March'];
  all('[data-year]').forEach(el => el.innerHTML = months.map((m, i) => `<i${m === 'Jan' ? ' class="due"' : ''} style="--at:${(-i * 1.7).toFixed(1)}s;--rest:${(2 + 9 * Math.cos(i / 11 * Math.PI * 1.6)).toFixed(1)}%"><span>${m[0]}<b style="font-weight:inherit">${m.slice(1)}</b></span></i>`).join(''));
  all('.pause').forEach(b => b.addEventListener('click', () => { const off = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', off); b.parentElement.querySelector('.year').classList.toggle('is-paused', off); }));

  // Deadline counter: days to the next 31 January, and position in the tax year.
  const now = new Date(), y = now.getFullYear(), utc = (a, b, c) => Date.UTC(a, b, c) / 864e5, today = utc(y, now.getMonth(), now.getDate());
  const dueYear = today > utc(y, 0, 31) ? y + 1 : y, days = utc(dueYear, 0, 31) - today;
  const startYear = today < utc(y, 3, 6) ? y - 1 : y, t0 = utc(startYear, 3, 6), span = utc(startYear + 1, 3, 5) - t0;
  const pos = d => Math.max(0, Math.min(100, (d - t0) / span * 100));
  all('[data-deadline]').forEach(el => {
    const q = s => el.querySelector(s), p = pos(today);
    q('[data-days]').textContent = days;
    q('[data-days-label]').textContent = `${days === 1 ? 'day' : 'days'} until 31 January ${dueYear}`;
    q('[data-fill]').style.width = p + '%'; q('[data-fill]').style.backgroundSize = p ? 1e4 / p + '% 100%' : '';
    q('[data-now]').textContent = 'Today'; q('[data-now]').style.left = p + '%';
    if (p < 16) Object.assign(q('[data-now]').style, { transform: 'none', padding: '0 0 0 8px', borderRight: 0, borderLeft: '2px solid var(--navy)' });
    q('[data-due]').style.left = pos(utc(startYear + 1, 0, 31)) + '%';
  });

  // Service tiles
  const services = [['ledger', 'Accounting services', 'Financial records kept accurate and useful.'], ['filed', 'Accounts preparation and submission', 'Year-end accounts prepared and filed.'], ['tax', 'Tax returns', 'For individuals, sole traders, landlords and companies.'], ['advice', 'Business advisory', 'Cash flow, structure and growth.'], ['plan', 'Business financial advice', 'Budgeting, forecasting and planning decisions.']];
  const icon = n => `<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  all('[data-services]').forEach(el => el.innerHTML = services.map(([i, h, p]) => `<a class="tile" href="#enquiry">${icon(i)}<h3>${h}</h3><p class="small">${p}</p></a>`).join('') + '<div class="tile tile-dark on-dark"><h3>Not sure which you need?</h3><a class="btn" href="#enquiry"><span>Ask Aman</span></a></div>');

  // Client selector
  const clients = [['Sole traders', 'Keep records straight and file on time', [['ledger', 'Accounting services'], ['tax', 'Tax returns'], ['plan', 'Budgeting and forecasting']]], ['Small companies', 'Close the year and plan the next', [['filed', 'Year-end accounts, prepared and filed'], ['tax', 'Company tax returns'], ['advice', 'Cash flow, structure and growth']]], ['Landlords', 'Report rental income correctly', [['ledger', 'Accounting services'], ['tax', 'Tax returns'], ['plan', 'Planning decisions']]], ['Other individuals', 'Get help with a return', [['tax', 'Tax returns'], ['ledger', 'Help with accounts']]]];
  all('[data-picker]').forEach(el => {
    const list = el.querySelector('[role=tablist]'), card = el.querySelector('.card'), panel = el.querySelector('[role=tabpanel]');
    list.innerHTML = clients.map(([n], i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="picker-panel">${n}</button>`).join('');
    const tabs = [...list.children];
    const pick = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); const [, h, items] = clients[i]; card.innerHTML = `<h3>${h}</h3><ul>${items.map(([n, s]) => `<li>${icon(n)}${s}</li>`).join('')}</ul>`; panel.setAttribute('aria-labelledby', 'tab-' + i); if (focus) tabs[i].focus(); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); pick((i + s + tabs.length) % tabs.length, true); } }); });
    pick(0);
  });
}
```

## 17. Confirm before launch

- **Trading name.** The original brief lists "Shahid & Co, to be confirmed". This system uses "Aman Accountants".
- **Sectors.** Aman still needs to confirm which sectors he has worked in. None are listed here.
- **ICAEW rules.** Check with ICAEW whether a practising certificate is needed and how the firm may describe itself.
- **Service links.** The script points service tiles at `#enquiry`. Change these if each service gets its own page.
