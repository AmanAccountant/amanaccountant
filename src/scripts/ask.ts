// Pre-selects fields in the enquiry form, and says so quietly beside the field.
import { $ } from './util';

export function ask(choice: { service?: string | null; who?: string | null }) {
  const set = (name: 'service' | 'who', value?: string | null) => {
    const field = $<HTMLSelectElement>(`#f-${name}`);
    if (!field || !value || ![...field.options].some((o) => o.value === value)) return;
    field.value = value;
    field.dispatchEvent(new Event('change', { bubbles: true }));
    const note = $(`[data-chosen="${name}"]`);
    if (note) note.hidden = false;
  };
  set('service', choice.service);
  set('who', choice.who);
}

/** Moves to the form. Focus lands on the field that was filled in. */
export function goToForm(focus: 'service' | 'who' | null = null) {
  const section = $('#enquiry');
  if (!section) return;
  section.scrollIntoView();
  history.replaceState(null, '', '#enquiry');
  // With the form switched off, the phone number takes the focus.
  const field = (focus ? $(`#f-${focus}`) : $('#f-name')) ?? $('.phone', section);
  field?.focus({ preventScroll: true });
}

// A changed field is no longer "chosen for you".
export function watchChosen() {
  for (const name of ['service', 'who'] as const) {
    const field = $(`#f-${name}`);
    field?.addEventListener('input', () => {
      const note = $(`[data-chosen="${name}"]`);
      if (note) note.hidden = true;
    });
  }
}
