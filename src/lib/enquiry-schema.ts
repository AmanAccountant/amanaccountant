// One schema, used in the browser and again on the server.
import { clientIds, type ClientId } from '../content/clients';
import { serviceIds, NOT_SURE, type ServiceChoice } from '../content/services';

export type ReplyBy = 'email' | 'phone';

export interface EnquiryValues {
  name: string;
  email: string;
  phone: string;
  reply: ReplyBy;
  who: ClientId | '';
  service: ServiceChoice;
  message: string;
}

export type EnquiryField = keyof EnquiryValues;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const FIELD_ORDER: EnquiryField[] = ['name', 'email', 'phone', 'reply', 'who', 'service', 'message'];
export const MESSAGE_MAX = 1000;
export const NAME_MAX = 100;
export const EMAIL_MAX = 254;

export const emptyValues: EnquiryValues = {
  name: '',
  email: '',
  phone: '',
  reply: 'email',
  who: '',
  service: NOT_SURE,
  message: '',
};

// Control characters, including the line breaks used for header injection.
const CONTROL = /[\u0000-\u001f\u007f]/;
const EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]{2,}$/;
const PHONE = /^\+?[0-9 ()\-.]{7,24}$/;

const text = (v: unknown): string => (typeof v === 'string' ? v : '');

/** Reads raw form values into a clean shape. Never throws. */
export function readEnquiry(raw: Record<string, unknown>): EnquiryValues {
  const reply = text(raw.reply) === 'phone' ? 'phone' : 'email';
  const who = text(raw.who);
  const service = text(raw.service);
  return {
    name: text(raw.name).trim(),
    email: text(raw.email).trim(),
    phone: text(raw.phone).trim(),
    reply,
    who: (clientIds as string[]).includes(who) ? (who as ClientId) : '',
    service: (serviceIds as string[]).includes(service) ? (service as ServiceChoice) : NOT_SURE,
    // Line breaks are allowed in the message. Normalise them, and drop other control characters.
    message: text(raw.message).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim(),
  };
}

export interface ValidateOptions {
  /** The questionnaire sends answers in place of a message, so the message may be empty. */
  optionalMessage?: boolean;
}

export function validateField(field: EnquiryField, v: EnquiryValues, opts: ValidateOptions = {}): string | undefined {
  switch (field) {
    case 'name':
      if (!v.name) return 'Enter your name.';
      if (v.name.length > NAME_MAX || CONTROL.test(v.name)) return 'Enter a shorter name, on one line.';
      return;
    case 'email':
      if (!v.email || v.email.length > EMAIL_MAX || CONTROL.test(v.email) || !EMAIL.test(v.email))
        return 'Enter a full email address, like name@example.com.';
      return;
    case 'phone':
      if (!v.phone) return v.reply === 'phone' ? 'Enter a phone number, so I can call you back.' : undefined;
      if (!PHONE.test(v.phone) || v.phone.replace(/\D/g, '').length < 7)
        return 'Enter a full phone number, like 07700 900123.';
      return;
    case 'who':
      if (!v.who) return 'Choose the option that describes you best.';
      return;
    case 'message':
      if (!v.message) return opts.optionalMessage ? undefined : 'Say what you need help with, in a line or two.';
      if (v.message.length > MESSAGE_MAX) return 'Shorten your message to 1,000 characters or fewer.';
      return;
    default:
      return;
  }
}

export function validateEnquiry(v: EnquiryValues, opts: ValidateOptions = {}): EnquiryErrors {
  const errors: EnquiryErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, v, opts);
    if (message) errors[field] = message;
  }
  return errors;
}

export const hasErrors = (e: EnquiryErrors): boolean => Object.keys(e).length > 0;
