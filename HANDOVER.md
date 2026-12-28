# Hand-over

This package is the complete source for the Aman Accountants website. It is built and tested,
but **not launched**: nothing has been deployed, and the content still needs the owner's sign-off.

Your job, in order: get it running, put it on GitHub, deploy a preview, then clear the launch
blockers with Aman.

## What you have

| | |
|---|---|
| The site | One page, plus `/start` (a five-question questionnaire), `/privacy`, an enquiry confirmation page and a 404 |
| Stack | Astro 7, TypeScript (strict), plain CSS. No client framework. About 15KB of JavaScript |
| Server code | One route, `/enquiry`, which emails the enquiry through Resend. Everything else is static |
| Hosting target | Cloudflare Workers. Change `adapter.ts`, `cloudflare.config.ts` and `public/_headers` to use another host |
| Tests | 101 Playwright tests, including accessibility (axe), no-JavaScript and security checks |

Where to read next:

- [README.md](README.md): run, edit content, environment variables, deploy, test results.
- [docs/to-confirm.md](docs/to-confirm.md): **everything Aman must supply or approve before launch.**
- [docs/decisions.md](docs/decisions.md): 47 choices made during the build, and why.
- [docs/build-brief.md](docs/build-brief.md) and [docs/design-system.md](docs/design-system.md): the original brief and design system. The design system wins on look; the brief wins on structure, behaviour and technology.
- [CLAUDE.md](CLAUDE.md): the same rules in short form, for anyone using an AI coding assistant on this project.
- [docs/later.md](docs/later.md): ideas held back from this release.

## 1. Get it running

Needs Node 22.12 or newer (`.nvmrc` says 22) and, for the tests, Google Chrome installed.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3170. Use `localhost`, not `127.0.0.1`: the form refuses posts from any other host name.

Then confirm the package is sound on your machine:

```bash
npm run check
```

```bash
npm test
```

You should see 0 type errors and 101 tests passing. The tests build the site, start their own servers
on ports 3181 to 3184 and use a stand-in mail server, so no real email is sent.

## 2. Put it on GitHub

The package has no Git history. Create an **empty, private** repository on GitHub first (no README,
no licence, no `.gitignore`), then, from this folder:

```bash
git init -b main
```

```bash
git add .
```

```bash
git commit -m "Aman Accountants website: initial hand-over"
```

```bash
git remote add origin git@github.com:YOUR-ACCOUNT/YOUR-REPOSITORY.git
```

```bash
git push -u origin main
```

Before the first commit, run `git status` and check that no `.env` file is listed. `.gitignore`
already excludes `.env`, `node_modules`, `dist` and `.cloudflare`.

`.github/workflows/ci.yml` runs the type check and the tests on every push and pull request.
**It has not been run on GitHub yet.** If it fails on the first push for a reason that is about the
runner and not the code (Chrome missing, a timing-sensitive test), fix the workflow, not the test.

Worth setting on the repository: protect `main`, and require the CI check before merging.

## 3. Deploy a preview on Cloudflare

Follow "Deploy" in [README.md](README.md). In short: `npx cf auth login`, then `npm run deploy:preview`.

> **A production deploy fails on purpose.** While draft copy, unfilled gaps or sample testimonials
> remain, `integrations/launch-checks.ts` stops `cf deploy` with "This build is not ready for
> production". That is the guard working. Only previews can be deployed until the blockers are
> cleared. Do not switch the guard off to get a green build.

On the first preview, check the three things that could not be checked before hand-over:

- [ ] An enquiry arrives in the private inbox, and replying to it goes to the visitor. Do the same from `/start`: the email should list the questionnaire answers.
- [ ] The response headers include `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY` and `Content-Security-Policy: frame-ancestors 'none'`. They are set in `public/_headers`, and in `src/lib/security-headers.ts` for `/enquiry`.
- [ ] The site works in Safari, Firefox, and on an iPhone and an Android phone. The automated tests ran in Chrome only.

## 4. Clear the launch blockers

All of these are Aman's to answer. The full list, with the exact wording of every draft line, is in
[docs/to-confirm.md](docs/to-confirm.md). In short:

- ICAEW practising certificate, and ICAEW's acceptance of how the practice is described.
- Trading name: "Aman Accountants" or "Shahid & Co".
- Legal name, geographic address and a public business email.
- Privacy notice wording, how long enquiries are kept, and whether ICO registration is needed.
- Domain name, hosting account and email provider account.
- Every line of draft copy, including the whole questionnaire and the way its answers map to services.

To approve a draft line, remove the `draft()` wrapper around it in `src/content/`. To fill a gap,
replace the `gap()` call with the real value. When none remain, the production build passes.

## 5. Launch

1. `amanaccountant.co.uk` is in `cloudflare.config.ts` and its DNS is on Cloudflare. Its two old GoDaddy parking A records must be replaced when the domain is attached.
2. Make sure `PUBLIC_SHOW_SAMPLES` is not set, and the three enquiry secrets are set under Production.
3. Run `npm run deploy:production`. The launch checks run; the build must pass without changes to them.
4. Send one real enquiry through the live site.
5. Re-check the tax dates on GOV.UK (the site states 31 January and a 6 April to 5 April tax year).

## Rules that must not be broken

These come from the brief and are enforced by tests where possible.

- **The private enquiry inbox address appears nowhere except the `ENQUIRY_TO` environment variable on the host.** Not in the repository, the page, the page source, client code, logs or commit messages. The build fails if its value is found in the output.
- Never invent testimonials, client names, results, statistics, sectors or credentials. Do not name clients or past employers.
- Do not offer regulated investment or pension advice.
- Never log names, contact details or messages. Never report an enquiry as sent when it was not.
- No analytics, trackers, cookies or third-party requests.
- Follow the design system exactly: no new colours, fonts, radii, shadows or gradients.
- Everything important works without JavaScript. WCAG 2.2 AA. 320px to 2560px.

## Known limits

- **The form's rate limit is held in memory.** On serverless hosting each instance counts separately, so it is best effort. Use the host's own rate limiting if abuse appears.
- **The deadline count is fixed at build time for visitors without JavaScript.** Everyone else gets today's figure. A scheduled daily deploy keeps it fresh.
- **Two tools overlap.** The two-step "Help me choose" finder in the services section and the `/start` questionnaire ask the same first two questions. Merging them is an open decision for the owner.
- **Testimonials, sectors, portrait and business details are hidden** until real content exists. This is deliberate.

## Dependency advisories

On 28 December 2026, after the move to Cloudflare, `npm audit` reports 7 advisories (5 moderate, 2 high).
All come from `svgo`, a build-time tool Astro uses, through `css-select`, `css-what` and `domutils`.

- `npm audit fix --force` would move Astro from 7 back to 5 and break the build. **Do not run it.**
- They clear when Astro publishes a release with updated dependencies. Run `npm update` and `npm audit` again when you pick the project up, then `npm test`.

## Third-party material

- Fonts: Newsreader, Geist and Geist Mono, self-hosted as subsets in `public/fonts/`, under the SIL Open Font Licence 1.1. Licence texts are in `docs/licences/`.
- npm packages are listed in `package.json`. None is loaded from a third-party origin at run time.
