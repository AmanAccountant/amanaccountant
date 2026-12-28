// Mobile menu. A native dialog traps focus, closes on Escape and makes the page behind inert.
import { $, $$ } from './util';

export function initMenu() {
  const menu = $<HTMLDialogElement>('[data-menu]');
  const opener = $('[data-menu-open]');
  if (!menu || !opener || typeof menu.showModal !== 'function') return;

  opener.setAttribute('role', 'button');
  opener.addEventListener('click', (e) => {
    e.preventDefault();
    menu.showModal();
  });
  opener.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
      e.preventDefault();
      menu.showModal();
    }
  });
  $('[data-menu-close]', menu)?.addEventListener('click', () => menu.close());
  $$('[data-menu-link]', menu).forEach((a) => a.addEventListener('click', () => menu.close()));
  menu.addEventListener('close', () => opener.focus({ preventScroll: true }));
  matchMedia('(width >= 860px)').addEventListener('change', (e) => e.matches && menu.open && menu.close());
}
