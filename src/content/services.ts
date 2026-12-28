
export type ServiceId = 'accounting' | 'accounts' | 'tax-returns' | 'advisory' | 'financial-advice';

export interface Service {
  id: ServiceId;
  name: string;
  description: string;
  icon: 'ledger' | 'filed' | 'tax' | 'advice' | 'plan';
  goodFor: string;
  haveReady: string[];
}

// Order is fixed by the design system.
export const services: Service[] = [
  {
    id: 'accounting',
    name: 'Accounting services',
    description: 'Financial records kept accurate and useful.',
    icon: 'ledger',
    goodFor: 'Sole traders, small companies and landlords',
    haveReady: [
      'Bank statements',
      'Sales and purchase records',
      'Access to any bookkeeping software',
    ],
  },
  {
    id: 'accounts',
    name: 'Accounts preparation and submission',
    description: 'Year-end accounts prepared and filed.',
    icon: 'filed',
    goodFor: 'Small companies and sole traders',
    haveReady: [
      "Last year's accounts",
      "This year's records",
      'Company number, if there is one',
    ],
  },
  {
    id: 'tax-returns',
    name: 'Tax returns',
    description: 'For individuals, sole traders, landlords and companies.',
    icon: 'tax',
    goodFor: 'Individuals, sole traders, landlords and companies',
    haveReady: [
      'Unique Taxpayer Reference (UTR), if you have one',
      'Records of income and expenses',
      'Any letters from HMRC',
    ],
  },
  {
    id: 'advisory',
    name: 'Business advisory',
    description: 'Cash flow, structure and growth.',
    icon: 'advice',
    goodFor: 'Small companies and sole traders',
    haveReady: ['Recent accounts', 'The decision or problem on your mind'],
  },
  {
    id: 'financial-advice',
    name: 'Business financial advice',
    description: 'Budgeting, forecasting and planning decisions.',
    icon: 'plan',
    goodFor: 'Small companies and sole traders',
    haveReady: [
      'Recent accounts',
      'Expected income and costs',
      'Plans for the year ahead',
    ],
  },
];

export const serviceIds = services.map((s) => s.id);
export const NOT_SURE = 'not-sure' as const;
export type ServiceChoice = ServiceId | typeof NOT_SURE;

export const servicesSection = {
  heading: 'What I can help with',
  unsureHeading: 'Not sure which you need?',
  unsureButton: 'Help me choose',
  goodFor: 'Good for',
  haveReady: 'What to have ready',
  ask: 'Ask about this',
} as const;

// Service finder: the second question maps one to one onto a service.
export const finder = {
  whoQuestion: 'Which describes you best?',
  needQuestion: 'What do you need?',
  resultLabel: 'This looks like the right place to start',
  needs: [
    { label: 'Get my records in order', service: 'accounting' },
    { label: 'Finish my year-end accounts', service: 'accounts' },
    { label: 'Send a tax return', service: 'tax-returns' },
    { label: 'Improve cash flow or growth', service: 'advisory' },
    { label: 'Plan a budget or forecast', service: 'financial-advice' },
  ] satisfies { label: string; service: ServiceId }[],
} as const;
