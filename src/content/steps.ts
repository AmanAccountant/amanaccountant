
import { draft } from './draft';
import { enquiriesOpen } from './features';

export const stepsSection = {
  heading: 'From a pile of paperwork to a filed return',
  // The one text alternative for the picture.
  alt: 'Twenty-four loose pieces of paper are sorted into twelve monthly columns, from April to March. The columns are added up, then closed together into one filed return, marked with a tick.',
  states: ['Scattered', 'Sorted', 'Added up', 'Filed'],
} as const;

export const steps = [
  {
    heading: 'Tell me what you need',
    copy: enquiriesOpen
      ? 'Send an enquiry or call. We talk through what you need and agree the fee before any work starts.'
      : draft('Give me a call. We talk through what you need and agree the fee before any work starts.'),
  },
  {
    heading: 'Send me your records',
    copy: 'Receipts, statements and invoices, in whatever order you have them.',
  },
  {
    heading: 'Check the figures',
    copy: 'I prepare the work and take you through it. Nothing is sent until you approve it.',
  },
  {
    heading: "It's filed",
    copy: 'I submit it and you keep a copy for your records.',
  },
];
