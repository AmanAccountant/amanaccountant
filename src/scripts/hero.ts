// Hero: pause button, rest when off screen or the tab is hidden, and a swell that follows the pointer.
import { $, $$, reducedMotion } from './util';

export function initHero() {
  const hero = $('[data-hero]');
  const year = $('[data-year]');
  if (!hero || !year) return;

  const pause = $<HTMLButtonElement>('[data-pause]', hero);
  pause?.addEventListener('click', () => {
    const off = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', String(off));
    pause.setAttribute('aria-label', off ? 'Play background motion' : 'Pause background motion');
    year.classList.toggle('is-paused', off);
  });

  let onScreen = true;
  const rest = () => year.classList.toggle('is-away', !onScreen || document.hidden);
  new IntersectionObserver(([entry]) => {
    onScreen = entry!.isIntersecting;
    rest();
  }).observe(hero);
  document.addEventListener('visibilitychange', rest);

  // Pointer: a soft swell of colour follows it across the months.
  // Each band is a small spring. Bands further from the pointer answer more slowly,
  // so the swell trails behind like a wake, then settles.
  if (!matchMedia('(hover: hover)').matches || reducedMotion()) return;
  const bands = $$('i', year);
  const n = bands.length;
  const level = new Float32Array(n); // how far each band has risen, 0 to 1
  const speed = new Float32Array(n);
  const goal = new Float32Array(n);
  let pointer: { x: number; y: number } | null = null;
  let centre = 0; // the pointer's place along the year, in bands. Kept after it leaves
  let frame = 0;
  let last = 0;

  const aim = () => {
    if (!pointer || pause?.getAttribute('aria-pressed') === 'true') return goal.fill(0);
    const box = year.getBoundingClientRect();
    centre = ((pointer.x - box.left) / box.width) * n - 0.5;
    // Higher on the screen, the colour reaches further up to meet the pointer.
    const reach = 0.6 + 0.4 * (1 - Math.max(0, Math.min(1, (pointer.y - box.top) / box.height)));
    for (let k = 0; k < n; k++) {
      const d = k - centre;
      // A rounded hill under the pointer, with a slight dip either side of it.
      goal[k] = reach * (Math.exp(-(d * d) / 3.4) - 0.14 * Math.exp(-((Math.abs(d) - 3.4) ** 2) / 2.4));
    }
  };

  const step = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    aim();
    let moving = false;
    for (let k = 0; k < n; k++) {
      // Stiff near the pointer, looser further away. Slightly under-damped, so each band bobs once.
      const pull = 150 - 90 * Math.min(1, Math.abs(k - centre) / 6);
      const drag = 1.24 * Math.sqrt(pull);
      const gap = goal[k]! - level[k]!;
      speed[k] = speed[k]! + (pull * gap - drag * speed[k]!) * dt;
      level[k] = level[k]! + speed[k]! * dt;
      if (Math.abs(speed[k]!) > 0.002 || Math.abs(gap) > 0.002) moving = true;
      else level[k] = goal[k]!;
      bands[k]!.style.setProperty('--w', level[k]!.toFixed(3));
    }
    frame = moving ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = performance.now() - 16;
    frame = requestAnimationFrame(step);
  };

  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer = { x: e.clientX, y: e.clientY };
    wake();
  });
  hero.addEventListener('pointerleave', () => {
    pointer = null;
    wake();
  });
  pause?.addEventListener('click', wake);
}
