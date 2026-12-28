# Aman Accountants

The website for Aman Accountants: one page, plus a privacy notice, an enquiry confirmation page and a 404.

Built with Astro, TypeScript and plain CSS. No client framework, no analytics, no cookies, no third-party requests.

- What to build and why: [docs/build-brief.md](docs/build-brief.md)
- How it should look: [docs/design-system.md](docs/design-system.md)
- Choices made along the way: [docs/decisions.md](docs/decisions.md)
- **What Aman must confirm before launch: [docs/to-confirm.md](docs/to-confirm.md)**
- Ideas for later: [docs/later.md](docs/later.md)
- Picking this project up from someone else: [HANDOVER.md](HANDOVER.md)

## Run it

Needs Node 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3170. Use `localhost`, not `127.0.0.1`, or the form's same-origin check will refuse to send.

To run the real production build on your own machine:

```bash
npm run build:local
```

```bash
npm run start:local
```

Open http://localhost:3171. Without the environment variables below, the form shows its failure message and the server log names what is missing. That is correct: it never pretends an enquiry was sent.

## Edit content

All words and data live in `src/content/`. Nothing else needs to change for a copy edit.

| To change | Edit |
|---|---|
| Name, phone, navigation, hero, deadline wording | `site.ts` |
| The five services and their panels | `services.ts` |
| Who I work with | `clients.ts` |
| How it works | `steps.ts` |
| About and fees | `about.ts` |
| Questions | `faq.ts` |
| Form labels and messages | `enquiry.ts` |
| Questionnaire: questions, answers, result wording, banner | `questionnaire.ts` |
| Privacy notice | `privacy.ts` |
| Legal name, address, public email | `business.ts` |
| Sectors | `sectors.ts` (set `confirmed: true` to show one) |
| Portrait | put the file in `public/`, then set `portrait` in `about.ts` |

**Draft copy.** A line wrapped in `draft('…')` has not been approved. To approve it, remove the wrapper and keep the words. A missing fact is marked `gap('…')` and shows on the page as `[[To confirm: …]]`; replace it with the real value. A production build fails while any draft or gap remains.

Validation rules are shared by the browser and the server, in `src/lib/enquiry-schema.ts`.

### The questionnaire

The "get started" questionnaire lives at `/start`, with a banner on the home page. Its five questions, their answers and the way answers point to services are all in `src/content/questionnaire.ts`.

Each answer can carry `points` towards one or more services:

```ts
{ id: 'paper', label: draft('On paper, with receipts and statements'), points: { accounting: 2 } },
```

- 3 points means the visitor asked for that service outright. 1 or 2 is a hint.
- A service is suggested once it reaches 3 points, if it also has at least half the points of the strongest. Up to three are shown.
- `alone: true` makes an answer clear the others in its question ("I'm not sure yet").
- `urgent: true` shows the "something is due soon" line with the phone number.

Services can only be ones in `services.ts`. To add or reword a question, edit the list; the page, the email and the summary follow. The rules that turn points into a suggestion are in `src/lib/questionnaire.ts`, and `tests/start.spec.ts` checks them.

## Switch the enquiry form on or off

`open` in `src/content/features.ts` controls the form and the questionnaire. While it is `false` the site is phone only, with its own privacy notice, and needs no email settings. Setting it to `true` brings back the form, the questionnaire and the form's privacy notice; their unapproved lines then block a launch again, and the three enquiry secrets must be set on Cloudflare.

## Add a testimonial

Every testimonial must be real, with written permission to publish it.

1. Open `src/content/testimonials.ts`.
2. Add an entry **above** the samples:

```ts
{
  quote: 'The client’s own words.',
  attribution: 'Sole trader, Leeds', // a name only with written consent
  clientType: 'Sole trader',         // 'Sole trader' | 'Small company' | 'Landlord' | 'Individual'
  service: 'tax-returns',            // an id from services.ts
  receivedOn: '2027-02-14',          // not shown; kept as a record
  consent: true,                     // written permission is held
  incentivised: false,               // true adds "Received a benefit for this review"
  sample: false,
},
```

3. Up to three are shown. The section stays hidden until at least one entry has `consent: true`.

Do not shorten or tidy a quote without the client's agreement. No star ratings and no review structured data are produced, on purpose.

## Environment variables

Copy `.env.example` to `.env` for local work. Set the same names in the host's dashboard. Never commit real values.

| Name | Purpose | Where |
|---|---|---|
| `ENQUIRY_TO` | The private inbox that receives enquiries. **Server only. Never put it anywhere else.** | Preview and production |
| `ENQUIRY_FROM` | A verified sending address on the site's own domain | Preview and production |
| `RESEND_API_KEY` | Resend API key. Server only | Preview and production |
| `PUBLIC_SITE_URL` | Full public address, no trailing slash | Preview and production |
| `PUBLIC_SHOW_SAMPLES` | `true` shows three labelled sample testimonials | Preview only. A production build fails if it is on |

Replies to an enquiry go to the visitor, because their address is set as reply-to. The build fails if the value of `ENQUIRY_TO` appears anywhere in the output.

## Deploy

The site is set up for Cloudflare Workers. `cloudflare.config.ts` describes the Worker.

1. Sign in with `npx cf auth login`.
2. Deploy a preview. It gets its own `workers.dev` address, which search engines are told not to index:

```bash
npm run deploy:preview
```

3. In Resend, verify the sending domain and create an API key.
4. In the Cloudflare dashboard, open the Worker's Settings, then Variables and secrets. Add `ENQUIRY_TO`, `ENQUIRY_FROM` and `RESEND_API_KEY` as secrets, under Production and under Previews Base. Previews made before that do not pick them up.
5. A production build uses `https://amanaccountant.co.uk`. To give a preview its own address, or to change the domain, set `PUBLIC_SITE_URL`. It is read when the site is built, so set it in the shell that runs the deploy, or as a build variable if Cloudflare builds from GitHub.
6. On the preview, check:
   - an enquiry arrives in the private inbox, and replying goes to the visitor;
   - the response headers include HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY` and `Content-Security-Policy: frame-ancestors 'none'` (from `public/_headers`, and `src/lib/security-headers.ts` for `/enquiry`);
   - the private address is not in the page source or any network response.
7. Clear every blocker in [docs/to-confirm.md](docs/to-confirm.md).
8. Launch with `npm run deploy:production`. The launch checks stop it if any draft copy, gap or sample remains, and Cloudflare stops it if a secret is missing.

To deploy from GitHub instead, connect the repository in the Worker's Settings, then Build. Set the production branch to `live` (not `main`), leave the build command empty, set the deploy command to `npx cf deploy` and the Preview command to `npx cf previews deploy`.

To use another host, change `adapter.ts` and move the headers from `public/_headers` to that host's own format.

The deadline count is correct for every visitor with JavaScript. Without it, a visitor sees the count from the last build, so a scheduled daily deploy is worth setting up.

## Check your work

```bash
npm run check
```

```bash
npm test
```

```bash
npm run lighthouse
```

`npm test` builds the site and starts its own servers, including a stand-in mail server, so no real email is sent. `npm run lighthouse`, `npm run screens` and `npm run screens:states` need `npm run start:local` running in another terminal.

## Results

Recorded on 28 December 2026, on the local production build.

**Lighthouse**, simulated mid-range phone, median of three runs:

| Page | Performance | Accessibility | Best Practices | SEO | Largest paint | Layout shift | Blocking time |
|---|---|---|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 | 1.20s | 0 | 0ms |
| Questionnaire | 100 | 100 | 100 | 100 | 1.35s | 0 | 0ms |
| Privacy | 100 | 100 | 100 | 100 | 1.20s | 0 | 0ms |

Targets were Performance 95 or more, the rest 100, largest paint under 1.8s, layout shift under 0.05, interaction delay under 150ms. The local server does not compress responses, so a hosted build should do no worse.

**Weight**

| | Compressed size | Limit |
|---|---|---|
| JavaScript, all files | 14.6KB | 60KB |
| CSS | 12.6KB | |
| Fonts, three files | 89.4KB | 140KB |
| Home page HTML | 7.2KB | |

The scene, dialogs, form and questionnaire scripts load only when near or needed.

**Automated tests**: 101 of 101 pass (Playwright with axe, in Chrome).

- Page order, one H1, headings in order, all five services named on load.
- No sideways scroll at 320, 360, 390, 768, 1024, 1440 and 2560px. Container stays 1240px wide.
- Complete with JavaScript off, including sending the form and seeing errors with everything typed kept.
- Reduced motion: no drift, no pointer swell in the hero, no pinned scene, no growing panels, nothing lost.
- Hero: a swell of colour follows the pointer, and stills when the background is paused.
- axe: no violations at 390px and 1440px, with a service panel, the finder and the menu open, and with form errors showing.
- Keyboard: every control reachable with the focus ring visible; focus trapped in dialogs and returned on close; nothing focused is hidden by the header or action bar; touch targets at least 44px.
- Form: field checks on leaving a field, error summary, phone needed only for a phone reply, honeypot, size limit, wrong origin refused, missing variables give an honest failure, the mail goes to the inbox with reply-to set to the visitor.
- Questionnaire: answers map only to existing services; one question at a time with progress; back, the browser's back button and Change keep answers; the result shows the suggested services and why; the email carries the answers and the suggestion; made-up answers are dropped; it sends without JavaScript; axe finds nothing at 390px and 1440px.
- The private inbox address is in no page, script or response.
- No value in `site.css` bypasses the tokens. No inline styles. No third-party origin.
- Type check: 0 errors, 0 warnings.
- The form, no-JavaScript, questionnaire and page tests also pass on Cloudflare's local runtime.
- A production build fails, as intended, while draft copy and gaps remain, and when samples are switched on.

**Reviewed by eye** at 360, 768, 1024, 1440 and 1920px, plus 320px, 2560px and a phone held sideways. The scene was judged at twelve scroll positions.

**Not verified**

- Safari, Firefox, iOS and Android. Tests ran in Chrome only.
- A real enquiry from a preview deployment. This needs the hosting and email accounts.
- The security headers as served by the host.
