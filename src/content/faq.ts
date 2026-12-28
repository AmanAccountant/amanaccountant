
import { enquiriesOpen } from './features';

export const faqSection = { heading: 'Questions people ask' } as const;

const all: { q: string; a: string; formOnly?: boolean }[] = [
  {
    q: 'How are fees set?',
    a: 'We agree the fee after talking through what you need, and before any work starts.',
  },
  {
    q: 'Who do you work with?',
    a: 'Sole traders, small companies, landlords, and other individuals and businesses who need help with accounts or tax.',
  },
  {
    q: 'What qualification do you hold?',
    a: "I'm an ACA chartered accountant (ICAEW), with over five years of experience including two top ten accounting firms.",
  },
  {
    q: 'What should I send with my first enquiry?',
    formOnly: true,
    a: 'Just a line or two about what you need. Please leave out bank details and National Insurance numbers.',
  },
  {
    q: 'Do you give investment or pension advice?',
    a: "No. That advice is regulated and isn't part of these services. Budgeting, forecasting and planning are.",
  },
];

export const faq = all.filter((item) => enquiriesOpen || !item.formOnly);
