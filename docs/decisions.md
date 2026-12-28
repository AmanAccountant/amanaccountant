# Decisions

Choices made during the build where the brief and design system left room. Each can be changed later.

## Project and tools

1. **Location and ports.** The project lives in `aman-accountants/`. Dev server on 3170, local production server on 3171, tests on 3181 to 3184, because the usual ports were taken on the build machine.
2. **Astro 7 with one server route.** Every page is static except `src/pages/enquiry.astro`, which receives the form. The hosting adapter is chosen in `adapter.ts` only: Cloudflare Workers by default (the owner's choice, 28 December 2026), Node when `ADAPTER=node` (local runs and tests).
3. **Email by Resend, called with `fetch`.** No SDK. The provider is isolated in `src/lib/send-enquiry.ts`, so swapping it touches one file.
4. **Tests use the Chrome already installed** (`channel: 'chrome'`), so nothing is downloaded. Safari and Firefox are not covered by automated tests.
5. **Fonts are self-hosted subsets** of Newsreader, Geist and Geist Mono (Latin, the weights the design system uses): 89KB in total. They were cut with fonttools from the `@fontsource-variable` packages.
6. **Use `localhost`, not `127.0.0.1`.** Astro's same-origin check for form posts only trusts the site's own host name.

## Security and privacy

7. **Content security policy by Astro's built-in feature**, as a meta tag with script hashes. `style-src 'self'` with no `unsafe-inline`. The directives a meta tag cannot carry (`frame-ancestors`), and HSTS, `nosniff`, the referrer policy and `X-Frame-Options`, are response headers in `public/_headers`. Cloudflare applies that file to static files only, so `src/middleware.ts` adds the same headers to `/enquiry`. **These must be checked on the first preview deployment.**
8. **No inline `style` attributes anywhere**, because of that policy. Per-item values (band positions, scene piece positions, the deadline bar) are written to `src/styles/generated.css` at build by `integrations/generated-css.ts`, or set from script through the CSSOM.
9. **HSTS is `max-age=31536000` without `includeSubDomains` or `preload`.** Those commit every subdomain of a domain that has not been chosen yet. Add them once the domain is settled.
10. **Spam and abuse checks on the form**: same-origin check, content-type check, a 16KB size limit, a hidden honeypot field, a minimum completion time of 2.5 seconds, and at most 5 sends per address in 10 minutes. A blocked send gets the same honest failure message, never a false success.
11. **The minimum-time check applies only when the browser recorded a start time.** Without JavaScript there is no start time, and the form must still send.
12. **The rate limit is held in memory** and is best effort. On serverless hosting each instance counts separately. This avoids storing addresses anywhere. If abuse appears, use the host's own rate limiting.
13. **Server logs say only what failed**: missing variable names or the provider's status code. Never names, contact details or messages.
14. **The build fails if the value of `ENQUIRY_TO` appears anywhere in the output**, in any environment.
15. **Privacy draft names Cloudflare and Resend**, because the site is set up for them. Change the wording if other providers are chosen.

48. **Launching phone only, at the owner's request (28 December 2026).** The form and questionnaire are switched off in `src/content/features.ts` until email is set up. `/start`, `/enquiry-sent` and `/enquiry` lead to the phone number. The tests cover both versions.

## Launch safety

16. **`draft()` and `gap()`.** Copy written for the build is wrapped in `draft()`. Facts only Aman can supply are marked with `gap()`, which prints `[[To confirm: …]]`. A production build (`SITE_ENV=production`, or any Cloudflare build that is not a preview) fails while either remains, while sample testimonials are switched on, or while any sample text is in the output.
17. **Testimonials show only when `consent` is true.** With none, the whole section is left out, and its place in the page closes up. Samples show only with `PUBLIC_SHOW_SAMPLES=true` outside production, each labelled "Sample". No review or rating structured data is produced.
18. **Sectors are all unconfirmed**, so none is shown.
19. **The business details block is hidden** until legal name, address and public email all exist.

## Structure and behaviour

20. **"Who I work with" is built from radio buttons**, not ARIA tabs. It works with no JavaScript, by keyboard, and becomes an accordion below 700px using the same markup.
21. **Service tiles are links to the form.** With JavaScript they open the service panel. Without it, they go to the form. The five services are always named on the page itself.
22. **The phone field is always visible**, and becomes required when "Phone" is chosen as the reply method. Hiding it needs JavaScript.
23. **`/enquiry` handles both kinds of send.** With JavaScript it answers in JSON and the page shows the result in place. Without, it redirects to `/enquiry-sent`, or shows the form again with errors and everything typed kept.
24. **The fourth client type is labelled "Another individual or business"** in the form and finder.
25. **Breakpoints follow the brief** where it names them (900px for the pinned scene). Elsewhere the design system's 860px and 560px are used.
26. **A `--section` spacing token** was added to `tokens.css` for the space between sections. It is built from the design system's spacing scale.
27. **The deadline count is worked out at build time and corrected in the browser** for the visitor's date in the Europe/London time zone. Without JavaScript, a visitor sees the count from the last build, so redeploy now and then (a scheduled daily deploy hook is the tidy answer).
28. **Calendar files exist for the build year and the five after it.** Each is an all-day event on 31 January with a reminder 31 days before.

## Motion

29. **The year-at-work scene** uses 24 receipt-shaped pieces on a mist stage: scattered, then sorted into 12 month columns of 2, then added up with a total rule, then closed into one sheet of 6 by 4 with a spectrum edge and a navy tick. Positions come from a seeded generator, so every build is identical.
30. **Scroll drives the scene through `ViewTimeline`** where the browser has it, with a scroll-position fallback where it does not. Below 900px, with reduced motion, or without JavaScript, the four states are shown as four still pictures beside their steps.
31. **A row of four state labels sits under the picture**, with one sliding marker, so the current state is never shown by motion alone.
32. **Only `transform`, `translate`, `opacity` and `clip-path` are animated** by this build. The one exception is the design system's own loading stripe on a busy button, which is kept as specified.
33. **Smooth scrolling for in-page links only when the visitor has not asked for reduced motion.**
34. **The send button holds its width while sending**, so the block crosses the whole button, and it turns into a tick only after it arrives.
35. **Page-to-page transitions** use the browser's cross-document view transition (200ms fade) where supported. Elsewhere pages simply load.
36. **The hero answers the pointer with a swell, not a step.** The brief asked for the band under the pointer to lift and its neighbours to follow by half. At the owner's request this became a soft hill of colour that follows the pointer across the months: highest under it, falling away over about three bands, with a slight dip beyond. Each band is a small spring, looser the further it is from the pointer, so the swell trails like a wake and settles with one gentle bob. The colour reaches higher when the pointer is higher on the screen, and the month names ride up with it by at most 12px. It still uses `translate`, so the drift is undisturbed. It is off for touch, for reduced motion, and while the background is paused. The loop runs only while something is moving.

## Questionnaire (added after the brief, at the owner's request)

37. **A "get started" questionnaire at `/start`, reached from a banner on the home page.** The banner sits after "How it works", where step 1 is "Tell me what you need". It is a real page, not a pop-up, so it has its own address, works with the back button and works without JavaScript.
38. **Five questions**: which describes you best, what you would like help with (several can be chosen), how records are kept today, whether anything is due soon, and what the year ahead looks like. The first two reuse wording already on the site. Everything else was written for the build and is marked as draft.
39. **Answers map only to the five existing services**, by points, in `src/content/questionnaire.ts`. Asking for a service by name is worth 3. Other answers are hints worth 1 to 3. A service is suggested at 3 points or more, if it also scores at least half as much as the strongest. At most three are shown, strongest first; on a tie, one asked for by name comes first. Each is shown with the answers that led to it. If nothing reaches 3, the page says "Let's talk it through" and suggests nothing.
40. **It is a starting point, never advice.** The result says so. It names services and repeats the visitor's own answers; it gives no tax opinion.
41. **The result page carries the contact form**, so the visitor goes straight from the suggestion to sending it. Name and email are still required. The message is optional there, because the answers stand in for it.
42. **Answers stay in the browser until the visitor presses send.** Nothing is stored: no cookies, no local storage, no server call before sending. They travel with the enquiry to `/enquiry`, the same single server route, and appear in the email with the suggested services. The server keeps only answers that match its own list, and works out the suggestion again itself, so a made-up value cannot reach the email.
43. **Without JavaScript the questionnaire is one long form**: five questions, then contact details. It sends in the ordinary way and the email still carries the answers and the suggestion. Only the on-page result needs JavaScript.
44. **With JavaScript on, the first question is shown alone from the first paint** (a `scripting` media query), so the page does not jump when the script takes over. If that script fails to load, the long form comes back.
45. **Each question has its own address** (`#q1` to `#q5`, `#result`). Nobody can skip ahead of an unanswered question. Next is a button: choosing an answer never moves the page on by itself.
46. **The two-step "Help me choose" finder in the services section is unchanged.** It answers "which service?" in two taps. The questionnaire is the fuller route for someone new. They overlap on the first two questions; merging them is a possible next step.
47. **The questionnaire tests use their own copy of the server** (port 3184), so they do not share the form's allowance of five sends in ten minutes with the other tests.

