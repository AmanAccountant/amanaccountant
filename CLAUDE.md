# Aman Accountants website

One-page site for a sole-practitioner chartered accountant, plus a privacy page, an enquiry
confirmation page and a 404. Astro, TypeScript (strict), plain CSS, no client framework.

## Read first

- `docs/build-brief.md`: structure, page order, copy, behaviour, motion, technology.
- `docs/design-system.md`: colour, type, spacing, shape, component styling.
- `docs/decisions.md`: choices made where the two documents were silent.
- `docs/to-confirm.md`: everything Aman still has to supply or approve.

**Precedence.** The design system wins on how things look. The brief wins on structure,
behaviour and technology.

## Commands

```bash
npm run dev            # dev server, http://localhost:3170
npm run build:local    # production build for this machine (Node adapter)
npm run start:local    # serves that build, http://localhost:3171
npm run check          # TypeScript and Astro type check
npm test               # Playwright: builds, starts its own servers on 3181 to 3184
npm run lighthouse     # needs start:local running
npm run screens        # review screenshots; needs start:local running
npm run build          # Cloudflare build (preview rules)
npm run build:production   # Cloudflare build with launch checks; fails while drafts or gaps remain
npm run deploy:preview     # builds and uploads a Cloudflare preview of the current branch
npm run deploy:production  # launch: runs the launch checks, then deploys
```

Use `localhost`, not `127.0.0.1`: the form's same-origin check only trusts the site's own host.

## Rules that must never be broken

- Follow the design system exactly. Add no colours, fonts, radii, shadows or gradients.
  Every value in `site.css` comes from a token in `tokens.css`. A test enforces this.
- Never invent testimonials, client names, results, statistics, sectors or credentials.
  Section 6.0 of the brief is the only source of facts about the business.
- Never put the private enquiry email address in the repository, the page, the page source
  or client-side code. It exists only as the `ENQUIRY_TO` environment variable on the host.
- Do not name clients or past employers.
- Do not offer regulated investment or pension advice.
- Work from 320px to 2560px wide.
- Everything important works without JavaScript: reading, navigation, calling, sending the form.
- Meet WCAG 2.2 AA.
- Never write names, contact details or messages to logs, analytics or a database.
  If environment variables are missing, log which ones and show the failure message.
  Never pretend an enquiry was sent.
- No analytics, trackers or cookies. No third-party origins.
- Do not build: chat, a cookie banner, pop-ups, a newsletter form, a blog, a client portal,
  a tax calculator or an AI assistant.

## How the code is laid out

- `src/content/`: all copy and data, including the questionnaire's questions and its answer-to-service points (`questionnaire.ts`). Wrap unapproved copy in `draft()`; mark missing facts with `gap()`.
- `src/components/`, `src/layouts/Base.astro`, `src/pages/`: markup. `src/pages/enquiry.astro` is the only server route; the questionnaire at `/start` posts to it too.
- `src/lib/`: validation shared by browser and server, the mail sender, deadline dates, scene geometry.
- `src/scripts/`: small browser modules. The scene, dialogs and form scripts load only when near or needed.
- `src/styles/`: `tokens.css`, `components.css` (from the design system), `site.css` (additions),
  `generated.css` (written at build by `integrations/generated-css.ts`; do not edit).
- `integrations/launch-checks.ts`: fails a production build on drafts, gaps, samples or a leaked inbox address.

## Things that will trip you up

- The content security policy has `style-src 'self'` with no `unsafe-inline`. Never write a
  `style=""` attribute. Per-item values go in `generated.css` or are set from script with
  `element.style.setProperty`.
- Animate only `transform`, `translate`, `opacity` and `clip-path`.
- Security headers live in two places: `public/_headers` for static files, `src/lib/security-headers.ts`
  for `/enquiry`. Cloudflare does not apply `_headers` to server responses. A test keeps them the same.
- Any Cloudflare build is treated as production unless `SITE_ENV=preview` or it comes from
  `cf previews deploy`. Do not weaken this to get a green build.
- The form and questionnaire can be switched off in `src/content/features.ts`. Check both versions
  after a change; `ENQUIRY_FORM=on` or `off` overrides the switch for a build.
- Fonts are cached for a year. If a font file changes, rename it.
