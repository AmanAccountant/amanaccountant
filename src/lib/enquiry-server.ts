// Server side of the enquiry form: spam checks, validation, sending.
// Nothing here writes a name, contact detail or message to a log.
import {
  readEnquiry,
  validateEnquiry,
  hasErrors,
  emptyValues,
  type EnquiryValues,
  type EnquiryErrors,
} from './enquiry-schema';
import { sendEnquiry, type MailSettings } from './send-enquiry';
import { readAnswers, suggest, SOURCE_FIELD, SOURCE_START, type Answers } from './questionnaire';
import { NOT_SURE } from '../content/services';

/** `answers` is present when the post came from the questionnaire. */
export type EnquiryOutcome = { answers?: Answers } & (
  | { kind: 'sent'; status: 200; values: EnquiryValues }
  | { kind: 'invalid'; status: 422; values: EnquiryValues; errors: EnquiryErrors }
  | { kind: 'failed'; status: number; values: EnquiryValues }
);

const MAX_BODY = 16_000; // bytes. The form's own limits add up to far less.
const MIN_FILL_MS = 2_500;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60_000;

// Best effort, per server instance. See docs/decisions.md.
const recent = new Map<string, number[]>();

function rateLimited(address: string, now: number): boolean {
  const hits = (recent.get(address) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  hits.push(now);
  recent.set(address, hits);
  if (recent.size > 5_000) for (const [key, times] of recent) if (times.every((t) => now - t >= RATE_WINDOW_MS)) recent.delete(key);
  return hits.length > RATE_LIMIT;
}

function sameOrigin(request: Request, siteUrl?: string): boolean {
  const allowed = new Set<string>([new URL(request.url).origin]);
  if (siteUrl) {
    try {
      allowed.add(new URL(siteUrl).origin);
    } catch {
      /* ignore a malformed setting */
    }
  }
  const source = request.headers.get('origin') ?? request.headers.get('referer');
  if (!source) return false;
  try {
    return allowed.has(new URL(source).origin);
  } catch {
    return false;
  }
}

export async function handleEnquiry(
  request: Request,
  address: string,
  settings: MailSettings & { siteUrl?: string },
): Promise<EnquiryOutcome> {
  let answers: Answers | undefined;
  const failed = (status: number, values: EnquiryValues = emptyValues): EnquiryOutcome => ({ kind: 'failed', status, values, answers });

  if (!sameOrigin(request, settings.siteUrl)) return failed(403);

  const type = request.headers.get('content-type') ?? '';
  if (!type.toLowerCase().startsWith('application/x-www-form-urlencoded')) return failed(415);
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return failed(413);
  const body = await request.text();
  if (body.length > MAX_BODY) return failed(413);

  const params = new URLSearchParams(body);
  const values = readEnquiry(Object.fromEntries(params));

  // From the questionnaire: the answers stand in for the message, and choose the service.
  if (params.get(SOURCE_FIELD) === SOURCE_START) {
    answers = readAnswers((field) => params.getAll(field));
    values.service = suggest(answers).services[0]?.id ?? NOT_SURE;
  }

  // Hidden field: people never see it, simple bots fill it in.
  if ((params.get('website') ?? '') !== '') return failed(400, values);

  // Time to complete, when the browser recorded a start time.
  const started = Number(params.get('t'));
  const now = Date.now();
  if (params.get('t') && (!Number.isFinite(started) || now - started < MIN_FILL_MS)) return failed(400, values);

  const errors = validateEnquiry(values, { optionalMessage: Boolean(answers) });
  if (hasErrors(errors)) return { kind: 'invalid', status: 422, values, errors, answers };

  if (rateLimited(address, now)) return failed(429, values);

  const result = await sendEnquiry(values, settings, answers);
  if (result.ok) return { kind: 'sent', status: 200, values, answers };

  if (result.reason === 'not-configured') {
    console.error(`[enquiry] Not sent: missing environment variables: ${result.detail}`);
    return failed(503, values);
  }
  console.error(`[enquiry] Not sent: the email provider failed (${result.detail})`);
  return failed(502, values);
}
