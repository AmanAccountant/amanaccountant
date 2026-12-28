// The one doorway for sending an enquiry by email.
// To change provider, write another function with the Transport signature and use it below.
import type { EnquiryValues } from './enquiry-schema';
import { escapeHtml, headerSafe } from './escape';
import { services } from '../content/services';
import { clients } from '../content/clients';
import { enquiry } from '../content/enquiry';
import { site } from '../content/site';
import { questionnaire } from '../content/questionnaire';
import { suggest, summarise, type Answers } from './questionnaire';

export interface MailSettings {
  to?: string;
  from?: string;
  apiKey?: string;
  /** Override for tests. Defaults to Resend. */
  apiUrl?: string;
}

export interface Mail {
  to: string;
  from: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}

export type SendResult = { ok: true } | { ok: false; reason: 'not-configured' | 'provider'; detail: string };

type Transport = (mail: Mail, settings: Required<Pick<MailSettings, 'apiKey'>> & MailSettings) => Promise<SendResult>;

const resend: Transport = async (mail, settings) => {
  const base = (settings.apiUrl || 'https://api.resend.com').replace(/\/$/, '');
  try {
    const res = await fetch(`${base}/emails`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${settings.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: mail.from,
        to: [mail.to],
        reply_to: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { ok: true };
    // The status is safe to log. The body may echo the enquiry, so it is not read.
    return { ok: false, reason: 'provider', detail: `status ${res.status}` };
  } catch (err) {
    return { ok: false, reason: 'provider', detail: err instanceof Error ? err.name : 'request failed' };
  }
};

export function buildMail(v: EnquiryValues, to: string, from: string, answers?: Answers): Mail {
  const service = services.find((s) => s.id === v.service)?.name ?? enquiry.fields.notSure;
  const who = clients.find((c) => c.id === v.who)?.formLabel ?? '';
  const rows: [string, string][] = [
    ['Name', v.name],
    ['Reply by', v.reply === 'phone' ? 'Phone' : 'Email'],
    ['Email', v.email],
    ['Phone', v.phone || 'Not given'],
    ['Describes them best', who],
    ['About', service],
  ];
  // Questionnaire answers are fixed choices from the site's own list, never free text.
  const m = questionnaire.mail;
  const answerRows: [string, string][] = answers
    ? [
        ...summarise(answers, m.notAnswered).filter((row) => row.id !== 'who').map((row): [string, string] => [row.label, row.value]),
        [m.suggested, suggest(answers).services.map((s) => services.find((x) => x.id === s.id)!.name).join(', ') || m.none],
      ]
    : [];
  const message = v.message || (answers ? 'None added.' : '');
  const text = [
    answers ? 'New enquiry from the website questionnaire' : 'New enquiry from the website',
    '',
    ...rows.map(([k, val]) => `${k}: ${val}`),
    ...(answers ? ['', `${m.heading}:`, ...answerRows.map(([k, val]) => `${k}: ${val}`)] : []),
    '',
    'Message:',
    message,
    '',
    'Reply to this email to answer them directly.',
  ].join('\n');
  const html = [
    `<p>${answers ? 'New enquiry from the website questionnaire' : 'New enquiry from the website'}</p>`,
    '<table>',
    ...rows.map(([k, val]) => `<tr><th align="left">${escapeHtml(k)}</th><td>${escapeHtml(val)}</td></tr>`),
    '</table>',
    ...(answers
      ? [
          `<p><strong>${escapeHtml(m.heading)}</strong></p>`,
          '<table>',
          ...answerRows.map(([k, val]) => `<tr><th align="left">${escapeHtml(k)}</th><td>${escapeHtml(val)}</td></tr>`),
          '</table>',
        ]
      : []),
    `<p><strong>Message</strong></p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    '<p>Reply to this email to answer them directly.</p>',
  ].join('');
  return {
    to,
    from: `${site.name} website <${headerSafe(from)}>`,
    replyTo: headerSafe(v.email),
    // No visitor input in the subject line.
    subject: `Website enquiry: ${service}`,
    text,
    html,
  };
}

export async function sendEnquiry(values: EnquiryValues, settings: MailSettings, answers?: Answers): Promise<SendResult> {
  const missing = [
    !settings.to && 'ENQUIRY_TO',
    !settings.from && 'ENQUIRY_FROM',
    !settings.apiKey && 'RESEND_API_KEY',
  ].filter(Boolean);
  if (missing.length) return { ok: false, reason: 'not-configured', detail: missing.join(', ') };
  return resend(buildMail(values, settings.to!, settings.from!, answers), { ...settings, apiKey: settings.apiKey! });
}
