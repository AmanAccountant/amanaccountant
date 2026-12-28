import { draft, gap } from './draft';
import { business } from './business';
import { enquiriesOpen } from './features';

interface Privacy {
  title: string;
  description: string;
  intro: string;
  updated: string;
  sections: { heading: string; body: string[] }[];
}

const controller = () => [
  draft(
    `${business.legalName ?? gap('legal name of the business')} is responsible for the information described in this notice. In data protection law this is called the controller.`,
  ),
  draft(
    `You can write to ${business.address ?? gap('geographic address')} or email ${business.publicEmail ?? gap('public business email')}.`,
  ),
];

const rights = () => [
  draft(
    'You can ask for a copy of the information held about you, ask for it to be corrected or deleted, and object to how it is used. To do any of these, use the contact details at the top of this notice.',
  ),
  draft(
    "If you are unhappy with how your information has been handled, you can complain to the Information Commissioner's Office at ico.org.uk/make-a-complaint, or call its helpline on 0303 123 1113.",
  ),
];

// The whole page is a draft for Aman to approve. See docs/to-confirm.md.
// gap() marks something only Aman can supply. A production build fails while any gap remains.
// Each version is a function, so only the one in use adds its drafts and gaps to the launch checks.
const withForm = (): Privacy => ({
  title: 'Privacy notice',
  description: 'How Aman Accountants handles the details you send through the enquiry form.',
  intro: draft(
    'This notice explains what happens to the details you send through the enquiry form on this site.',
  ),
  updated: gap('date this notice was approved'),
  sections: [
    {
      heading: 'Who is responsible for your information',
      body: controller(),
    },
    {
      heading: 'What the enquiry form collects',
      body: [
        draft(
          'Your name, your email address, your phone number if you give one, which kind of client you are, which service your enquiry is about, and your message. If you use the questionnaire, the answers you choose are sent with your enquiry. They stay in your browser until you press send.',
        ),
        draft(
          'Please leave out bank details and National Insurance numbers. They are not needed for a first enquiry.',
        ),
        draft('This site sets no cookies and uses no analytics or tracking.'),
      ],
    },
    {
      heading: 'Why it is used',
      body: [draft('Only to reply to your enquiry. It is not used for marketing and it is not sold or shared for advertising.')],
    },
    {
      heading: 'The lawful basis',
      body: [
        draft(
          'Legitimate interests: you have asked for a reply, and your details are needed to give you one. If you go on to become a client, a separate engagement letter explains how your information is handled from then on.',
        ),
      ],
    },
    {
      heading: 'Who handles it',
      body: [
        draft(
          'Two companies process your enquiry on my behalf. Cloudflare hosts this site and receives the form when you send it. Resend delivers your enquiry to my inbox by email. Neither may use your details for its own purposes.',
        ),
        draft(`${gap('where these providers process data, and the safeguards for any transfer outside the UK')}`),
      ],
    },
    {
      heading: 'How long it is kept',
      body: [
        draft(
          `Enquiries are kept in my email inbox for ${gap('how long enquiries are kept')} and then deleted, unless you become a client. This site itself stores nothing: your enquiry is passed on by email and is not saved in a database or a log.`,
        ),
      ],
    },
    {
      heading: 'Your rights',
      body: [
        ...rights(),
        draft(`${gap("ICO registration number, if registration is needed")}`),
      ],
    },
  ],
});

// Phone only: the site itself collects nothing beyond what any web host needs to serve a page.
const phoneOnly = (): Privacy => ({
  title: 'Privacy notice',
  description: 'How Aman Accountants handles your details when you visit this site or call.',
  intro: draft('This notice explains what happens to your details when you visit this site or call me.'),
  updated: gap('date this notice was approved'),
  sections: [
    { heading: 'Who is responsible for your information', body: controller() },
    {
      heading: 'When you visit this site',
      body: [
        draft('This site has no forms and does not ask for your details. It sets no cookies and uses no analytics or tracking.'),
        draft(
          'Cloudflare hosts this site for me. To deliver pages and keep the site secure, it handles technical details such as your IP address. It may do this outside the UK, including in Europe and the United States, under standard contractual clauses with the UK Addendum.',
        ),
      ],
    },
    {
      heading: 'When you call',
      body: [
        draft(
          'I may note your name, your phone number and what you need help with. I use this only to deal with your enquiry. It is not used for marketing and it is not sold or shared for advertising.',
        ),
        draft(
          `If you do not become a client, I delete these notes after ${gap('how long call notes are kept')}. If you do, a separate engagement letter explains how your information is handled from then on.`,
        ),
      ],
    },
    {
      heading: 'The lawful basis',
      body: [
        draft(
          'Legitimate interests: you have asked for help and your details are needed to give it, and the site has to be delivered to you securely.',
        ),
      ],
    },
    { heading: 'Your rights', body: rights() },
  ],
});

export const privacy: Privacy = enquiriesOpen ? withForm() : phoneOnly();
