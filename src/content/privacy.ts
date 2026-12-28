import { draft, gap } from './draft';
import { business } from './business';

// The whole page is a draft for Aman to approve. See docs/to-confirm.md.
// gap() marks something only Aman can supply. A production build fails while any gap remains.
export const privacy = {
  title: 'Privacy notice',
  intro: draft(
    'This notice explains what happens to the details you send through the enquiry form on this site.',
  ),
  updated: gap('date this notice was approved'),
  sections: [
    {
      heading: 'Who is responsible for your information',
      body: [
        draft(
          `${business.legalName ?? gap('legal name of the business')} is responsible for the information you send through this site. In data protection law this is called the controller.`,
        ),
        draft(
          `You can write to ${business.address ?? gap('geographic address')} or email ${business.publicEmail ?? gap('public business email')}.`,
        ),
      ],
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
        draft(
          'You can ask for a copy of the information held about you, ask for it to be corrected or deleted, and object to how it is used. To do any of these, use the contact details at the top of this notice.',
        ),
        draft(
          "If you are unhappy with how your information has been handled, you can complain to the Information Commissioner's Office at ico.org.uk/make-a-complaint, or call its helpline on 0303 123 1113.",
        ),
        draft(`${gap("ICO registration number, if registration is needed")}`),
      ],
    },
  ],
} as const;
