// Mobile action bar: shown once the hero has left the screen, hidden while the enquiry
// form or footer is in view, and while the keyboard is open.
import { $ } from './util';

export function initActionBar() {
  const bar = $('[data-action-bar]');
  const hero = $('[data-hero]');
  if (!bar || !hero) return;

  const state = { pastHero: false, formOrFoot: new Set<Element>(), typing: false, keyboard: false };
  const update = () =>
    bar.classList.toggle('is-on', state.pastHero && state.formOrFoot.size === 0 && !state.typing && !state.keyboard);

  new IntersectionObserver(([entry]) => {
    state.pastHero = !entry!.isIntersecting && entry!.boundingClientRect.bottom <= 0;
    update();
  }).observe(hero);

  const hide = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? state.formOrFoot.add(e.target) : state.formOrFoot.delete(e.target);
    update();
  });
  for (const el of [$('[data-enquiry-section]'), $('.site-foot')]) if (el) hide.observe(el);

  const typingIn = (el: EventTarget | null) => el instanceof HTMLElement && el.matches('input, textarea, select');
  document.addEventListener('focusin', (e) => {
    state.typing = typingIn(e.target);
    update();
  });
  document.addEventListener('focusout', () => {
    state.typing = false;
    update();
  });
  visualViewport?.addEventListener('resize', () => {
    state.keyboard = visualViewport!.height < innerHeight * 0.75;
    update();
  });
}
