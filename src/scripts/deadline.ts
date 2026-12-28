// Corrects the deadline counter for the visitor's own date, in the Europe/London time zone.
import { deadlineFor, icsPath } from '../lib/deadline';
import { $, reducedMotion } from './util';

export function initDeadline() {
  const el = $('[data-deadline]');
  if (!el) return;
  const info = deadlineFor();
  const p = info.position;

  $('[data-days]', el)!.textContent = String(info.days);
  $('[data-days-label]', el)!.textContent = info.label;

  const bar = $('[data-yearbar]', el)!;
  bar.style.setProperty('--p', `${p}%`);
  bar.style.setProperty('--pn', String(Math.max(p, 1)));
  bar.style.setProperty('--due', `${info.duePosition}%`);
  bar.toggleAttribute('data-flip', p < 16);

  // Calendar files exist for the build year and the five after it.
  const link = $<HTMLAnchorElement>('[data-calendar]', el);
  if (link) {
    const built = Number(link.getAttribute('href')?.match(/(\d{4})\.ics$/)?.[1]);
    if (info.dueYear >= built && info.dueYear <= built + 5) link.href = icsPath(info.dueYear);
  }

  // The bar fills from 6 April to today, once, on first view.
  const fill = $('[data-fill]', el)!;
  if (reducedMotion() || bar.getBoundingClientRect().top < innerHeight) return;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry!.isIntersecting) return;
      io.disconnect();
      const settle = parseFloat(getComputedStyle(el).getPropertyValue('--settle')) || 720;
      fill.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
        duration: settle,
        easing: getComputedStyle(el).getPropertyValue('--ease-out') || 'ease-out',
      });
    },
    { threshold: 0.6 },
  );
  io.observe(bar);
}
