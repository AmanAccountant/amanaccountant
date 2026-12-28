// Entry point. Light behaviours start here. The scene, the dialogs and the form's
// script load only when they are near or needed.
import { initHeader } from './header';
import { initHero } from './hero';
import { initDeadline } from './deadline';
import { initMenu } from './menu';
import { initActionBar } from './actionbar';
import { initPicker, initCopy, initQuotes } from './small';
import { ask, goToForm, watchChosen } from './ask';
import { $, $$, whenNear } from './util';

initHeader();
initHero();
initDeadline();
initMenu();
initActionBar();
initPicker();
initCopy();
initQuotes();
watchChosen();

// Year at work
const scene = $('[data-scene]');
whenNear(scene, () => import('./scene').then((m) => m.initScene(scene!)), '100%');

// Enquiry form. Until this loads, the form posts in the ordinary way.
const form = $<HTMLFormElement>('[data-enquiry]');
const loadForm = () => import('./form').then((m) => m.initForm(form!));
if (form) {
  whenNear(form, loadForm, '100%');
  form.addEventListener('focusin', loadForm, { once: true });
}

// The questionnaire page. Without this it is one long form.
const start = $('[data-start]');
if (start) import('./start').then((m) => m.initStart(start)).catch(() => start.setAttribute('data-plain', ''));

// Service tiles and the finder open dialogs. Without them, the links go to the form.
const services = $('[data-services]');
const dialogs = () => import('./dialogs');
if (services && typeof HTMLDialogElement === 'function') {
  whenNear(services, dialogs, '50%');
  for (const el of $$('[data-service], [data-finder-open]', services)) {
    el.setAttribute('role', 'button');
    el.setAttribute('aria-haspopup', 'dialog');
    el.addEventListener('keydown', (e) => {
      if (e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    });
  }
  services.addEventListener('click', (e) => {
    const target = (e.target as Element).closest<HTMLElement>('[data-service], [data-finder-open]');
    if (!target || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    dialogs()
      .then((m) => (target.dataset.service ? m.openService(target.dataset.service, target) : m.openFinder(target)))
      .catch(() => {
        ask({ service: target.dataset.service });
        goToForm(target.dataset.service ? 'service' : null);
      });
  });
}

// Links that lead to the form with something already chosen.
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLElement>('[data-ask-service], [data-ask-who]');
  if (!link || link.closest('dialog')) return;
  e.preventDefault();
  ask({ service: link.dataset.askService, who: link.dataset.askWho });
  goToForm(link.dataset.askService ? 'service' : 'who');
});
