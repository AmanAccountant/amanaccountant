import { draft } from './draft';
import { enquiriesOpen } from './features';

export const site = {
  name: 'Aman Accountants',
  person: 'Aman Shahid',
  title: 'Aman Accountants | Accounts and tax for sole traders, landlords and small companies',
  description:
    'Aman Shahid, ACA chartered accountant (ICAEW). Accounting, year-end accounts, tax returns, business advisory and financial advice.',
  phoneDisplay: '+44 7490 500000',
  phoneHref: 'tel:+447490500000',
  qualification: 'Aman Shahid, ACA chartered accountant (ICAEW).',
  independence:
    'These are my own services, not offered on behalf of any current or former employer.',
} as const;

export const nav = [
  { label: 'Services', href: '/#services', id: 'services' },
  { label: 'How it works', href: '/#how-it-works', id: 'how-it-works' },
  { label: 'About', href: '/#about', id: 'about' },
  { label: 'Questions', href: '/#questions', id: 'questions' },
] as const;

export const hero = {
  headline: ['Accounts that add up.', "Tax that's filed."],
  lead: "I'm a chartered accountant for sole traders, landlords and small companies.",
  primary: enquiriesOpen ? 'Make an enquiry' : draft('Get in touch'),
  secondary: 'See what I can help with',
} as const;

// Tax dates come from GOV.UK. Check them again before launch.
export const deadline = {
  heading: 'The next date to remember',
  text: 'Online Self Assessment returns, and any tax owed, are due by 31 January.',
  calendar: 'Add to my calendar',
  calendarTitle: 'Self Assessment: online return and payment due',
  calendarNote:
    'Online Self Assessment returns, and any tax owed, are due by 31 January. Check the date on GOV.UK.',
} as const;
