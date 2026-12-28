export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => reduced.matches;
export const onMotionChange = (fn: () => void) => reduced.addEventListener('change', fn);

/** Runs fn once, when el is within `margin` of the screen. */
export function whenNear(el: Element | null, fn: () => void, margin = '600px') {
  if (!el) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { rootMargin: margin },
  );
  io.observe(el);
}
