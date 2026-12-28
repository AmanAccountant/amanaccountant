# Build plan

Written at the start of the build and kept as a record. All six phases are complete.

## File structure

```
astro.config.ts, adapter.ts     site settings; the hosting adapter is chosen in one file
integrations/                   generated-css.ts, launch-checks.ts
src/content/                    all copy and data, one file per section
src/lib/                        shared validation, mail sender, deadline dates, scene geometry
src/components/                 one component per section, plus header, footer, menu, action bar
src/layouts/Base.astro          head, landmarks, header, footer
src/pages/                      index, privacy, enquiry (server), enquiry-sent, 404, calendar files, robots
src/scripts/                    small browser modules, loaded when needed
src/styles/                     tokens, components (design system), site (additions), generated
public/                         fonts, favicon set, share image, manifest
tests/                          Playwright and axe
scripts/                        screenshots, Lighthouse, image generation
docs/                           brief, design system, decisions, to-confirm, later
```

## Components

Header, MobileMenu, Hero, Services (tiles, service panel, finder), YearAtWork with ScenePic,
Picker (who I work with), Testimonials, Deadline, About, Faq, Enquiry with EnquiryForm,
Footer with BusinessDetails, ActionBar, Sprite, Icon, Logo.

## Order of work

1. **Foundation.** Project, tokens, fonts, base layout, header, footer, security headers.
2. **Content.** Every section as static, readable HTML with final or draft copy.
3. **Contact.** The form, the server route, validation, mail sending, failure handling.
4. **Interaction.** Service panels, finder, menu, picker, action bar, copy number.
5. **Motion.** Hero bands, the year-at-work scene, panel growth, send button, reduced motion.
6. **Finish.** Tests, accessibility, performance, search and sharing, launch checks, documents.

The site was run and reviewed at the end of each phase, at 360, 768, 1024, 1440 and 1920px.
