// Year at work. The same 24 pieces are rearranged at each step; they are never swapped.
//  - 900px and wider: the picture is pinned and scroll position drives the pieces, both ways.
//  - Narrower: each step's still picture settles into place once, as it enters the screen.
//  - Reduced motion or no script: four still pictures. This file then does nothing.
// Only transform and opacity are animated.
import { pieces, transformOf, windowFor, LAYERS } from '../lib/scene-layout';
import { $, $$, reducedMotion, onMotionChange } from './util';

const EASE = 'cubic-bezier(.65, 0, .2, 1)'; // --ease-both
const SETTLE = 720; // --settle
const wide = matchMedia('(width >= 900px)');

type Layer = keyof typeof LAYERS;
const layerSelector: Record<Layer, string> = {
  colour: '.pc-c',
  edge: '.pc-e',
  months: '.scene-months',
  total: '.scene-total',
  sheet: '.scene-sheet',
};
const layerFrame = (layer: Layer, state: number): Keyframe =>
  layer === 'total' ? { transform: `scaleX(${LAYERS.total[state]})` } : { opacity: LAYERS[layer][state]! };

/** Keyframes that hold each state, then change between two points on the 0 to 1 timeline. */
function track(frames: Keyframe[], windows: [number, number][]): Keyframe[] {
  const out: Keyframe[] = [{ ...frames[0], offset: 0 }];
  windows.forEach(([start, end], n) => {
    out.push({ ...frames[n], offset: start, easing: EASE }, { ...frames[n + 1], offset: end });
  });
  out.push({ ...frames[frames.length - 1], offset: 1 });
  return out;
}

export function initScene(root: HTMLElement) {
  const stage = $('[data-scene-stage]', root)!;
  const steps = $('[data-scene-steps]', root)!;
  const stagePic = $('[data-scene-pic]', stage)!;
  const stateLabels = $$('.scene-states li', stage);
  let stop: (() => void) | null = null;

  /* ---------- Pinned: scroll drives the pieces ---------- */
  function pinned(): () => void {
    const animations: Animation[] = [];
    const els = $$('.pc', stagePic);
    const add = (el: Element | null, keyframes: Keyframe[]) => el && animations.push(el.animate(keyframes, options));

    // Progress runs from 0 to 1 as the middle of the screen passes down the list of steps.
    const hasViewTimeline = 'ViewTimeline' in window;
    const timeline = hasViewTimeline
      ? new (window as any).ViewTimeline({ subject: steps, axis: 'block', inset: [CSS.percent(50), CSS.percent(50)] })
      : null;
    const options: KeyframeAnimationOptions = timeline
      ? ({ timeline, rangeStart: 'cover 0%', rangeEnd: 'cover 100%', fill: 'both' } as KeyframeAnimationOptions)
      : { duration: 1000, fill: 'both' };

    pieces.forEach((piece, i) => {
      const el = els[i]!;
      const windows = [0, 1, 2].map((n) => windowFor(piece, n));
      add(el, track(piece.poses.map((pose) => ({ transform: transformOf(pose) })), windows));
      add($('.pc-c', el), track([0, 1, 2, 3].map((s) => layerFrame('colour', s)), windows));
      add($('.pc-e', el), track([0, 1, 2, 3].map((s) => layerFrame('edge', s)), windows));
    });
    // The parts that are not pieces arrive after the last piece of a change, and leave before the first.
    const late = (n: number): [number, number] => {
      const [, end] = windowFor(pieces[pieces.length - 1]!, n);
      return [end - 0.05, end];
    };
    const early = (n: number): [number, number] => {
      const [start] = windowFor(pieces[0]!, n);
      return [start, start + 0.04];
    };
    const layerWindows: Record<'months' | 'total' | 'sheet', [number, number][]> = {
      months: [late(0), late(1), early(2)],
      total: [late(0), late(1), early(2)],
      sheet: [late(0), late(1), late(2)],
    };
    for (const layer of ['months', 'total', 'sheet'] as const)
      add($(layerSelector[layer], stagePic), track([0, 1, 2, 3].map((s) => layerFrame(layer, s)), layerWindows[layer]));

    // Where scroll timelines are missing, set the same animations' time from the scroll position.
    let frame = 0;
    const seek = () => {
      frame = 0;
      const box = steps.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight / 2 - box.top) / box.height));
      for (const a of animations) a.currentTime = progress * 1000;
    };
    const onScroll = () => (frame ||= requestAnimationFrame(seek));
    if (!timeline) {
      animations.forEach((a) => a.pause());
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      seek();
    }

    // The label under the picture follows the step nearest the middle of the screen.
    const stepEls = $$('[data-scene-step]', steps);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const at = stepEls.indexOf(e.target as HTMLElement);
          stateLabels.forEach((li, k) => li.toggleAttribute('data-on', k === at));
          stateLabels[0]?.parentElement?.style.setProperty('--at', String(at));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    stepEls.forEach((el) => io.observe(el));

    return () => {
      animations.forEach((a) => a.cancel());
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }

  /* ---------- Stills: each picture settles once, as it enters the screen ---------- */
  function stills(): () => void {
    const pics = $$('[data-scene-step] [data-scene-pic]', steps);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          const state = Number((e.target as HTMLElement).dataset.state) - 1;
          if (state < 1) continue; // the first picture is the pile itself
          const timing = (delay: number): KeyframeAnimationOptions => ({ duration: SETTLE, delay, easing: EASE, fill: 'backwards' });
          $$('.pc', e.target).forEach((el, i) => {
            const piece = pieces[i]!;
            const delay = piece.stagger * 280;
            el.animate([{ transform: transformOf(piece.poses[state - 1]!) }, { transform: transformOf(piece.poses[state]!) }], timing(delay));
            $('.pc-c', el)?.animate([layerFrame('colour', state - 1), layerFrame('colour', state)], timing(delay));
            $('.pc-e', el)?.animate([layerFrame('edge', state - 1), layerFrame('edge', state)], timing(delay));
          });
          // Parts that arrive wait for the pieces. Parts that leave go first.
          for (const layer of ['months', 'total', 'sheet'] as const)
            $(layerSelector[layer], e.target)?.animate(
              [layerFrame(layer, state - 1), layerFrame(layer, state)],
              timing(LAYERS[layer][state]! >= LAYERS[layer][state - 1]! ? 520 : 0),
            );
        }
      },
      { threshold: 0.6 },
    );
    pics.forEach((pic) => io.observe(pic));
    return () => io.disconnect();
  }

  function start() {
    stop?.();
    stop = reducedMotion() ? null : wide.matches ? pinned() : stills();
  }
  wide.addEventListener('change', start);
  onMotionChange(start);
  start();
}
