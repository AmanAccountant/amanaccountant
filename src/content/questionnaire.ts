// The "get started" questionnaire: five questions that point to one or more of the five services.
// The questions, answers, points and banner were approved by Aman on 28 December 2026.
// Answers only ever point to services that exist in services.ts. Nothing here gives advice.
import { draft as markDraft } from './draft';
import { enquiriesOpen } from './features';
import { clients } from './clients';
import { finder, type Service, type ServiceId } from './services';

// While the questionnaire is switched off nobody can see it, so its drafts do not hold up a launch.
const draft = (text: string) => (enquiriesOpen ? markDraft(text) : text);

export type QuestionId = 'who' | 'need' | 'records' | 'timing' | 'ahead';

export interface Option {
  id: string;
  label: string;
  /** How strongly this answer points to each service. 3 is a direct request, 1 is a hint. */
  points?: Partial<Record<ServiceId, number>>;
  /** Clears the other answers to the same question, and is cleared by them. */
  alone?: boolean;
  /** Something is due soon. The result page says that calling is quicker. */
  urgent?: boolean;
}

export interface Question {
  id: QuestionId;
  /** Form field name. "who" is shared with the enquiry form. */
  field: string;
  title: string;
  hint?: string;
  /** Short label for the summary of answers, on the page and in the email. */
  short: string;
  multiple: boolean;
  options: Option[];
}

// The services each kind of client is shown on the home page, read from their card.
const iconService: Record<Service['icon'], ServiceId> = {
  ledger: 'accounting',
  filed: 'accounts',
  tax: 'tax-returns',
  advice: 'advisory',
  plan: 'financial-advice',
};

export const questions: Question[] = [
  {
    id: 'who',
    field: 'who',
    title: finder.whoQuestion,
    short: 'Describes them best',
    multiple: false,
    options: clients.map((c) => ({
      id: c.id,
      label: c.formLabel,
      points: Object.fromEntries(c.items.map((item) => [iconService[item.icon], 1])) as Option['points'],
    })),
  },
  {
    id: 'need',
    field: 'q_need',
    title: 'What would you like help with?',
    hint: 'Choose all that apply.',
    short: 'Wants help with',
    multiple: true,
    options: [
      ...finder.needs.map((n): Option => ({ id: n.service, label: n.label, points: { [n.service]: 3 } as Option['points'] })),
      { id: 'unsure', label: "I'm not sure yet", alone: true },
    ],
  },
  {
    id: 'records',
    field: 'q_records',
    title: 'How do you keep your records today?',
    short: 'Records today',
    multiple: false,
    options: [
      { id: 'software', label: 'In accounting software' },
      { id: 'spreadsheet', label: 'In a spreadsheet', points: { accounting: 1 } },
      { id: 'paper', label: 'On paper, with receipts and statements', points: { accounting: 2 } },
      { id: 'behind', label: "They're behind, or not started", points: { accounting: 3 } },
    ],
  },
  {
    id: 'timing',
    field: 'q_timing',
    title: 'Is anything due soon?',
    short: 'Anything due soon',
    multiple: false,
    options: [
      { id: 'month', label: 'Yes, within a month', points: { 'tax-returns': 1, accounts: 1 }, urgent: true },
      { id: 'months', label: 'Yes, in the next few months', points: { 'tax-returns': 1, accounts: 1 } },
      { id: 'letter', label: "I've had a letter from HMRC", points: { 'tax-returns': 2 }, urgent: true },
      { id: 'none', label: "No. I'm planning ahead", points: { advisory: 1, 'financial-advice': 1 } },
    ],
  },
  {
    id: 'ahead',
    field: 'q_ahead',
    title: 'What does the year ahead look like?',
    short: 'The year ahead',
    multiple: false,
    options: [
      { id: 'starting', label: "I'm just starting out", points: { accounting: 2 } },
      { id: 'steady', label: 'Much the same as this year' },
      { id: 'growing', label: 'Growing the business', points: { advisory: 2, 'financial-advice': 1 } },
      { id: 'decision', label: "There's a big decision to make", points: { 'financial-advice': 2, advisory: 1 } },
    ],
  },
];

export const questionnaire = {
  path: '/start',
  title: 'Five questions to get started',
  description: 'Answer five questions to see which of my services fit, then send them to me with your enquiry.',
  intro: 'Answer what you can. Nothing is sent until you press send.',
  progress: (n: number, of: number) => `Question ${n} of ${of}`,
  next: 'Next',
  back: 'Back',
  finish: draft('See where to start'),
  change: 'Change',
  chooseOne: 'Choose one to continue.',
  chooseSome: 'Choose at least one to continue.',
  answersHeading: draft('Your answers'),
  result: {
    label: draft('Based on your answers'),
    heading: draft("Here's where I'd start"),
    unsureHeading: draft("Let's talk it through"),
    unsureText: draft("Your answers don't point to one service yet. Send them over and we'll work it out together."),
    because: draft('Because you said:'),
    note: draft("This is a starting point, not advice. We'll settle what you need when we talk."),
    urgent: draft('You said something is due soon. Calling is the quickest way to reach me.'),
  },
  send: {
    heading: draft('Send me your answers'),
    text: draft("Add your details and I'll have your answers in front of me when I reply."),
    message: draft('Anything to add?'),
    messageHint: draft('Optional. Leave out bank details and National Insurance numbers.'),
    button: draft('Send my answers'),
    home: 'Back to the home page',
  },
  banner: {
    label: 'Get started',
    heading: "Answer five questions. I'll show you where to start.",
    text: 'It takes the guesswork out of the first call. Nothing is sent until you choose to send it.',
    button: 'Start the five questions',
  },
  mail: {
    heading: 'Questionnaire answers',
    suggested: 'Suggested services',
    none: 'None yet',
    notAnswered: 'Not answered',
  },
} as const;
