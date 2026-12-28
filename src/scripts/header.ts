// The header gains its line once the page scrolls, and marks the section in view.
import { $, $$ } from './util';

export function initHeader() {
  const head = $('[data-head]');
  const top = $('[data-top]');
  if (!head || !top) return;

  new IntersectionObserver(([entry]) => head.classList.toggle('is-scrolled', !entry!.isIntersecting)).observe(top);

  const links = new Map($$<HTMLAnchorElement>('[data-nav]', head).map((a) => [a.dataset.nav!, a]));
  const sections = [...links.keys()].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
  if (!sections.length) return;
  const visible = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id);
      // The first section in page order that crosses the middle band wins.
      const current = sections.find((s) => visible.has(s.id))?.id;
      for (const [id, a] of links) id === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    },
    { rootMargin: '-35% 0px -55% 0px' },
  );
  sections.forEach((s) => io.observe(s));
}
