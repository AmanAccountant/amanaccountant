import type { ServiceId } from './services';

export type Testimonial = {
  quote: string; // the client's own words, shortened only with their agreement
  attribution: string; // "Sole trader, Leeds" by default. A name only with written consent
  clientType: 'Sole trader' | 'Small company' | 'Landlord' | 'Individual';
  service: ServiceId;
  receivedOn: string; // ISO date, not shown
  consent: boolean; // written permission held to publish these words
  incentivised: boolean; // if true, show "Received a benefit for this review" beside it
  sample: boolean; // true for layout placeholders
};

export const testimonialsSection = {
  heading: 'What clients say',
  incentivised: 'Received a benefit for this review',
  sampleLabel: 'Sample',
} as const;

// Every testimonial must be real. Add real entries above the samples.
// See the README, "Add a testimonial".
export const testimonials: Testimonial[] = [
  {
    quote: "Sample: a client's words about their tax return go here, in two or three short sentences.",
    attribution: 'Sample: client description',
    clientType: 'Sole trader',
    service: 'tax-returns',
    receivedOn: '2026-01-01',
    consent: false,
    incentivised: false,
    sample: true,
  },
  {
    quote: "Sample: a client's words about their year-end accounts go here, in two or three short sentences.",
    attribution: 'Sample: client description',
    clientType: 'Small company',
    service: 'accounts',
    receivedOn: '2026-01-01',
    consent: false,
    incentivised: false,
    sample: true,
  },
  {
    quote: "Sample: a client's words about their rental income records go here, in two or three short sentences.",
    attribution: 'Sample: client description',
    clientType: 'Landlord',
    service: 'accounting',
    receivedOn: '2026-01-01',
    consent: false,
    incentivised: false,
    sample: true,
  },
];

/**
 * Which testimonials may be shown.
 * Production shows an entry only when consent is true and sample is false.
 * Samples appear only outside production, and only when showSamples is on.
 */
export function visibleTestimonials(
  all: Testimonial[],
  opts: { showSamples: boolean; production: boolean },
): Testimonial[] {
  const real = all.filter((t) => t.consent && !t.sample);
  if (opts.production || !opts.showSamples) return real.slice(0, 3);
  return [...real, ...all.filter((t) => t.sample)].slice(0, 3);
}
