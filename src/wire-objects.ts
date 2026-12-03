// The objects in the Solutions panels (scripts/gen-solutions-wire.mjs) play their part when the pointer
// is on them, and set off the next one down the line:
//   Recover: the crate lid lifts > a dot carries the shortage to the printer > it prints the dispute >
//            a vermilion dot carries the cash to the coins > a coin drops onto the stack.
//   Match:   grab the agreement and drag it down onto the deduction; it follows the pointer along
//            its one path, and on letting go settles on whichever end is nearer (or the way it was
//            flicked). On the deduction the ties fade and the stamp comes down (startDocDrag).
//   Cash:    the safe sends a vermilion dot out to the treasury stack > a coin drops onto it.
// Travelers are SMIL animateMotion on each arc (data-from, data-to, data-delay); moves that hold while
// the pointer stays are CSS rules on the svg's data-hover.

export function startWireObjects(arts: NodeListOf<HTMLElement>) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  arts.forEach((art) => {
    const svg = art.querySelector<SVGSVGElement>('svg.wire');
    if (!svg) return;
    const busy = new Set<string>();
    let on = '';

    /** Restart a part's animation from the top: the receipt printing, or the coin dropping. */
    const replay = (part: SVGElement) => {
      if (part.classList.contains('w-drop')) {
        part.style.animation = 'none';
        void part.getBoundingClientRect();
        part.style.animation = '';
        return;
      }
      part.classList.remove('is-play');
      void part.getBoundingClientRect();
      part.classList.add('is-play');
    };

    /** An object plays its part, then sends a traveler down each arc that starts at it. */
    const run = (obj: string) => {
      if (still.matches || busy.has(obj)) return;
      busy.add(obj);
      window.setTimeout(() => busy.delete(obj), 1800);
      svg.querySelectorAll<SVGElement>(`[data-obj="${obj}"] :is(.w-receipt, .w-drop)`).forEach(replay);
      svg.querySelectorAll<SVGAnimationElement>(`animateMotion[data-from="${obj}"]`).forEach((motion) => {
        const delay = Number(motion.dataset.delay ?? 0);
        const dur = Number(motion.dataset.dur ?? 1);
        const dot = motion.parentElement;
        motion.beginElementAt(delay);
        // The dot shows only while it travels; it waits, hidden, at the end of the arc.
        window.setTimeout(() => dot?.classList.add('is-going'), delay * 1000);
        window.setTimeout(() => {
          dot?.classList.remove('is-going');
          const to = motion.dataset.to;
          if (to) run(to);
        }, (delay + dur) * 1000);
      });
    };

    const leave = () => {
      if (!on) return;
      svg.querySelectorAll(`[data-obj="${on}"]`).forEach((piece) => piece.classList.remove('is-hover'));
      delete svg.dataset.hover;
      on = '';
    };

    svg.addEventListener('pointerover', (event) => {
      const piece = (event.target as Element).closest<SVGElement>('[data-act]');
      const obj = piece?.dataset.obj ?? '';
      if (obj === on) return;
      leave();
      if (!obj) return;
      on = obj;
      svg.dataset.hover = obj;
      svg.querySelectorAll(`[data-obj="${obj}"]`).forEach((part) => part.classList.add('is-hover'));
      run(obj);
    });
    svg.addEventListener('pointerleave', leave);

    const agreement = svg.querySelector<SVGGElement>('.w-agreement');
    if (agreement) startDocDrag(svg, agreement, replay);
  });
}

/** The agreement in Match: dragged along the line from where it floats to where it lies on the deduction. */
function startDocDrag(svg: SVGSVGElement, doc: SVGGElement, replay: (part: SVGElement) => void) {
  const dx = parseFloat(doc.style.getPropertyValue('--dx')) || 0;
  const dy = parseFloat(doc.style.getPropertyValue('--dy')) || 0;
  const len2 = dx * dx + dy * dy;
  if (!len2) return;
  const ties = svg.querySelectorAll<SVGElement>('.w-guide.is-flow');
  const stamp = svg.querySelector<SVGElement>('.w-stamp');

  let t = 0; // 0 floating, 1 on the deduction
  let from = { x: 0, y: 0, t: 0 };
  let last = { t: 0, at: 0, v: 0 };

  const set = (next: number) => {
    t = next;
    doc.style.transform = `translate(${(dx * t).toFixed(2)}px, ${(dy * t).toFixed(2)}px)`;
    ties.forEach((tie) => (tie.style.opacity = String(Math.max(0, 1 - t * 1.6))));
  };

  /** The pointer in the drawing's own units. */
  const local = (event: PointerEvent) => {
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  doc.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    try {
      doc.setPointerCapture(event.pointerId);
    } catch {
      // Not a live pointer; the drag still follows its moves over the document.
    }
    doc.classList.add('is-dragging');
    const p = local(event);
    from = { x: p.x, y: p.y, t };
    last = { t, at: event.timeStamp, v: 0 };
  });

  doc.addEventListener('pointermove', (event) => {
    if (!doc.classList.contains('is-dragging')) return;
    const p = local(event);
    // How far along its path the pointer has pulled it.
    const along = ((p.x - from.x) * dx + (p.y - from.y) * dy) / len2;
    const next = Math.min(1, Math.max(0, from.t + along));
    const dt = event.timeStamp - last.at;
    if (dt > 0) last = { t: next, at: event.timeStamp, v: 0.7 * ((next - last.t) / dt) + 0.3 * last.v };
    set(next);
  });

  const release = () => {
    if (!doc.classList.contains('is-dragging')) return;
    doc.classList.remove('is-dragging');
    // A flick goes the way it was thrown; otherwise it settles on the nearer end.
    const end = Math.abs(last.v) > 0.002 ? (last.v > 0 ? 1 : 0) : t > 0.5 ? 1 : 0;
    const landed = end === 1 && from.t < 1;
    set(end);
    if (landed && stamp) window.setTimeout(() => replay(stamp), 450);
  };
  doc.addEventListener('pointerup', release);
  doc.addEventListener('pointercancel', release);
}
