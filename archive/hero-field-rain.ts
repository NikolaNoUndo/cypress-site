// Archived: src/hero-field.ts when the pointer filled every gap near it at once (see
// archive/gen-hero-wire-cash-rain.mjs).
// The hero's field of cash answers the pointer (the drawing is scripts/gen-hero-wire.mjs). The stacks
// near it lift, the nearest the most, and settle back when it moves on. A gap near it on the left,
// where a stack is held back, gets its vermilion stack dropped in, which stays a while after the
// pointer has gone. Places are in the drawing's own units, read from data-at and data-gap.

/** How far from the pointer a stack still lifts, and how high the one right under it goes. */
const REACH = 170;
const LIFT = 10;
/** How near the pointer has to come to a gap to fill it, and how long the stack then stays (ms). */
const GAP_REACH = 110;
const STAY = 5000;

type Point = { x: number; y: number };

function place(element: SVGGElement, key: 'at' | 'gap'): Point {
  const [x = 0, y = 0] = (element.dataset[key] ?? '').split(' ').map(Number);
  return { x, y };
}

export function startHeroField(svg: SVGSVGElement | null): void {
  const hero = svg?.closest<HTMLElement>('.grid-hero');
  if (!svg || !hero) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const width = svg.viewBox.baseVal.width;
  const pieces = Array.from(svg.querySelectorAll<SVGGElement>('[data-at]'), (element) => ({
    element,
    ...place(element, 'at'),
    lift: 0,
  }));
  const gaps = Array.from(svg.querySelectorAll<SVGGElement>('[data-gap]'), (element) => ({
    element,
    ...place(element, 'gap'),
    timer: 0,
  }));

  let pointer: Point | null = null;
  let frame = 0;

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

  const recover = (at: Point) => {
    for (const gap of gaps) {
      if (Math.hypot(gap.x - at.x, gap.y - at.y) > GAP_REACH) continue;
      gap.element.classList.add('is-in');
      clearTimeout(gap.timer);
      gap.timer = window.setTimeout(() => gap.element.classList.remove('is-in'), STAY);
    }
  };

  const follow = (event: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    const scale = width / box.width;
    const at = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
    recover(at);
    if (calm) return;
    pointer = at;
    if (!frame) frame = requestAnimationFrame(step);
  };

  const release = () => {
    pointer = null;
    if (!calm && !frame) frame = requestAnimationFrame(step);
  };

  // Listening on the hero, not the drawing: the copy lies over part of it and would swallow the moves.
  hero.addEventListener('pointermove', follow, { passive: true });
  hero.addEventListener('pointerdown', follow, { passive: true });
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointercancel', release);
}
