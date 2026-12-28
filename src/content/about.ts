import { draft } from './draft';

export const about = {
  heading: draft('You deal directly with me, from first call to filing.'),
  text: "I'm Aman Shahid, an ACA chartered accountant with over five years of experience, including two top ten accounting firms. These are my own services, not offered on behalf of any current or former employer.",
  facts: [
    { figure: 'ACA', label: 'Chartered accountant, ICAEW' },
    { figure: '5+', label: 'Years of experience' },
    { figure: '2', label: 'Top ten accounting firms worked in' },
    { figure: '5', label: 'Services, from records to returns' },
  ],
  feesHeading: 'We agree the fee first',
  feesText: "Tell me what you need and I'll confirm the fee before any work starts.",
  // Set to a file in /public once a real photograph of Aman exists, for example '/aman.jpg'.
  // Never a stock or generated face. Until then the portrait is left out.
  portrait: null as { src: string; alt: string } | null,
} as const;
