# For Aman to confirm

Everything was built without waiting for this list. **Do not launch until the blockers are cleared.**
A production build refuses to finish while draft copy or gaps remain, so nothing here can slip out by accident.

> **Launching phone only for now.** The enquiry form and questionnaire are switched off, so their lines below do not block this launch. Still needed: the phone-only wording ("Get in touch", step 1 of How it works), the phone-only privacy notice, legal name, address, public email, and how long call notes are kept.

## Blocks launch

- [ ] ICAEW practising certificate is in place, and the way the site describes the practice is acceptable to ICAEW
- [ ] Trading name: "Aman Accountants" or "Shahid & Co" (the site uses "Aman Accountants"; it is set once, in `src/content/site.ts`)
- [ ] Legal name, geographic address and a public business email for the business details block (`src/content/business.ts`; the block stays hidden until all three exist)
- [ ] Privacy page wording, including how long enquiries are kept
- [ ] Whether registration with the Information Commissioner's Office is needed
- [ ] Domain name, hosting account and email provider account
- [ ] All copy marked **Draft** (listed below)

## Can follow later

- [ ] Testimonials, each with written permission (the section is hidden until one real testimonial exists)
- [ ] Portrait photograph (left out until a real one exists; never a stock or generated face)
- [ ] Sectors: which of the ten in section 6.0 to show (none is shown until confirmed, in `src/content/sectors.ts`)

## Draft copy to approve or rewrite

These lines were written for the build. They are not from section 6.0 of the brief. Approve each one
by removing the `draft()` wrapper around it, or replace the words.

**About** (`src/content/about.ts`) (approved by Aman, 28 December 2026)

- Heading: "You deal directly with me, from first call to filing."

**How it works** (`src/content/steps.ts`) (approved by Aman, 28 December 2026)

- Step 2: "Receipts, statements and invoices, in whatever order you have them."
- Step 3: "I prepare the work and take you through it. Nothing is sent until you approve it."
- Step 4: "I submit it and you keep a copy for your records."

**Questions** (`src/content/faq.ts`) (approved by Aman, 28 December 2026)

- What should I send with my first enquiry? "Just a line or two about what you need. Please leave out bank details and National Insurance numbers."

**Service panels: "Good for" and "What to have ready"** (`src/content/services.ts`) (approved by Aman, 28 December 2026)

| Service | Good for | What to have ready |
|---|---|---|
| Accounting services | Sole traders, small companies and landlords | Bank statements. Sales and purchase records. Access to any bookkeeping software |
| Accounts preparation and submission | Small companies and sole traders | Last year's accounts. This year's records. Company number, if there is one |
| Tax returns | Individuals, sole traders, landlords and companies | Unique Taxpayer Reference (UTR), if you have one. Records of income and expenses. Any letters from HMRC |
| Business advisory | Small companies and sole traders | Recent accounts. The decision or problem on your mind |
| Business financial advice | Small companies and sole traders | Recent accounts. Expected income and costs. Plans for the year ahead |

**Questionnaire** (`src/content/questionnaire.ts`)

The whole questionnaire was added after the brief. Aman approved the banner, title, side note, the five questions and the way answers map to services on 28 December 2026. The result and sending lines are still drafts.

- Banner: "Get started". "Answer five questions. I'll show you where to start." "It takes the guesswork out of the first call. Nothing is sent until you choose to send it." Button: "Start the five questions".
- Page title: "Five questions to get started". Side note: "Answer what you can. Nothing is sent until you press send."
- Question 1, "Which describes you best?" (existing wording): Sole trader. Small company. Landlord. Another individual or business.
- Question 2, "What would you like help with?" "Choose all that apply.": the five existing needs from the service finder, plus "I'm not sure yet".
- Question 3, "How do you keep your records today?": In accounting software. In a spreadsheet. On paper, with receipts and statements. They're behind, or not started.
- Question 4, "Is anything due soon?": Yes, within a month. Yes, in the next few months. I've had a letter from HMRC. No. I'm planning ahead.
- Question 5, "What does the year ahead look like?": I'm just starting out. Much the same as this year. Growing the business. There's a big decision to make.
- Result: "Based on your answers". "Here's where I'd start". "Because you said:". "This is a starting point, not advice. We'll settle what you need when we talk."
- When nothing is clear: "Let's talk it through". "Your answers don't point to one service yet. Send them over and we'll work it out together."
- When something is due soon: "You said something is due soon. Calling is the quickest way to reach me." **Check this is true before launch.**
- Sending: "Send me your answers". "Add your details and I'll have your answers in front of me when I reply." "Anything to add?" "Optional. Leave out bank details and National Insurance numbers." Button: "Send my answers".

- [x] **The mapping from answers to services.** Approved by Aman, 28 December 2026. Aman should read the points in `src/content/questionnaire.ts` and say whether each answer points where he would point. In particular: a deadline hints at both tax returns and year-end accounts; a letter from HMRC points to tax returns; growth points to business advisory; a big decision points to business financial advice.

**Privacy notice** (`src/content/privacy.ts`)

The whole page is a draft and shows a "Draft for Aman to approve" banner outside production.
It should be read by Aman, and ideally by someone qualified in data protection, before launch.

## Gaps only Aman can fill

Shown on the privacy page as `[[To confirm: …]]`.

- [ ] Legal name of the business
- [ ] Geographic address
- [ ] Public business email (a business address; never the private enquiry inbox)
- [ ] How long enquiries are kept before they are deleted
- [ ] Where the hosting and email providers process data, and the safeguards for any transfer outside the UK
- [ ] ICO registration number, if registration is needed
- [ ] The date the notice was approved

The privacy draft now also says that questionnaire answers are sent with an enquiry and stay in the browser until then.

## Facts to re-check before launch

- [ ] **Tax dates, on GOV.UK.** The site says online Self Assessment returns, and any tax owed, are due by 31 January, and draws the tax year from 6 April to 5 April. These came from GOV.UK, not from the brief. Check them again.
- [ ] **Providers named in the privacy draft.** It names Cloudflare (hosting) and Resend (email). Change the wording if different providers are chosen.
- [ ] **"Business financial advice".** The site says, in Questions, that it does not give regulated investment or pension advice. Confirm the service name and description sit comfortably with that.

## Not yet verified (needs Aman's accounts or other devices)

- [ ] A real enquiry arriving in the private inbox from a preview deployment, with reply going to the visitor. Tested here only against a stand-in mail server.
- [ ] Security headers as served by the host. They are set in `public/_headers` and `src/lib/security-headers.ts`; check them on the first preview deployment.
- [ ] Safari, Firefox, iOS and Android. Automated tests ran in Chrome only.
