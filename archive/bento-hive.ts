/**
 * The wide Industries card: a block of deductions drawn as an isometric honeycomb, in the
 * figure style of the Fig. 01–03 hexes. Every few seconds Cypress pulls one cell up out of the
 * block (a vermilion column over a dark hole, with dashed guides) and a tag names the deduction.
 * Hovering a cell pulls that one instead.
 */

const SVG = 'http://www.w3.org/2000/svg';
/** Top face: point to point, and top edge to bottom edge. */
const W = 44;
const H = 22;
const STEP_X = (W * 3) / 4;
const STEP_Y = H;
const COLS = 17;
const ROWS = 6;
/** Depth of the block's front walls, and of the column that gets pulled out. */
const DEPTH = 34;
const COLUMN = 24;
/** How high the pulled column floats above the block. */
const LIFT = COLUMN + 26;
const PAD_TOP = LIFT + 14;
const PAD = 4;
const CYCLE_MS = 2600;

/** What each pulled cell turns out to be. Names and amounts are illustrative. */
const TAGS = [
  { who: 'Kroger', what: 'Short shipment', amount: '$1,240' },
  { who: 'Walmart', what: 'Promo overbill', amount: '$2,400' },
  { who: 'Target', what: 'Late delivery', amount: '$860' },
  { who: 'UNFI', what: 'Unsaleables', amount: '$410' },
  { who: 'KeHE', what: 'Pricing', amount: '$1,920' },
  { who: 'Costco', what: 'Short shipment', amount: '$3,240' },
];

interface Point {
  x: number;
  y: number;
}

interface Cell {
  x: number;
  y: number;
  top: SVGPolygonElement;
}

interface Pull {
  cell: number;
  lift: number;
  target: number;
  tag: number;
  group: SVGGElement;
  column: SVGGElement;
  guides: SVGPathElement;
  label: SVGGElement;
}

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

/** The six corners of a top face: left, upper left, upper right, right, lower right, lower left. */
function corners({ x, y }: Point): Point[] {
  return [
    { x: x - W / 2, y },
    { x: x - W / 4, y: y - H / 2 },
    { x: x + W / 4, y: y - H / 2 },
    { x: x + W / 2, y },
    { x: x + W / 4, y: y + H / 2 },
    { x: x - W / 4, y: y + H / 2 },
  ];
}

const points = (list: Point[]) => list.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

/** A wall hanging down from the edge a→b, as a closed path. */
const wall = (a: Point, b: Point, depth: number) =>
  `M${a.x} ${a.y}L${b.x} ${b.y}V${b.y + depth}L${a.x} ${a.y + depth}Z`;

/** The layer lines on a wall: copies of its top edge, stepped down. */
function layers(a: Point, b: Point, depth: number, count: number) {
  let d = '';
  for (let i = 1; i <= count; i++) {
    const dy = (depth * i) / (count + 1);
    d += `M${a.x} ${a.y + dy}L${b.x} ${b.y + dy}`;
  }
  return d;
}

/** The cells of the block: a wide slab with its four corners cut along the hex edges. */
function layout(): Point[] {
  const cells: Point[] = [];
  const cx = ((COLS - 1) * STEP_X) / 2;
  const cy = ((ROWS - 1) * STEP_Y + STEP_Y / 2) / 2;
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const x = c * STEP_X;
      const y = r * STEP_Y + (c % 2) * (STEP_Y / 2);
      const across = Math.abs(x - cx) / STEP_X;
      const down = Math.abs(y - cy) / STEP_Y;
      if (across > (COLS - 1) / 2 - Math.max(0, down - 1.2) * 2) continue;
      cells.push({ x, y });
    }
  }
  // Back to front, so cells nearer the viewer cover the walls of the ones behind.
  return cells.sort((a, b) => a.y - b.y || a.x - b.x);
}

export function startBentoHive(svg: SVGSVGElement): () => void {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const spots = layout();
  const minX = Math.min(...spots.map((p) => p.x)) - W / 2 - PAD;
  const maxX = Math.max(...spots.map((p) => p.x)) + W / 2 + PAD;
  const minY = Math.min(...spots.map((p) => p.y)) - H / 2 - PAD_TOP;
  const maxY = Math.max(...spots.map((p) => p.y)) + H / 2 + DEPTH + PAD;
  svg.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);
  svg.style.setProperty('--hive-width', `${maxX - minX}px`);

  const key = (x: number, y: number) => `${Math.round(x)},${Math.round(y)}`;
  const taken = new Set(spots.map((p) => key(p.x, p.y)));

  // The block: every top face, plus the front walls where no cell sits in front.
  const base = el('g', { class: 'hive-base' });
  const cells: Cell[] = spots.map((spot) => {
    const c = corners(spot);
    const fronts: [Point, Point, Point][] = [
      [c[0], c[5], { x: spot.x - STEP_X, y: spot.y + STEP_Y / 2 }],
      [c[5], c[4], { x: spot.x, y: spot.y + STEP_Y }],
      [c[4], c[3], { x: spot.x + STEP_X, y: spot.y + STEP_Y / 2 }],
    ];
    for (const [a, b, next] of fronts) {
      if (taken.has(key(next.x, next.y))) continue;
      base.append(el('path', { class: 'hive-wall', d: wall(a, b, DEPTH) }));
      base.append(el('path', { class: 'hive-line', d: layers(a, b, DEPTH, 3) }));
    }
    const top = el('polygon', { class: 'hive-top', points: points(c) });
    base.append(top);
    return { x: spot.x, y: spot.y, top };
  });
  svg.append(base);

  // One cell already flagged, in the flat vermilion of the figures.
  const flagged = cells.findIndex((cell) => cell.y > 40 && cell.x > (COLS - 5) * STEP_X);
  if (flagged >= 0) {
    const cell = cells[flagged];
    cell.top.classList.add('is-flag');
    base.append(el('path', { class: 'hive-flag-lines', d: docLines(cell) }));
  }

  const overlay = el('g', { class: 'hive-pulls' });
  svg.append(overlay);

  /** Three short lines on a top face, like the paper marks in the figures. */
  function docLines({ x, y }: Point) {
    let d = '';
    for (let i = -1; i <= 1; i++) {
      const ox = x + i * 5;
      const oy = y + i * 2.5;
      const half = i === 1 ? 4 : 8;
      d += `M${ox - half} ${oy - half / 2}L${ox + half} ${oy + half / 2}`;
    }
    return d;
  }

  // Cells a pull can start from: off the very front, so the column clears the walls.
  const pickable = cells.map((_, i) => i).filter((i) => i !== flagged && cells[i].y < 5 * STEP_Y - 4);
  const pulls: Pull[] = [];
  let tagCursor = 0;

  function makePull(index: number): Pull {
    const cell = cells[index];
    const c = corners(cell);
    const group = el('g', { class: 'hive-pull' });

    // The hole left behind: a dark floor and its far walls, cut to the cell's outline.
    const clipHole = el('clipPath', { id: `hive-hole-${index}` });
    clipHole.append(el('polygon', { points: points(c) }));
    const clipUp = el('clipPath', { id: `hive-up-${index}` });
    clipUp.append(
      el('polygon', {
        points: points([c[0], c[5], c[4], c[3], { x: c[3].x, y: c[3].y - 400 }, { x: c[0].x, y: c[0].y - 400 }]),
      }),
    );
    group.append(clipHole, clipUp);
    const hole = el('g', { 'clip-path': `url(#hive-hole-${index})` });
    hole.append(el('polygon', { class: 'hive-hole', points: points(c) }));
    hole.append(el('path', { class: 'hive-hole-wall', d: wall(c[0], c[1], 9) + wall(c[2], c[3], 9) }));
    hole.append(el('path', { class: 'hive-hole-back', d: wall(c[1], c[2], 9) }));
    group.append(hole);

    // Dashed guides from the hole up to the floating column.
    const guides = el('path', { class: 'hive-guides' });
    group.append(guides);

    // The column: vermilion sides, a pale top with paper marks. Clipped so it never shows below the block's surface.
    const column = el('g');
    column.append(el('path', { class: 'hive-col-side', d: wall(c[0], c[5], COLUMN) + wall(c[5], c[4], COLUMN) + wall(c[4], c[3], COLUMN) }));
    column.append(el('polygon', { class: 'hive-col-top', points: points(c) }));
    column.append(el('path', { class: 'hive-col-lines', d: docLines(cell) }));
    const clipped = el('g', { 'clip-path': `url(#hive-up-${index})` });
    clipped.append(column);
    group.append(clipped);

    const tag = TAGS[tagCursor++ % TAGS.length];
    const label = el('g', { class: 'hive-tag' });
    const box = el('rect', { width: 118, height: 40, rx: 4 });
    const line1 = el('text', { x: 10, y: 17 });
    line1.textContent = tag.who;
    const amount = el('text', { x: 108, y: 17, class: 'hive-tag-amount' });
    amount.textContent = tag.amount;
    const line2 = el('text', { x: 10, y: 32, class: 'hive-tag-muted' });
    line2.textContent = tag.what;
    label.append(box, line1, amount, line2);
    group.append(label);

    overlay.append(group);
    cell.top.classList.add('is-pulled');
    return { cell: index, lift: 0, target: LIFT, tag: tagCursor, group, column, guides, label };
  }

  function place(pull: Pull) {
    const cell = cells[pull.cell];
    const c = corners(cell);
    pull.column.setAttribute('transform', `translate(0 ${-pull.lift})`);
    const gap = pull.lift - COLUMN;
    pull.guides.setAttribute(
      'd',
      gap > 1 ? [c[0], c[3]].map((p) => `M${p.x} ${p.y}V${p.y - gap}`).join('') : '',
    );
    // The tag sits beside the floating top, on whichever side has room.
    const right = cell.x + W / 2 + 10 + 118 < svg.viewBox.baseVal.x + svg.viewBox.baseVal.width;
    const tx = right ? cell.x + W / 2 + 10 : cell.x - W / 2 - 10 - 118;
    const ty = cell.y - pull.lift - 20;
    pull.label.setAttribute('transform', `translate(${tx} ${ty})`);
    pull.label.style.opacity = String(Math.max(0, Math.min(1, (pull.lift - COLUMN) / (LIFT - COLUMN))));
  }

  function pullUp(index: number) {
    for (const pull of pulls) pull.target = pull.cell === index ? LIFT : 0;
    if (!pulls.some((pull) => pull.cell === index)) pulls.push(makePull(index));
  }

  function step(dt: number) {
    const k = reducedMotion.matches ? 1 : 1 - Math.exp(-dt / 140);
    for (let i = pulls.length - 1; i >= 0; i--) {
      const pull = pulls[i];
      pull.lift += (pull.target - pull.lift) * k;
      if (Math.abs(pull.target - pull.lift) < 0.2) pull.lift = pull.target;
      if (pull.target === 0 && pull.lift === 0) {
        pull.group.remove();
        cells[pull.cell].top.classList.remove('is-pulled');
        pulls.splice(i, 1);
        continue;
      }
      place(pull);
    }
  }

  let hovered = -1;
  let cycle = 0;
  let next = 0;
  let last = 0;
  let frame = 0;
  let visible = false;

  const auto = () => pickable[(cycle * 7 + 3) % pickable.length];

  function tick(now: number) {
    const dt = last ? Math.min(64, now - last) : 16;
    last = now;
    if (hovered < 0 && now >= next) {
      pullUp(auto());
      cycle++;
      next = now + CYCLE_MS;
    }
    step(dt);
    frame = requestAnimationFrame(tick);
  }

  const animating = () => visible && !document.hidden && !reducedMotion.matches;

  function sync() {
    if (animating()) {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    if (!pulls.length) pullUp(auto());
    step(1000);
  }

  const onMove = (event: PointerEvent) => {
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    let best = 1;
    let found = -1;
    cells.forEach((cell, i) => {
      if (i === flagged) return;
      const d = Math.abs(p.x - cell.x) / (W / 2) + Math.abs(p.y - cell.y) / (H / 2);
      if (d < best) {
        best = d;
        found = i;
      }
    });
    if (found === hovered) return;
    hovered = found;
    svg.style.cursor = found >= 0 ? 'pointer' : '';
    if (found >= 0) pullUp(found);
    if (!animating()) step(1000);
  };

  const onLeave = () => {
    hovered = -1;
    svg.style.cursor = '';
    next = performance.now() + CYCLE_MS / 2;
  };

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  visibilityObserver.observe(svg);
  svg.addEventListener('pointermove', onMove, { passive: true });
  svg.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  sync();

  return () => {
    visibilityObserver.disconnect();
    svg.removeEventListener('pointermove', onMove);
    svg.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
    cancelAnimationFrame(frame);
  };
}
