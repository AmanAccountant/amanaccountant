# Aman Accountants website: build brief

You are building a production website for Aman Accountants, a UK accounting practice run by one chartered accountant, Aman Shahid. You have two documents:

1. **This brief**: what to build, what it says, how it moves and when it is finished.
2. **`aman-accountants-design-system-v2.md`**: how it looks. Tokens, type, components, code and content rules.

Read both in full before you write any code.

**If they disagree:** the design system wins on colour, type, spacing, shape and component styling. This brief wins on structure, page order, motion, behaviour and technology. Section 4 lists the only additions to the design system that are approved.

---

## 1. Start here

1. Save both documents in the project at `docs/build-brief.md` and `docs/design-system.md`.
2. Create `CLAUDE.md` with the commands to run, the precedence rule above, the non-negotiables in section 2, and a pointer to both documents.
3. Write a short plan covering file structure, component list and the order of work. Then carry on without waiting for approval.
4. Build in the phases in section 13. Run and look at the site at the end of each one.

Ask a question only if something blocks the build and cannot be undone later. Otherwise make a sensible choice, record it in `docs/decisions.md` and keep going. Content that Aman must supply goes in `docs/to-confirm.md`, never invented.

## 2. Goal and non-negotiables

**Goal.** A sole trader, landlord or small company director lands on the page, understands within five seconds what Aman does and whether it is for them, and gets in touch.

**How to judge every decision:** does it make the services clearer, build justified trust, or make contact easier? If it does none of these, leave it out.

**Non-negotiables**

- Follow the design system exactly. Add no colours, fonts, radii, shadows or gradients.
- Never invent testimonials, client names, results, statistics, sectors or credentials. Section 6.0 is the only source of facts about the business.
- Never put the private enquiry email address in the repository, the page, the page source or client-side code.
- Do not name clients or past employers.
- Do not offer regulated investment or pension advice.
- Work from 320px to 2560px wide.
- Everything important works without JavaScript: reading, navigation, calling and sending the form.
- Meet WCAG 2.2 AA.

## 3. Technology

| Area | Use |
|---|---|
| Framework | Astro, latest stable version, with TypeScript in strict mode |
| Output | Static pages, plus one server endpoint for the enquiry form |
| Styling | Plain CSS. Tokens in `tokens.css`, components in `components.css`, both copied from the design system. No Tailwind, no UI kit |
| Behaviour | Small native TypeScript modules, one per component. No React or other client framework |
| Motion | CSS, Web Animations API, scroll-driven animations and View Transitions. No animation library |
| Fonts | Self-host Newsreader, Geist and Geist Mono as subset WOFF2. This replaces the Google Fonts link in the design system, so visitors make no third-party requests |
| Email | A transactional provider called from the server. Default to Resend behind a small `sendEnquiry()` interface so it can be swapped |
| Hosting | Vercel by default. Keep the adapter in one place so it can move |
| Tests | Playwright for behaviour and screenshots, axe for accessibility, Lighthouse for performance |

Keep all copy in typed content files under `src/content/`, not inside components. Aman should be able to change a service, question or testimonial by editing one file.

**Environment variables**, documented in `.env.example` with no real values:

```
ENQUIRY_TO=            # private inbox, server only
ENQUIRY_FROM=          # verified sending address on the site's domain
RESEND_API_KEY=
PUBLIC_SITE_URL=
PUBLIC_SHOW_SAMPLES=   # "true" in preview only, see section 7
```

## 4. Approved additions to the design system

Only these. Build each one from existing tokens.

- **Testimonials**: section 6.6.
- **Year at work scene**: section 6.3.
- **Service detail panel** and **service finder**: sections 6.2 and 8.1.
- **Mobile menu** and **mobile action bar**: sections 6.1 and 9.
- **Motion tokens**, added to `:root`:

```css
--move: 420ms;     /* panels, menus, tab content */
--settle: 720ms;   /* pieces finding their place */
--ease-out: cubic-bezier(.2, .7, .2, 1);
--ease-both: cubic-bezier(.65, 0, .2, 1);
```

## 5. Site structure

| Route | Purpose |
|---|---|
| `/` | The whole site: one landing page with anchored sections |
| `/privacy` | Privacy notice |
| `/enquiry-sent` | Confirmation when the form is sent without JavaScript. `noindex` |
| `/404` | Short, helpful, links home and to the enquiry form |

**Landing page order.** This replaces the order in the design system.

1. Header
2. Hero
3. Services
4. Year at work: how it works
5. Who I work with
6. Testimonials
7. Deadline counter
8. About and fees
9. Questions
10. Enquiry
11. Footer

Navigation links: Services, How it works, About, Questions. The header button is "Call Aman".

## 6. Landing page, section by section

### 6.0 Where the content comes from

Aman's original content brief is the only source of facts about the business. It is reproduced here in full, apart from two things held back on purpose: the private enquiry email and the names of past employers. Use it for content only. It says nothing about design, layout or motion.

| Topic | Fact |
|---|---|
| Name | Aman Shahid. Working business name in the brief: Shahid & Co, to be confirmed. This site uses Aman Accountants |
| Qualification | ACA Chartered Accountant (ICAEW) |
| Experience | Over five years, including two top ten accounting firms |
| Independence | His own services, not offered on behalf of any current or former employer |
| Accounting services | Keeping financial records accurate and useful |
| Accounts preparation and submission | Year-end accounts prepared and filed |
| Tax returns | Individuals, sole traders, landlords and companies |
| Business advisory | Cash flow, structure and growth |
| Business financial advice | Budgeting, forecasting and planning decisions |
| Clients | Sole traders, small companies, landlords, and other individuals and businesses needing help with accounts or tax |
| Fees | Agreed after discussing what the client needs, before work starts |
| Phone | +44 7490 500000 |
| Enquiries | By form, sent to a private address that is never displayed |

**Sectors, not confirmed.** Store these in `src/content/sectors.ts` with `confirmed: false` and show none of them until Aman confirms each one: manufacturing, food and drink; aviation, aerospace and transport; retail, consumer and leisure; technology and media; construction, property and housing; financial services, pensions and private equity; education and academies; charities, trusts and not for profit; healthcare, energy and professional services; SMEs, FTSE 100, PIE and AIM-listed companies. If any are confirmed, show them as a short plain list under the client selector, headed **Sectors I've worked in**.

**How to treat copy**

- Copy below without a mark restates these facts, or is a heading, label or interface message. Use it as written.
- Copy marked **Draft** goes beyond these facts. Build with it, and list it in `docs/to-confirm.md` for Aman to approve.
- The tax dates come from GOV.UK, not from the brief. Check them again before launch.
- Do not write any new claim about Aman, his work or his clients.

### 6.1 Header and hero

**Header.** Logo, navigation and "Call Aman". It stays at the top of the screen and gains its 1px line only after the page scrolls. Mark the section currently in view with an underline and `aria-current`.

**Hero.** Use the moving year from the design system.

- H1: **Accounts that add up. Tax that's filed.** One sentence per line.
- Lead: **I'm a chartered accountant for sole traders, landlords and small companies.**
- Primary button: **Make an enquiry**
- Text link: **See what I can help with**, to the services section

At 1440 by 900 and at 390 by 844, the headline, lead and primary button must be visible without scrolling, and the top of the services section must peek into view on desktop.

### 6.2 Services

The most important section after the hero. A visitor should be able to name all five services after one glance.

- H2: **What I can help with**
- Five white tiles and one navy tile on the colour field, as in the design system.
- All five names and descriptions are visible on load. Nothing essential hides behind a click.

**Selecting a tile opens its detail panel.** The panel is a native `<dialog>`: centred on desktop, full height on phones. Use a View Transition so the tile appears to grow into the panel. Without support, it opens with a simple 420ms reveal. The panel holds:

1. Service name and description
2. **Good for**: which clients it suits
3. **What to have ready**: a short checklist
4. **Ask about this**: closes the panel, goes to the form and selects this service

Closing returns focus to the tile. Escape and a visible Close button both work. Without JavaScript, the tile links to the enquiry form.

| Service | Good for (**Draft**) | What to have ready (**Draft**) |
|---|---|---|
| Accounting services | Sole traders, small companies, landlords | Bank statements, sales and purchase records, access to any bookkeeping software |
| Accounts preparation and submission | Small companies, sole traders | Last year's accounts, this year's records, company number if there is one |
| Tax returns | Individuals, sole traders, landlords, companies | Tax reference number, records of income and expenses, letters from HMRC |
| Business advisory | Small companies, sole traders | Recent accounts and the decision or problem on your mind |
| Business financial advice | Small companies, sole traders | Recent accounts, expected income and costs, plans for the year ahead |

Navy tile: **Not sure which you need?** with the button **Help me choose**, which opens the service finder in section 8.1.

### 6.3 Year at work: how it works

This is the signature scene. It explains the process by showing paperwork becoming a finished return.

- H2: **From a pile of paperwork to a filed return**
- Four steps:

| Step | Heading | Copy |
|---|---|---|
| 1 | Tell me what you need | Send an enquiry or call. We talk through what you need and agree the fee before any work starts. |
| 2 | Send me your records | Receipts, statements and invoices, in whatever order you have them. **Draft** |
| 3 | Check the figures | I prepare the work and take you through it. Nothing is sent until you approve it. **Draft** |
| 4 | It's filed | I submit it and you keep a copy for your records. **Draft** |

**The picture.** One set of 24 small square-cornered pieces of paper, drawn in HTML or SVG. The same 24 pieces are rearranged at each step. They never fade out and get replaced.

1. **Scattered.** Loose, slightly rotated, unevenly spaced. Plain white with 1px lines and a few short ruled strokes.
2. **Sorted.** They straighten and fall into 12 columns, one for each month from April to March.
3. **Added up.** Each column takes its place in the spectrum, amber in April to sky in March. A ruled total line draws beneath them.
4. **Filed.** The columns close together into one white sheet with a spectrum edge and a navy tick.

**Behaviour**

- On screens 900px and wider: the picture is sticky on one side and the four steps scroll past on the other. Scroll position drives the pieces, forwards and backwards. The scene lasts about 250% of the screen height.
- Below 900px: no pinning. Each step shows its own still state of the picture above the copy, and the pieces move into place once when it enters the screen.
- Never take over scrolling. No snapping, no wheel handling.
- Without JavaScript or with reduced motion: four still pictures with their copy.
- Give the picture one text alternative. Mark the individual pieces as decorative.
- Animate only `transform` and `opacity`. Hold 60 frames a second on a mid-range laptop.

### 6.4 Who I work with

The client selector from the design system.

- H2: **Who I work with**
- Choices: Sole traders, Small companies, Landlords, Other individuals
- Each card ends with a text link, for example **Ask about landlord tax**. It goes to the form with that client type selected.

Below 700px, use the same content as an accordion with the first item open, so the answer always sits next to the choice.

### 6.5 Deadline counter

The component from the design system, placed seventh on the page.

- H2: **The next date to remember**
- Text: **Online Self Assessment returns, and any tax owed, are due by 31 January.**
- Add a button: **Add to my calendar**. It downloads an `.ics` file for the next 31 January, with a reminder one month before.
- Work out dates in the Europe/London time zone. On 31 January itself, show **Due today**.
- Render a sensible value on the server, then correct it in the browser, so the figure is never blank.

### 6.6 Testimonials

- H2: **What clients say**
- Show up to three on desktop, side by side, separated by 1px lines. On phones and tablets use a native horizontal scroller with snap points, Previous and Next buttons, and the next one partly visible.
- Each one: the quote in Newsreader Light at heading 3 size, then the name or description, client type and service used.
- White ground, square corners, no card shadow, no quotation mark graphic, no stars, no stock portraits. Do not autoplay or rotate.

**Every testimonial must be real.** Fake reviews are a banned commercial practice in the UK. Store them like this:

```ts
type Testimonial = {
  quote: string;          // the client's own words, shortened only with their agreement
  attribution: string;    // "Sole trader, Leeds" by default. A name only with written consent
  clientType: 'Sole trader' | 'Small company' | 'Landlord' | 'Individual';
  service: ServiceId;
  receivedOn: string;     // ISO date, not shown
  consent: boolean;       // written permission held to publish these words
  incentivised: boolean;  // if true, show "Received a benefit for this review" beside it
  sample: boolean;        // true for layout placeholders
};
```

**Rules for showing them**

- Production shows an entry only when `consent` is true and `sample` is false.
- With no valid entries, production leaves out the whole section and its spacing. There is no empty state.
- Supply three samples for layout. Their quote text must be plainly a placeholder, such as "Sample: a client's words about their tax return go here, in two or three short sentences." Show a visible **Sample** label on each.
- Samples appear only when `PUBLIC_SHOW_SAMPLES` is `true`. Add a test that fails if a production build contains the word "Sample:" or any sample entry.
- Do not add review or rating structured data.

### 6.7 About and fees

Two columns on desktop: portrait on one side, text on the other.

- H2: **You deal directly with me, from first call to filing.** **Draft**
- Text: **I'm Aman Shahid, an ACA chartered accountant with over five years of experience, including two top ten accounting firms. These are my own services, not offered on behalf of any current or former employer.**
- The facts row from the design system: ACA, 5+, 2 and 5.
- Portrait slot at 4 to 5 ratio. Until there is a real photograph, leave the portrait out and let the text run wide. Never use a stock or generated face.
- Fees, as an H3: **We agree the fee first**. Text: **Tell me what you need and I'll confirm the fee before any work starts.** Show no prices.

### 6.8 Questions

The `.faq` component. H2: **Questions people ask**

| Question | Answer |
|---|---|
| How are fees set? | We agree the fee after talking through what you need, and before any work starts. |
| Who do you work with? | Sole traders, small companies, landlords, and other individuals and businesses who need help with accounts or tax. |
| What qualification do you hold? | I'm an ACA chartered accountant (ICAEW), with over five years of experience including two top ten accounting firms. |
| What should I send with my first enquiry? | Just a line or two about what you need. Please leave out bank details and National Insurance numbers. **Draft** |
| Do you give investment or pension advice? | No. That advice is regulated and isn't part of these services. Budgeting, forecasting and planning are. |

### 6.9 Enquiry

- H2: **Tell me what you need help with**
- Beside the form: the phone number as large text and a **Call Aman** link. On desktop, clicking the number also offers **Copy number**.

| Field | Type | Required |
|---|---|---|
| Your name | text | Yes |
| Email | email | Yes |
| Phone | tel | Only if "Phone" is chosen below |
| How should I reply? | radio: Email, Phone | Yes, Email by default |
| Which describes you best? | select: four client types | Yes |
| What is it about? | select: five services, plus "I'm not sure" | Yes, "I'm not sure" by default |
| What do you need help with? | textarea, 1,000 characters | Yes |

Under the message label: **Leave out bank details and National Insurance numbers.**
Above the button: **Your details are used only to reply to your enquiry.** with a link to the privacy notice.
Button: **Send enquiry**

### 6.10 Footer

As in the design system: the heading **Tell me what you need help with** is replaced by **Ready when you are**, because the form sits directly above. Include the phone number, navigation, privacy notice, qualification, independence statement and the business details from section 12 once supplied.

## 7. Contact form behaviour

**In the browser**

- Validate a field when the visitor leaves it, and all fields on send. Do not show errors while someone is still typing.
- On a failed send, show a short summary at the top linking to each field, and move focus to it.
- While sending: the button reads **Sending** and cannot be pressed twice.
- On success: replace the form with the notice **Enquiry sent. Thank you, [first name]. I'll reply by [email or phone].** Move focus to it. Do not promise a reply time.
- On failure: keep everything typed and show **Your enquiry wasn't sent. Try again, or call +44 7490 500000.**
- Services, selector cards and the finder can pre-select fields. Announce this quietly beside the field: **Chosen for you. Change it if it's wrong.**

**On the server**

- Accept a normal form POST as well as a scripted one. Without JavaScript, redirect to `/enquiry-sent`, or return the page with errors and values kept.
- Validate again with the same shared schema.
- Protect against spam with a hidden field, a minimum time to complete, an origin check and a rate limit per address. Do not use a CAPTCHA unless spam becomes a real problem.
- Escape all input. Block header injection. Limit the request size.
- Set the reply-to address to the visitor's email so Aman can answer directly.
- Never write names, contact details or messages to logs, analytics or a database.
- If environment variables are missing, fail with a clear server log and the friendly failure message. Never pretend an enquiry was sent.

**Sample content switch.** `PUBLIC_SHOW_SAMPLES` controls sample testimonials only. It must be off in production.

## 8. Extra features that earn their place

Build these now.

### 8.1 Service finder

Opens from **Help me choose**, in the same dialog style as the service detail.

1. **Which describes you best?** Four client types.
2. **What do you need?** "Get my records in order", "Finish my year-end accounts", "Send a tax return", "Improve cash flow or growth", "Plan a budget or forecast".
3. **Result:** the matching service, its description, what to have ready, and **Ask about this**, which fills in the form.

Show progress as two square steps. Include Back. It takes two taps. It suggests a service and must not give tax advice or calculate anything.

### 8.2 The rest

- **Add to my calendar** on the deadline counter.
- **Copy number** beside the phone number on desktop.
- **Mobile action bar** from section 9.
- **Print styles**, so the page prints cleanly in black on white with the phone number.

**Do not build:** chat, a cookie banner, pop-ups, a newsletter form, a blog, a client portal, a tax calculator or an AI assistant.

**Suggest later in `docs/later.md`:** online booking, short guides for landlords and sole traders, individual service pages for search, a secure document upload.

## 9. Responsive behaviour

Design each width on purpose. Do not simply shrink the desktop page.

| Width | Behaviour |
|---|---|
| 320 to 559px | One column. Menu button. Hero months show one letter. Service tiles are compact rows: icon left, text right, so all five fit in about one and a half screens |
| 560 to 859px | Two-column tiles. Menu button. Testimonials scroll sideways |
| 860 to 1199px | Full navigation. Three-column tiles. The scene pins from 900px |
| 1200 to 1919px | The full layout in a 1240px container |
| 1920px and up | The container stays at 1240px. The hero and colour field still reach the edges, and display type stops growing at its token maximum |

- **Mobile menu:** a full-screen white panel with large serif links, the phone number and **Make an enquiry**. Trap focus, close on Escape, lock the page behind it.
- **Mobile action bar:** below 860px, a bar at the foot of the screen with **Call** and **Make an enquiry**. It appears after the hero leaves the screen and hides while the enquiry form or footer is visible, or when the keyboard is open. Respect the device's safe area.
- Use container queries for components and fluid tokens for type.
- Use `svh` or `dvh` in place of `vh`.
- Hover effects apply only on devices that hover. Touch gets a pressed state.
- Check landscape phones, 200% zoom and long words.

## 10. Motion

Motion should make this site memorable, and every piece of it should mean something. The idea behind all of it: **things find their place.** Paper sorts itself, columns line up, the year moves forward. Pieces slide and settle square. Nothing bounces, spins or floats.

**Choreography**

| Moment | What happens | Time |
|---|---|---|
| Page load | The twelve hero bands rise from the base, April first, 40ms apart, then join the slow drift. The headline is readable from the first frame | 900ms, once |
| Pointer over the hero | The band under the pointer lifts slightly and its neighbours follow by half. Use the separate `translate` property so it does not disturb the drift | `--settle` |
| Opening a service | The tile grows into its panel. Its icon and title travel with it | `--move` |
| Year at work | Section 6.3. The one large scene on the page | Driven by scroll |
| Changing client type | The square marker slides to the new choice and the card's lines swap one after another, 40ms apart | `--move` |
| Deadline counter | The bar fills from 6 April to today, once, on first view | `--settle` |
| Moving between questions | The answer opens to its real height | `--move` |
| Sending the form | The button's square block travels across the button, then becomes a tick | `--settle` |
| Page to page | A cross-fade with the logo and header held still | 200ms |

**Rules**

- One large scene only. Everything else is quiet.
- No fade-up on scroll, no text splitting, no parallax, no custom cursor, no smooth-scroll library, no loading screen, no marquee.
- Content is fully visible in the HTML and never waits for an animation or observer.
- Treat scroll-driven CSS, View Transitions and animated height as enhancements, tested with `@supports`. The site must feel finished without them.
- Animate only `transform`, `translate`, `opacity` and `clip-path`. Clear `will-change` after use.
- Pause the hero drift when it is off screen or the tab is hidden.
- With reduced motion: no drift, no scene, no growing panels. State changes happen at once, and nothing is lost.
- The hero pause button is always present when the drift runs.

## 11. Quality bar

**Performance**, measured on a simulated mid-range phone:

- Lighthouse: Performance 95 or more. Accessibility, Best Practices and SEO 100.
- Largest Contentful Paint under 1.8 seconds, layout shift under 0.05, interaction delay under 150ms.
- Under 60KB of compressed JavaScript in total. Fonts under 140KB.
- Load the scene, dialogs and finder only when they are near or needed.

**Accessibility**

- One H1. Headings in order. Real landmarks. A skip link.
- Every control works by keyboard, with the design system's focus ring visible.
- Focus is trapped in dialogs and returned on close.
- Sticky header and action bar never cover the focused element.
- axe reports no violations at 390px and 1440px, including with a dialog and the menu open.

**Search and sharing**

- Title: **Aman Accountants | Accounts and tax for sole traders, landlords and small companies**
- Description, under 155 characters, naming the services and the qualification.
- Canonical URL, sitemap, robots file, favicon set and web manifest using the mark.
- A 1200 by 630 share image showing the hero bands and headline.
- `AccountingService` structured data with only confirmed facts: name, phone, URL and services. No address, opening hours or ratings until supplied.

**Security and privacy**

- Headers: a strict content security policy with no third-party origins, HSTS, `nosniff`, a referrer policy, and no framing.
- No analytics, trackers or cookies. If analytics are wanted later, choose a cookieless tool.

## 12. Privacy page and business details

Build `/privacy` in plain English using the design system's text styles. Mark the whole page **Draft for Aman to approve** in `docs/to-confirm.md`. Cover:

1. Who is responsible for the information
2. What the form collects: name, email, phone if given, client type, service and message
3. Why it is used: to reply to the enquiry
4. The lawful basis relied on
5. Who handles it: the hosting and email providers in use
6. How long it is kept
7. The visitor's rights, and how to complain to the Information Commissioner's Office

Leave a clearly marked gap for anything unknown. A build for production must fail while any gap marker remains on this page.

**Business details block.** Build a slot in the footer and on `/privacy` for: legal name, geographic address and a public contact email. Keep it hidden until values exist in `src/content/business.ts`. The public contact email must be a business address, never the private enquiry inbox.

## 13. Order of work

| Phase | Deliver | Check before moving on |
|---|---|---|
| 1. Foundation | Project, tokens, fonts, base styles, sprite, header, footer | Compare type, colour and buttons with the design system |
| 2. Content | Every section in final order with real copy, no motion | The page is clear and complete with JavaScript off |
| 3. Contact | Form, server endpoint, all states, privacy page | Success, error, offline and no-JavaScript paths all tested |
| 4. Interaction | Service panels, finder, selector, menu, action bar, calendar file | Keyboard and screen reader run-through |
| 5. Motion | Hero, scene and the rest of section 10 | Smooth at 60 frames a second, and complete with reduced motion |
| 6. Finish | Metadata, share image, headers, tests, README | Everything in section 14 |

**At the end of each phase**, take screenshots at 360, 768, 1024, 1440 and 1920px. Look at them critically as a design lead would. Check alignment, spacing, line breaks, empty areas and hierarchy, then fix what you find before continuing. Judge the scene from at least six scroll positions.

**Push the craft here:** the Year at work scene, the tile-to-panel transition, the hero's load and pointer response, and the phone layout. Spend your effort on these before adding anything new.

## 14. Finished means

- [ ] A new visitor can name the five services after seeing the first two sections.
- [ ] The enquiry form can be reached in one tap from anywhere on the page.
- [ ] A real enquiry arrives in the private inbox from a preview deployment, and replying goes to the visitor.
- [ ] The private email address is nowhere in the repository, build output or network responses.
- [ ] A production build contains no sample testimonials and no draft markers.
- [ ] There is no sideways scroll at 320, 360, 390, 768, 1024, 1440 or 2560px.
- [ ] The page is complete with JavaScript off, and with reduced motion on.
- [ ] It works in current Chrome, Safari, Firefox and Edge, and on iOS and Android.
- [ ] Section 11 targets are met, with the results recorded in the README.
- [ ] No value in the CSS bypasses the tokens.
- [ ] The README explains how to run, edit content, add a testimonial, set environment variables and deploy.

Finish with a short summary: what was built, decisions made, test results and the contents of `docs/to-confirm.md`.

## 15. For Aman to confirm

Copy this list into `docs/to-confirm.md` at the start. **Build everything without waiting for it, but do not launch until the blockers are cleared.**

**Blocks launch**

- [ ] ICAEW practising certificate is in place, and the way the site describes the practice is acceptable to ICAEW
- [ ] Trading name: "Aman Accountants" or "Shahid & Co"
- [ ] Legal name, geographic address and a public business email for the business details block
- [ ] Privacy page wording, including how long enquiries are kept
- [ ] Whether registration with the Information Commissioner's Office is needed
- [ ] Domain name, hosting account and email provider account
- [ ] All copy marked **Draft**

**Can follow later**

- [ ] Testimonials, each with written permission
- [ ] Portrait photograph
- [ ] Sectors: which of the ten in section 6.0 to show
