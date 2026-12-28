// Small behaviours that do not need a file each.
import { $, $$ } from './util';

/** Client selector: after the first change, the card's lines swap one after another. */
export function initPicker() {
  const picker = $('[data-picker]');
  picker?.addEventListener('change', () => picker.classList.add('has-changed'));
}

/** Copy number, offered beside the phone number on desktop. */
export function initCopy() {
  if (!navigator.clipboard) return;
  for (const btn of $$<HTMLButtonElement>('[data-copy]')) {
    const label = btn.textContent ?? '';
    const status = $('[data-copy-status]', btn.parentElement!);
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy!);
        btn.textContent = btn.dataset.copied!;
        if (status) status.textContent = btn.dataset.copied!;
        setTimeout(() => {
          btn.textContent = label;
          if (status) status.textContent = '';
        }, 2400);
      } catch {
        /* the number is still on the page to copy by hand */
      }
    });
  }
}

/** Testimonials: Previous and Next for the sideways scroller. */
export function initQuotes() {
  const root = $('[data-quotes]');
  const list = root && $('[data-quotes-list]', root);
  const nav = root && $('[data-quotes-nav]', root);
  if (!root || !list || !nav) return;
  const prev = $<HTMLButtonElement>('[data-prev]', nav)!;
  const next = $<HTMLButtonElement>('[data-next]', nav)!;
  const step = () => (list.firstElementChild as HTMLElement).getBoundingClientRect().width;
  const sync = () => {
    const scrolls = list.scrollWidth > list.clientWidth + 1;
    nav.hidden = !scrolls;
    // A scrolling region must be reachable by keyboard.
    scrolls ? list.setAttribute('tabindex', '0') : list.removeAttribute('tabindex');
    prev.setAttribute('aria-disabled', String(list.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(list.scrollLeft >= list.scrollWidth - list.clientWidth - 1));
  };
  prev.addEventListener('click', () => list.scrollBy({ left: -step() }));
  next.addEventListener('click', () => list.scrollBy({ left: step() }));
  list.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(list);
  sync();
}
