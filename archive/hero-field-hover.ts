// Archived: src/hero-field.ts when the pointer dropped one bundle at a time by chance, over a field
// whose money also fell and disappeared by itself (see archive/gen-hero-wire-cash-hover.mjs).
// The hero's field of cash answers the pointer (the drawing is scripts/gen-hero-wire.mjs). The stacks
// near it lift, the nearest the most, and settle back when it moves on. And money falls on the place
// it is over: a vermilion bundle onto that stack, or, on a gap on the left where a stack is held
// back, the missing stack into it. Not on every place it crosses: each newly entered place gets a
// chance, and never two falls close together. What fell stays a few seconds, then fades.
// Places are in the drawing's own units, read from data-at (a stack's top) and data-gap (a gap's).

/** How far from the pointer a stack still lifts, and how high the one right under it goes. */
const REACH = 170;
const LIFT = 10;
/** The share of newly entered places that get money, and the least time between two falls (ms). */
const CHANCE = 0.45;
const PAUSE = 220;
/** How long what fell stays (ms), and how long its fade takes (the 0.4s in dark-grid.css). */
const STAY = 3600;
const FADE = 400;
/** How far to either side of a gap's middle the pointer may be and still be on it. */
const GAP_HALF = 22;

const SVG = 'http://www.w3.org/2000/svg';

type Point = { x: number; y: number };
/** A place's top, and how far down the drawing its foot is: of two places, the lower foot is in front. */
type Spot = Point & { foot: number };
type Piece = Point & { element: SVGGElement; lift: number };
type Place = Spot & { elements: SVGGElement[]; busy: boolean };

function read(element: SVGGElement, key: 'at' | 'gap'): Spot {
  const [x = 0, y = 0, foot = y] = (element.dataset[key] ?? '').split(' ').map(Number);
  return { x, y, foot };
}

/** The pieces that share a place, as one. */
function places(svg: SVGSVGElement, key: 'at' | 'gap'): Map<string, Place> {
  const found = new Map<string, Place>();
  for (const element of svg.querySelectorAll<SVGGElement>(`[data-${key}]`)) {
    const name = element.dataset[key] ?? '';
    const place = found.get(name) ?? { ...read(element, key), elements: [], busy: false };
    place.elements.push(element);
    found.set(name, place);
  }
  return found;
}

/** How far a bundle falls onto a place: from below the stats where the copy lies over the field. */
function fall(at: Point): number {
  return at.x > 300 && at.x < 1000 ? Math.max(30, Math.min(150, at.y - 80)) : 150;
}

export function startHeroField(svg: SVGSVGElement | null): void {
  const hero = svg?.closest<HTMLElement>('.grid-hero');
  const loose = svg?.querySelector<SVGGElement>('#wh-bundle');
  if (!svg || !hero) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const width = svg.viewBox.baseVal.width;
  const stacks = places(svg, 'at');
  const gaps = [...places(svg, 'gap').values()];
  const pieces: Piece[] = Array.from(svg.querySelectorAll<SVGGElement>('[data-at]'), (element) => ({
    element,
    ...read(element, 'at'),
    lift: 0,
  }));

  let pointer: Point | null = null;
  let frame = 0;
  let over: Place | null = null;
  let last = 0;

  // Each frame every stack moves part of the way to where the pointer wants it, so the field follows
  // softly; the loop stops once they have all arrived.
  const step = () => {
    frame = 0;
    let moving = false;
    for (const piece of pieces) {
      const near = pointer ? Math.max(0, 1 - Math.hypot(piece.x - pointer.x, piece.y - pointer.y) / REACH) : 0;
      const target = LIFT * near * near;
      if (piece.lift === target) continue;
      const next = piece.lift + (target - piece.lift) * 0.16;
      piece.lift = Math.abs(target - next) < 0.05 ? target : next;
      piece.element.style.transform = piece.lift ? `translateY(${(-piece.lift).toFixed(2)}px)` : '';
      if (piece.lift !== target) moving = true;
    }
    if (moving) frame = requestAnimationFrame(step);
  };

  // A bundle onto a stack: a copy of the loose one, set on the stack's top and drawn right after the
  // stack, so the stacks in front still cover it. It lifts with its stack while it is there.
  const onto = (stack: Place) => {
    const top = stack.elements[stack.elements.length - 1];
    if (!loose || !top) return;
    const holder = document.createElementNS(SVG, 'g');
    holder.setAttribute('transform', `translate(${stack.x} ${stack.y})`);
    const bundle = loose.cloneNode(true) as SVGGElement;
    bundle.removeAttribute('id');
    bundle.classList.add('h-drop');
    bundle.style.setProperty('--fall', `${fall(stack)}px`);
    holder.append(bundle);
    top.after(holder);
    const piece: Piece = { element: bundle, x: stack.x, y: stack.y, lift: 0 };
    pieces.push(piece);
    if (!calm && !frame) frame = requestAnimationFrame(step);
    window.setTimeout(() => bundle.classList.add('is-leaving'), STAY);
    window.setTimeout(() => {
      holder.remove();
      pieces.splice(pieces.indexOf(piece), 1);
      stack.busy = false;
    }, STAY + FADE);
  };

  // The missing stack into a gap: it is already drawn there, out of sight, and CSS brings it down.
  const into = (gap: Place) => {
    for (const element of gap.elements) element.classList.add('is-in');
    window.setTimeout(() => {
      for (const element of gap.elements) element.classList.remove('is-in');
      window.setTimeout(() => (gap.busy = false), FADE);
    }, STAY);
  };

  /**
   * The place the pointer is on. A gap is empty, so the pointer goes through it to the stack behind:
   * of the stack it touches and the gap it is within, the one in front is the one it is on.
   */
  const find = (event: PointerEvent, at: Point): Place | null => {
    const touched = event.target instanceof Element ? event.target.closest<SVGGElement>('[data-at]') : null;
    const stack = touched ? stacks.get(touched.dataset.at ?? '') : undefined;
    const gap = gaps
      .filter((g) => Math.abs(at.x - g.x) < GAP_HALF && at.y > g.y - 6 && at.y < g.foot + 6)
      .sort((a, b) => b.foot - a.foot)[0];
    if (gap && (!stack || gap.foot > stack.foot)) return gap;
    // Only stacks that stand still take a bundle: not ones whose top is falling or fading by itself.
    const still = stack?.elements.every((e) => !e.classList.contains('h-fall') && !e.classList.contains('h-gone'));
    return stack && still ? stack : null;
  };

  const follow = (event: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    const scale = width / box.width;
    const at = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };

    // A place gets its chance once, as the pointer comes onto it.
    const place = find(event, at);
    if (place !== over) {
      over = place;
      if (place && !place.busy && event.timeStamp - last > PAUSE && Math.random() < CHANCE) {
        place.busy = true;
        last = event.timeStamp;
        if (stacks.has(place.elements[0]?.dataset.at ?? '')) onto(place);
        else into(place);
      }
    }

    if (calm) return;
    pointer = at;
    if (!frame) frame = requestAnimationFrame(step);
  };

  const release = () => {
    pointer = null;
    over = null;
    if (!calm && !frame) frame = requestAnimationFrame(step);
  };

  // Listening on the hero, not the drawing: the copy lies over part of it and would swallow the moves.
  hero.addEventListener('pointermove', follow, { passive: true });
  hero.addEventListener('pointerdown', follow, { passive: true });
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointercancel', release);
}
