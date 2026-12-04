// The hero's field of cash answers the pointer (the drawing is scripts/gen-hero-wire.mjs); nothing in
// it moves until the pointer is there. The stacks near it lift, the nearest the most, and settle back
// when it moves on. And as it comes onto a place, some of the time money falls there: on a stack, a
// dashed mark shows where a vermilion bundle will land, the bundle drops onto it with a small bounce
// and the stack gives under it, and while the pointer stays more land on top, up to a few; on a gap
// on the left, where a stack is held back, the missing stack falls back in. What fell stays a few
// seconds, then lifts away and fades, the top bundle first.
// Places are in the drawing's own units, read from data-at (a stack's top) and data-gap (a gap's).

/** How far from the pointer a stack still lifts, and how high the one right under it goes. */
const REACH = 170;
const LIFT = 8;
/** The share of places the pointer comes onto that get money, and the least time between two falls (ms). */
const CHANCE = 0.5;
const PAUSE = 150;
/** How long after its chance a place waits before the pointer coming onto it again gets another (ms). */
const VISIT = 1500;
/** While the pointer stays on a stack, another bundle every AGAIN ms, up to PILE of them. */
const AGAIN = 650;
const PILE = 3;
/** A fall's length and the moment in it the bundle lands (the 0.8s and 64% of hero-drop in dark-grid.css). */
const DROP = 800;
const LAND = 512;
/** How long what fell stays once the last of it has landed, how long it takes to go, and the gap between bundles going (ms). */
const STAY = 3000;
const LEAVE = 450;
const STAGGER = 90;
/** How far a stack gives (px) when a bundle lands on it. */
const THUD = 2.2;
/** How far to either side of a gap's middle the pointer may be and still be on it. */
const GAP_HALF = 22;

const SVG = 'http://www.w3.org/2000/svg';

type Point = { x: number; y: number };
/** A place's top, and how far down the drawing its foot is: of two places, the lower foot is in front. */
type Spot = Point & { foot: number };
/** Something that lifts under the pointer and gives when money lands: shown is the offset last written. */
type Piece = Point & { element: SVGGElement; lift: number; kick: number; shown: number };
type Place = Spot & { elements: SVGGElement[]; busy: boolean };
/** The bundles that fell on one stack: holder sits on its top, piece lifts with it, one slot per bundle. */
type Pile = { holder: SVGGElement; piece: Piece; slots: SVGGElement[]; timer: number; leaving: boolean };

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

const group = () => document.createElementNS(SVG, 'g');

export function startHeroField(svg: SVGSVGElement | null): void {
  const hero = svg?.closest<HTMLElement>('.grid-hero');
  const loose = svg?.querySelector<SVGGElement>('#wh-bundle');
  const aim = svg?.querySelector<SVGPathElement>('#wh-aim');
  if (!svg || !hero || !loose || !aim) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const width = svg.viewBox.baseVal.width;
  const step = Number(loose.dataset.step) || 10;
  const stacks = places(svg, 'at');
  const gaps = [...places(svg, 'gap').values()];
  const pieces: Piece[] = [];
  const own = new Map<Place, Piece[]>();
  for (const stack of stacks.values()) {
    const mine = stack.elements.map((element) => ({ element, ...read(element, 'at'), lift: 0, kick: 0, shown: 0 }));
    own.set(stack, mine);
    pieces.push(...mine);
  }
  const piles = new Map<Place, Pile>();

  let pointer: Point | null = null;
  let frame = 0;
  let over: Place | null = null;
  let wait = 0;
  let last = 0;
  const tried = new Map<Place, number>();

  // Each frame every piece moves part of the way to where the pointer wants it, and a stack that took
  // a bundle springs back from giving under it; the loop stops once everything has arrived.
  const tick = () => {
    frame = 0;
    let moving = false;
    for (const piece of pieces) {
      const near = pointer ? Math.max(0, 1 - Math.hypot(piece.x - pointer.x, piece.y - pointer.y) / REACH) : 0;
      const target = LIFT * near * near;
      if (piece.lift !== target) {
        const next = piece.lift + (target - piece.lift) * 0.16;
        piece.lift = Math.abs(target - next) < 0.05 ? target : next;
        if (piece.lift !== target) moving = true;
      }
      if (piece.kick) {
        piece.kick = Math.abs(piece.kick) < 0.05 ? 0 : piece.kick * 0.78;
        if (piece.kick) moving = true;
      }
      const offset = Math.round((piece.kick - piece.lift) * 100) / 100;
      if (offset === piece.shown) continue;
      piece.shown = offset;
      piece.element.style.transform = offset ? `translateY(${offset}px)` : '';
    }
    if (moving) frame = requestAnimationFrame(tick);
  };
  const run = () => {
    if (!calm && !frame) frame = requestAnimationFrame(tick);
  };

  // What fell on a stack goes: the top bundle first, each lifting a little as it fades.
  const clear = (stack: Place) => {
    const pile = piles.get(stack);
    if (!pile) return;
    pile.leaving = true;
    const gap = calm ? 0 : STAGGER;
    [...pile.slots].reverse().forEach((slot, k) => window.setTimeout(() => slot.classList.add('is-leaving'), k * gap));
    window.setTimeout(() => {
      pile.holder.remove();
      const k = pieces.indexOf(pile.piece);
      if (k >= 0) pieces.splice(k, 1);
      piles.delete(stack);
    }, (pile.slots.length - 1) * gap + (calm ? 0 : LEAVE));
  };

  // A bundle onto a stack, or onto the bundles already there: a copy of the loose one, drawn right
  // after the stack so the stacks in front still cover it, with the dashed mark where it will land.
  const add = (stack: Place): boolean => {
    const top = stack.elements[stack.elements.length - 1];
    let pile = piles.get(stack);
    if (!top || pile?.leaving || (pile && pile.slots.length >= PILE)) return false;
    if (!pile) {
      const holder = group();
      holder.setAttribute('transform', `translate(${stack.x} ${stack.y})`);
      const lifted = group();
      holder.append(lifted);
      top.after(holder);
      const piece = { element: lifted, x: stack.x, y: stack.y, lift: own.get(stack)?.[0]?.lift ?? 0, kick: 0, shown: 0 };
      pieces.push(piece);
      pile = { holder, piece, slots: [], timer: 0, leaving: false };
      piles.set(stack, pile);
    }
    const slot = group();
    slot.setAttribute('transform', `translate(0 ${-pile.slots.length * step})`);
    const bundle = loose.cloneNode(true) as SVGGElement;
    bundle.removeAttribute('id');
    bundle.removeAttribute('data-step');
    bundle.classList.add('h-drop');
    bundle.style.setProperty('--fall', `${fall(stack) + pile.slots.length * step}px`);
    if (!calm) {
      const mark = aim.cloneNode(true) as SVGPathElement;
      mark.removeAttribute('id');
      slot.append(mark);
      window.setTimeout(() => mark.remove(), DROP);
    }
    slot.append(bundle);
    pile.piece.element.append(slot);
    pile.slots.push(slot);
    window.clearTimeout(pile.timer);
    pile.timer = window.setTimeout(() => clear(stack), DROP + STAY);
    if (!calm) {
      window.setTimeout(() => {
        for (const piece of [...(own.get(stack) ?? []), pile.piece]) piece.kick = THUD;
        run();
      }, LAND);
    }
    run();
    return true;
  };

  // The missing stack into a gap: it is already drawn there, out of sight, and CSS brings it down.
  const into = (gap: Place) => {
    if (gap.busy) return;
    gap.busy = true;
    for (const element of gap.elements) {
      element.style.setProperty('--fall', `${fall(gap)}px`);
      element.classList.add('is-in');
    }
    window.setTimeout(() => {
      for (const element of gap.elements) element.classList.add('is-leaving');
      window.setTimeout(() => {
        for (const element of gap.elements) element.classList.remove('is-in', 'is-leaving');
        gap.busy = false;
      }, calm ? 0 : LEAVE);
    }, DROP + STAY);
  };

  /**
   * The place the pointer is on. A gap is empty, so the pointer goes through it to the stack behind:
   * of the stack it touches and the gap it is within, the one in front is the one it is on.
   */
  const find = (event: PointerEvent, at: Point): Place | null => {
    const touched = event.target instanceof Element ? event.target.closest<SVGGElement>('[data-at]') : null;
    const stack = touched ? stacks.get(touched.dataset.at ?? '') ?? null : null;
    const gap = gaps
      .filter((g) => Math.abs(at.x - g.x) < GAP_HALF && at.y > g.y - 6 && at.y < g.foot + 6)
      .sort((a, b) => b.foot - a.foot)[0];
    return gap && (!stack || gap.foot > stack.foot) ? gap : stack;
  };

  // Money falls on the place the pointer is on; once it has started falling on a stack, more follows
  // while the pointer stays there.
  const rest = (place: Place) => {
    wait = 0;
    if (over !== place) return;
    last = performance.now();
    if (!own.has(place)) into(place);
    else if (add(place)) wait = window.setTimeout(() => rest(place), AGAIN);
  };

  const follow = (event: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    const scale = width / box.width;
    const at = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };

    const place = find(event, at);
    if (place !== over) {
      over = place;
      window.clearTimeout(wait);
      // As the pointer comes onto it, some of the time, and never two falls close together. Going off
      // a place and back onto it soon after (the stacks overlap, so the pointer flickers between a
      // stack and the one behind it) is still the same visit: one chance.
      const now = performance.now();
      if (place && now - (tried.get(place) ?? -Infinity) > VISIT) {
        tried.set(place, now);
        if (now - last > PAUSE && Math.random() < CHANCE) rest(place);
      }
    }

    if (calm) return;
    pointer = at;
    run();
  };

  const release = () => {
    pointer = null;
    over = null;
    window.clearTimeout(wait);
    run();
  };

  // Listening on the hero, not the drawing: the copy lies over part of it and would swallow the moves.
  hero.addEventListener('pointermove', follow, { passive: true });
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointercancel', release);
}
