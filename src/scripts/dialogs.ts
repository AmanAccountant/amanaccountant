// Service detail panel and service finder. Loaded when the services section is near.
import { ask, goToForm } from './ask';
import { $, $$, reducedMotion } from './util';

type Named = HTMLElement | SVGElement | null | undefined;
const name = (el: Named, value: string) => el?.style.setProperty('view-transition-name', value);
const canMorph = () => 'startViewTransition' in document && !reducedMotion();

const panel = $<HTMLDialogElement>('[data-service-panel]')!;
const finder = $<HTMLDialogElement>('[data-finder]')!;
let tile: HTMLElement | null = null;

const parts = (root: Element | null) => ({
  icon: root?.querySelector<SVGElement>('.icon'),
  title: root?.querySelector<HTMLElement>('h2, h3'),
});
const shown = () => $('[data-panel]:not([hidden])', panel);

function setNames(on: 'tile' | 'panel' | 'none') {
  const t = parts(tile);
  const p = parts(shown());
  name(tile, on === 'tile' ? 'service-panel' : 'none');
  name(t.icon, on === 'tile' ? 'service-icon' : 'none');
  name(t.title, on === 'tile' ? 'service-title' : 'none');
  name(panel, on === 'panel' ? 'service-panel' : 'none');
  name(p.icon, on === 'panel' ? 'service-icon' : 'none');
  name(p.title, on === 'panel' ? 'service-title' : 'none');
}

/** The tile grows into its panel. Its icon and title travel with it. */
export function openService(id: string, from: HTMLElement) {
  if (panel.open) return;
  tile = from;
  for (const article of $$('[data-panel]', panel)) article.hidden = article.dataset.panel !== id;
  panel.setAttribute('aria-labelledby', `panel-${id}-h`);
  if (!canMorph()) {
    panel.classList.remove('is-morph');
    panel.showModal();
    return;
  }
  panel.classList.add('is-morph');
  setNames('tile');
  const transition = document.startViewTransition(() => {
    panel.showModal();
    setNames('panel');
  });
  transition.finished.finally(() => setNames('none'));
}

function closeService(morph = true) {
  if (!panel.open) return;
  const back = tile;
  const done = () => back?.focus({ preventScroll: true });
  if (!morph || !canMorph()) {
    panel.close();
    done();
    return;
  }
  setNames('panel');
  const transition = document.startViewTransition(() => {
    panel.close();
    setNames('tile');
  });
  transition.finished.finally(() => {
    setNames('none');
    done();
  });
}

for (const dialog of [panel, finder]) {
  const close = () => (dialog === panel ? closeService() : dialog.close());
  // Escape
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  $('[data-close]', dialog)?.addEventListener('click', close);
  // A click on the dimmed page behind
  dialog.addEventListener('click', (e) => e.target === dialog && close());
}

// Ask about this: close, go to the form, select the service.
panel.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLElement>('[data-ask-service]');
  if (!link) return;
  e.preventDefault();
  closeService(false);
  ask({ service: link.dataset.askService });
  goToForm('service');
});

/* ---------- Finder: two questions, then a suggestion. It never gives advice. ---------- */
type Step = 'who' | 'need' | 'result';
const found: { who: string | null; service: string | null } = { who: null, service: null };
let opener: HTMLElement | null = null;

function show(step: Step, focus = true) {
  for (const section of $$('[data-finder-step]', finder)) {
    const isResult = section.dataset.finderStep === 'result';
    section.hidden = isResult ? step !== 'result' || section.dataset.finderResult !== found.service : section.dataset.finderStep !== step;
  }
  const squares = $$('[data-finder-progress] li', finder);
  squares[1]?.toggleAttribute('data-on', step !== 'who');
  const text = $('[data-finder-progress-text]', finder);
  if (text) text.textContent = step === 'who' ? 'Step 1 of 2' : step === 'need' ? 'Step 2 of 2' : 'Both steps done';
  if (focus) $<HTMLElement>('[data-finder-step]:not([hidden]) h3', finder)?.focus();
}

export function openFinder(from: HTMLElement) {
  if (finder.open) return;
  opener = from;
  found.who = found.service = null;
  show('who', false);
  finder.showModal();
}

finder.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLElement>('[data-finder-who], [data-finder-need], [data-finder-back], [data-finder-ask]');
  if (!el) return;
  if (el.dataset.finderWho) {
    found.who = el.dataset.finderWho;
    show('need');
  } else if (el.dataset.finderNeed) {
    found.service = el.dataset.finderNeed;
    show('result');
  } else if ('finderBack' in el.dataset) {
    show(el.closest('[data-finder-step]')?.getAttribute('data-finder-step') === 'result' ? 'need' : 'who');
  } else {
    e.preventDefault();
    finder.close();
    ask({ service: found.service, who: found.who });
    goToForm('service');
  }
});
finder.addEventListener('close', () => {
  if (location.hash !== '#enquiry' || document.activeElement === document.body) opener?.focus({ preventScroll: true });
});
