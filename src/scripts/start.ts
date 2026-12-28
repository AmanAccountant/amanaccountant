// The questionnaire, one question at a time: progress, back and next, a result drawn from the
// answers, and a running summary. Without this script the same form is one long page.
// Each step has its own address (#q1 to #q5, #result), so the browser's back button works.
import { questionnaire as copy, questions } from '../content/questionnaire';
import { readAnswers, answered, labelsFor, suggest, type Answers } from '../lib/questionnaire';
import { $, $$ } from './util';

export function initStart(root: HTMLElement) {
  const form = $<HTMLFormElement>('[data-start-form]', root);
  if (!form) return;

  const steps = questions.map((q) => $(`[data-step="${q.id}"]`, form)!);
  const result = $('[data-step="result"]', form)!;
  const send = $('[data-step="send"]', form)!;
  const progress = $('[data-progress]', form)!;
  const squares = $$('li', progress);
  const progressText = $('[data-progress-text]', progress)!;
  const aside = $('[data-answers]', root);
  const RESULT = questions.length;
  let at = -1;

  const answers = (): Answers => readAnswers((field) => new FormData(form).getAll(field).map(String));
  /** The first question with no answer. The visitor can go this far and no further. */
  const reach = (a = answers()) => {
    const i = questions.findIndex((q) => !answered(a, q));
    return i < 0 ? RESULT : i;
  };
  const hashFor = (i: number) => (i === RESULT ? '#result' : `#q${i + 1}`);
  const fromHash = () => {
    if (location.hash === '#result') return RESULT;
    const n = Number(/^#q(\d)$/.exec(location.hash)?.[1]);
    return n >= 1 && n <= questions.length ? n - 1 : 0;
  };

  function stepError(i: number, on: boolean) {
    const el = $('[data-step-error]', steps[i]!)!;
    el.textContent = on ? el.dataset.message! : '';
    el.hidden = !on;
  }

  function drawResult(a: Answers) {
    const { services, urgent } = suggest(a);
    const list = $('[data-result-list]', result)!;
    for (const li of $$('[data-result-service]', list)) li.hidden = true;
    // Strongest first.
    for (const s of services) {
      const li = $(`[data-result-service="${s.id}"]`, list)!;
      li.hidden = false;
      $('[data-result-why]', li)!.hidden = s.reasons.length === 0;
      $('[data-result-reasons]', li)!.textContent = s.reasons.join('; ');
      list.append(li);
    }
    const heading = $('[data-result-heading]', result)!;
    heading.textContent = services.length ? heading.dataset.some! : heading.dataset.none!;
    $('[data-result-none]', result)!.hidden = services.length > 0;
    list.hidden = services.length === 0;
    $('[data-result-urgent]', result)!.hidden = !urgent;
  }

  function drawAnswers(a: Answers) {
    if (!aside) return;
    let any = false;
    for (const q of questions) {
      const row = $(`[data-answer="${q.id}"]`, aside)!;
      const done = answered(a, q);
      row.hidden = !done;
      any ||= done;
      $('[data-answer-text]', row)!.textContent = labelsFor(a, q).join(', ');
    }
    $('[data-answers-empty]', aside)!.hidden = any;
  }

  function show(target: number, focus: boolean) {
    const a = answers();
    const i = Math.min(target, reach(a));
    const moved = i !== at;
    at = i;
    steps.forEach((el, k) => (el.hidden = k !== i));
    result.hidden = send.hidden = i !== RESULT;
    squares.forEach((el, k) => el.toggleAttribute('data-on', k <= i));
    progressText.textContent = i === RESULT ? '' : copy.progress(i + 1, questions.length);
    root.dataset.at = i === RESULT ? 'result' : questions[i]!.id;
    if (i === RESULT) drawResult(a);
    drawAnswers(a);
    // Keep the address in step, without adding to the history.
    if (location.hash !== hashFor(i)) history.replaceState(null, '', hashFor(i));
    if (!moved || !focus) return;
    const top = root.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || '0');
    if (scrollY > top) scrollTo({ top, behavior: 'instant' });
    $('h2', i === RESULT ? result : steps[i]!)?.focus({ preventScroll: true });
  }

  function go(i: number) {
    const target = Math.min(i, reach());
    if (target === at) return;
    // A new history entry, so Back returns to the question before.
    history.pushState(null, '', hashFor(target));
    root.dataset.moved = '';
    show(target, true);
  }

  function next() {
    if (at < 0 || at >= RESULT) return;
    if (!answered(answers(), questions[at]!)) {
      stepError(at, true);
      $<HTMLInputElement>('input', steps[at]!)?.focus();
      return;
    }
    go(at + 1);
  }

  form.addEventListener('click', (e) => {
    const target = e.target as Element;
    if (target.closest('[data-next]')) next();
    else if (target.closest('[data-back]')) go(at - 1);
  });
  aside?.addEventListener('click', (e) => {
    const change = (e.target as Element).closest<HTMLElement>('[data-change]');
    if (change) go(Number(change.dataset.change));
  });

  form.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const i = steps.findIndex((el) => el.contains(input));
    if (i < 0) return;
    // "I'm not sure yet" stands alone.
    if (input.type === 'checkbox' && input.checked)
      for (const other of $$<HTMLInputElement>('input', steps[i]!))
        if (other !== input && (input.hasAttribute('data-alone') || other.hasAttribute('data-alone'))) other.checked = false;
    stepError(i, false);
    drawAnswers(answers());
  });

  // Enter on an answer moves on. It never sends the form early.
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || at === RESULT || !(e.target instanceof HTMLInputElement)) return;
    e.preventDefault();
    next();
  });
  form.addEventListener(
    'submit',
    (e) => {
      if (at === RESULT) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      next();
    },
    true,
  );

  // The error summary belongs beside the fields it lists.
  const summary = $('[data-summary]', form);
  const firstField = $('.input', send);
  if (summary && firstField) send.insertBefore(summary, firstField);

  for (const nav of $$('[data-nav]', form)) nav.hidden = false;
  progress.hidden = false;
  if (aside) aside.hidden = false;
  root.dataset.stepped = '';

  addEventListener('popstate', () => {
    root.dataset.moved = '';
    show(fromHash(), true);
  });
  // Coming back to the page, the browser may have kept the answers.
  addEventListener('pageshow', (e) => e.persisted && show(fromHash(), false));
  // After a failed send without JavaScript the server shows the page again: go to the end.
  const cameBack = !summary?.hidden || !$('[data-fail]', form)?.hidden;
  show(cameBack ? RESULT : fromHash(), false);
}
