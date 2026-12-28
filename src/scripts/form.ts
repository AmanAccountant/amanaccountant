// Enquiry form in the browser: checks fields as the visitor leaves them, sends without a page
// load, and shows every state. The same schema runs again on the server.
import {
  readEnquiry,
  validateEnquiry,
  validateField,
  hasErrors,
  FIELD_ORDER,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryValues,
} from '../lib/enquiry-schema';
import { enquiry as copy, sentMessage } from '../content/enquiry';
import { $, reducedMotion } from './util';

const started = new WeakSet<HTMLFormElement>();

export function initForm(form: HTMLFormElement) {
  if (started.has(form)) return;
  started.add(form);

  const control = (field: EnquiryField) =>
    form.elements.namedItem(field) instanceof RadioNodeList
      ? $<HTMLInputElement>(`[name="${field}"]`, form)
      : (form.elements.namedItem(field) as HTMLInputElement | null);
  const errorEl = (field: EnquiryField) => $(`#f-${field}-error`, form);
  const values = (): EnquiryValues => readEnquiry(Object.fromEntries(new FormData(form)));
  // The questionnaire sends answers in place of a message.
  const opts = { optionalMessage: form.hasAttribute('data-optional-message') };
  const summary = $('[data-summary]', form)!;
  const summaryList = $('[data-summary-list]', form)!;
  const fail = $('[data-fail]', form)!;
  const button = $<HTMLButtonElement>('[data-send]', form)!;
  const label = $('[data-send-label]', form)!;
  const idleLabel = label.textContent ?? copy.send;
  const time = form.elements.namedItem('t') as HTMLInputElement;
  const phone = control('phone')!;

  // When the visitor first touched the form, for the server's time check.
  form.addEventListener('focusin', () => (time.value ||= String(Date.now())), { once: true });
  if (form.contains(document.activeElement)) time.value = String(Date.now());

  function showError(field: EnquiryField, message?: string) {
    const input = control(field);
    const el = errorEl(field);
    if (!input || !el) return;
    el.textContent = message ?? '';
    el.hidden = !message;
    message ? input.setAttribute('aria-invalid', 'true') : input.removeAttribute('aria-invalid');
  }

  function showAll(errors: EnquiryErrors) {
    for (const field of FIELD_ORDER) showError(field, errors[field]);
    const failing = FIELD_ORDER.filter((f) => errors[f]);
    summaryList.replaceChildren(
      ...failing.map((f) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${control(f)!.id}`;
        a.textContent = errors[f]!;
        a.addEventListener('click', (e) => {
          e.preventDefault();
          control(f)!.focus();
        });
        li.append(a);
        return li;
      }),
    );
    summary.hidden = failing.length === 0;
    if (failing.length) summary.focus();
  }

  // Check a field when the visitor leaves it. Never while they are still typing.
  form.addEventListener('focusout', (e) => {
    const field = (e.target as HTMLInputElement).name as EnquiryField;
    if (!FIELD_ORDER.includes(field) || field === 'reply') return;
    showError(field, validateField(field, values(), opts));
  });
  // Once an error is fixed, clear it straight away.
  form.addEventListener('input', (e) => {
    const field = (e.target as HTMLInputElement).name as EnquiryField;
    if (control(field)?.getAttribute('aria-invalid') && !validateField(field, values(), opts)) showError(field);
  });
  // Phone is needed only for a reply by phone.
  const syncReply = () => {
    const byPhone = values().reply === 'phone';
    phone.required = byPhone;
    if (phone.getAttribute('aria-invalid') || (byPhone && document.activeElement !== phone && phone.value))
      showError('phone', validateField('phone', values(), opts));
  };
  form.addEventListener('change', (e) => (e.target as HTMLInputElement).name === 'reply' && syncReply());
  syncReply();

  let busySince = 0;
  const TRAVEL = 720; // --settle

  function busy(on: boolean) {
    if (on) {
      busySince = performance.now();
      const block = parseFloat(getComputedStyle(button, '::before').width) || 0;
      // Hold the button's width, so the shorter "Sending" label doesn't shrink it under the block.
      button.style.setProperty('--w', `${button.offsetWidth}px`);
      button.style.setProperty('--block', `${block}px`);
      button.style.setProperty('--travel', `${button.clientWidth - block - 8}px`);
    }
    button.setAttribute('aria-busy', String(on));
    label.textContent = on ? copy.sending : idleLabel;
  }

  function sent(v: EnquiryValues) {
    // The block finishes crossing the button before it becomes a tick.
    const wait = reducedMotion() ? 0 : Math.max(0, TRAVEL - (performance.now() - busySince));
    setTimeout(() => {
      button.setAttribute('aria-busy', 'false');
      button.classList.add('is-sent');
      label.textContent = copy.sent;
    }, wait);
    // Hold the tick for a moment, then replace the form with the notice.
    setTimeout(
      () => {
        const notice = $('[data-sent]', form.parentElement!)!;
        $('[data-sent-text]', notice)!.textContent = sentMessage(v.name, v.reply);
        form.hidden = true;
        notice.hidden = false;
        notice.focus();
      },
      reducedMotion() ? 0 : wait + 700,
    );
  }

  function failed() {
    busy(false);
    fail.hidden = false;
    fail.focus();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.getAttribute('aria-busy') === 'true' || button.classList.contains('is-sent')) return;
    const v = values();
    const errors = validateEnquiry(v, opts);
    fail.hidden = true;
    showAll(errors);
    if (hasErrors(errors)) return;

    busy(true);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
      });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; errors?: EnquiryErrors } | null;
      if (res.ok && body?.ok) return sent(v);
      if (res.status === 422 && body?.errors) {
        busy(false);
        return showAll(body.errors);
      }
      failed();
    } catch {
      // Offline, or the request never arrived. Everything typed is kept.
      failed();
    }
  });
  // Marks the form as enhanced, for tests.
  form.dataset.ready = '';
}
