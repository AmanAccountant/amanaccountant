export const enquiry = {
  heading: 'Tell me what you need help with',
  footerHeading: 'Ready when you are',
  callLabel: 'Call Aman',
  copyLabel: 'Copy number',
  copiedLabel: 'Number copied',
  fields: {
    name: 'Your name',
    email: 'Email',
    phone: 'Phone',
    phoneHint: "Only needed if you'd like a reply by phone.",
    reply: 'How should I reply?',
    replyEmail: 'Email',
    replyPhone: 'Phone',
    who: 'Which describes you best?',
    service: 'What is it about?',
    notSure: "I'm not sure",
    message: 'What do you need help with?',
    messageHint: 'Leave out bank details and National Insurance numbers.',
  },
  chosen: "Chosen for you. Change it if it's wrong.",
  privacy: 'Your details are used only to reply to your enquiry.',
  privacyLink: 'Read the privacy notice',
  send: 'Send enquiry',
  sending: 'Sending',
  sent: 'Enquiry sent',
  summaryHeading: 'Check these before sending',
  failure: "Your enquiry wasn't sent. Try again, or call +44 7490 500000.",
  sentPage: {
    title: 'Enquiry sent',
    text: "Thank you. I'll reply using the contact details you gave.",
  },
} as const;

/** "Enquiry sent. Thank you, [first name]. I'll reply by [email or phone]." */
export function sentMessage(name: string, reply: 'email' | 'phone'): string {
  const first = name.trim().split(/\s+/)[0] ?? '';
  return `Thank you${first ? `, ${first}` : ''}. I'll reply by ${reply}.`;
}
