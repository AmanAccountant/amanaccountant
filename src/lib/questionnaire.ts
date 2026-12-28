// Reads questionnaire answers and turns them into a suggestion of services.
// Shared by the browser (to show the result) and the server (to put it in the email).
import { questions, type Question, type QuestionId } from '../content/questionnaire';
import { services, type ServiceId } from '../content/services';

/** Chosen option ids for each question. Unknown values never get in. */
export type Answers = Record<QuestionId, string[]>;

export const emptyAnswers = (): Answers => ({ who: [], need: [], records: [], timing: [], ahead: [] });

/** Marks a form post as coming from the questionnaire. */
export const SOURCE_FIELD = 'source';
export const SOURCE_START = 'start';

const MAX_SUGGESTED = 3;
const DIRECT = 3; // points for asking for a service by name

/** Reads answers from form values, keeping only options that exist. */
export function readAnswers(get: (field: string) => string[]): Answers {
  const answers = emptyAnswers();
  for (const q of questions) {
    const known = get(q.field).filter((v) => q.options.some((o) => o.id === v));
    let chosen = [...new Set(known)];
    // An answer that stands alone ("I'm not sure yet") wins over the rest.
    const alone = chosen.find((id) => q.options.find((o) => o.id === id)?.alone);
    if (alone) chosen = [alone];
    answers[q.id] = q.multiple ? chosen : chosen.slice(0, 1);
  }
  return answers;
}

export const answered = (answers: Answers, q: Question): boolean => answers[q.id].length > 0;
export const anyAnswered = (answers: Answers): boolean => questions.some((q) => answered(answers, q));

/** The labels chosen for one question. */
export const labelsFor = (answers: Answers, q: Question): string[] =>
  answers[q.id].map((id) => q.options.find((o) => o.id === id)!.label);

export interface Suggestion {
  /** Up to three services, strongest first. Empty when the answers point nowhere yet. */
  services: { id: ServiceId; reasons: string[] }[];
  urgent: boolean;
}

/**
 * Adds up the points behind each service.
 * A service is suggested when it was asked for directly, or when hints add up to as much.
 * Others join it only if they score at least half as much as the strongest.
 * On a tie, a service the visitor asked for by name comes first.
 */
export function suggest(answers: Answers): Suggestion {
  const score = new Map<ServiceId, number>();
  const reasons = new Map<ServiceId, string[]>();
  const asked = new Set<ServiceId>(); // named outright in "what would you like help with?"
  let urgent = false;

  for (const q of questions) {
    for (const id of answers[q.id]) {
      const option = q.options.find((o) => o.id === id);
      if (!option) continue;
      if (option.urgent) urgent = true;
      for (const [service, points] of Object.entries(option.points ?? {}) as [ServiceId, number][]) {
        score.set(service, (score.get(service) ?? 0) + points);
        if (q.id === 'need') asked.add(service);
        // "Which describes you best" is background, not a reason worth quoting back.
        if (q.id !== 'who') reasons.set(service, [...(reasons.get(service) ?? []), option.label]);
      }
    }
  }

  const top = Math.max(0, ...score.values());
  const ranked = services
    .map((s, order) => ({ id: s.id, order, points: score.get(s.id) ?? 0, asked: asked.has(s.id) }))
    .filter((s) => s.points >= DIRECT && s.points >= top / 2)
    // Strongest first. On a tie, what the visitor asked for comes before what the hints add up to.
    .sort((a, b) => b.points - a.points || Number(b.asked) - Number(a.asked) || a.order - b.order)
    .slice(0, MAX_SUGGESTED)
    .map((s) => ({ id: s.id, reasons: reasons.get(s.id) ?? [] }));

  return { services: ranked, urgent };
}

/** Rows for the summary of answers: on the page and in the email. */
export function summarise(answers: Answers, notAnswered: string): { id: QuestionId; label: string; value: string }[] {
  return questions.map((q) => ({
    id: q.id,
    label: q.short,
    value: labelsFor(answers, q).join('; ') || notAnswered,
  }));
}
