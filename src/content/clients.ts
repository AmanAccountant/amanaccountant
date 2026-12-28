import type { Service } from './services';

export type ClientId = 'sole-trader' | 'small-company' | 'landlord' | 'individual';

export interface Client {
  id: ClientId;
  /** Plural, for the selector. */
  label: string;
  /** Singular, for the enquiry form and the finder. */
  formLabel: string;
  heading: string;
  items: { icon: Service['icon']; text: string }[];
  ask: string;
}

// Card content comes from the design system.
export const clients: Client[] = [
  {
    id: 'sole-trader',
    label: 'Sole traders',
    formLabel: 'Sole trader',
    heading: 'Keep records straight and file on time',
    items: [
      { icon: 'ledger', text: 'Accounting services' },
      { icon: 'tax', text: 'Tax returns' },
      { icon: 'plan', text: 'Budgeting and forecasting' },
    ],
    ask: 'Ask about sole trader accounts',
  },
  {
    id: 'small-company',
    label: 'Small companies',
    formLabel: 'Small company',
    heading: 'Close the year and plan the next',
    items: [
      { icon: 'filed', text: 'Year-end accounts, prepared and filed' },
      { icon: 'tax', text: 'Company tax returns' },
      { icon: 'advice', text: 'Cash flow, structure and growth' },
    ],
    ask: 'Ask about company accounts',
  },
  {
    id: 'landlord',
    label: 'Landlords',
    formLabel: 'Landlord',
    heading: 'Report rental income correctly',
    items: [
      { icon: 'ledger', text: 'Accounting services' },
      { icon: 'tax', text: 'Tax returns' },
      { icon: 'plan', text: 'Planning decisions' },
    ],
    ask: 'Ask about landlord tax',
  },
  {
    id: 'individual',
    label: 'Other individuals',
    formLabel: 'Another individual or business',
    heading: 'Get help with a return',
    items: [
      { icon: 'tax', text: 'Tax returns' },
      { icon: 'ledger', text: 'Help with accounts' },
    ],
    ask: 'Ask about a tax return',
  },
];

export const clientIds = clients.map((c) => c.id);
export const clientsSection = { heading: 'Who I work with', sectorsHeading: "Sectors I've worked in" } as const;
