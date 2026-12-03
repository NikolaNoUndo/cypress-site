/**
 * The wide Industries card: cash recovered each month, drawn as an isometric chart of hex columns
 * standing on the faint hex floor of the other cards. Each column is a month: the solid vermilion
 * part is cash back in the account, the dashed glass part on top is still in dispute. A tag rides
 * along the top and reads out one month at a time; hovering a column picks that month. The columns
 * grow in the first time the card comes into view. Figures are illustrative.
 */

const SVG = 'http://www.w3.org/2000/svg';
const ISO = 'matrix(0.894 -0.447 0.894 0.447 0 0)';

/** Thousands of dollars: recovered, and still in dispute at the month's end. */
const MONTHS = [
  { month: 'Mar', recovered: 12.4, open: 9.8 },
  { month: 'Apr', recovered: 15.1, open: 9.2 },
  { month: 'May', recovered: 18.6, open: 8.1 },
  { month: 'Jun', recovered: 21.3, open: 8.6 },
  { month: 'Jul', recovered: 24.9, open: 7.4 },
  { month: 'Aug', recovered: 28.2, open: 6.9 },
  { month: 'Sep', recovered: 33.5, open: 6.1 },
  { month: 'Oct', recovered: 37.8, open: 5.2 },
  { month: 'Nov', recovered: 41.6, open: 4.8 },
];

/** The tag's lane along the top, and the room kept under the columns for the month names. */
const TAG_W = 132;
const TAG_H = 42;
const TAG_Y = 10;
const FLOOR_ROOM = 46;
const GROW_MS = 900;
const STAGGER_MS = 70;
const CYCLE_MS = 2400;

interface Point {
  x: number;
  y: number;
}

interface Layout {
  width: number;
  height: number;
  /** Centre of each column's footprint on the floor. */
  xs: number[];
  floor: number;
  /** Width of a hex face, point to point; its height is half that. */
  hex: number;
  /** Pixels per thousand dollars. */
  scale: number;
  months: typeof MONTHS;
  caption: boolean;
}

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

const money = (k: number) => `$${Math.round(k * 1000).toLocaleString('en-US')}`;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** The six corners of a hex face centred on c: left, upper left, upper right, right, lower right, lower left. */
function corners(c: Point, w: number): Point[] {
  const h = w / 2;
  return [
    { x: c.x - w / 2, y: c.y },
    { x: c.x - w / 4, y: c.y - h / 2 },
    { x: c.x + w / 4, y: c.y - h / 2 },
    { x: c.x + w / 2, y: c.y },
    { x: c.x + w / 4, y: c.y + h / 2 },
    { x: c.x - w / 4, y: c.y + h / 2 },
  ];
}

const points = (list: Point[]) => list.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

/** The three walls that face the viewer, hanging `depth` down from a face's front edges. */
function walls(c: Point[], depth: number) {
  return [
    [c[0], c[5]],
    [c[5], c[4]],
    [c[4], c[3]],
  ]
    .map(([a, b]) => `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}v${depth.toFixed(1)}L${a.x.toFixed(1)} ${(a.y + depth).toFixed(1)}Z`)
    .join('');
}

/** Layer lines across the front walls, one every `gap` pixels: the cases stacked up. */
function layers(c: Point[], depth: number, gap: number) {
  let d = '';
  for (let dy = gap; dy < depth - 2; dy += gap) {
    d += `M${c[0].x.toFixed(1)} ${(c[0].y + dy).toFixed(1)}L${c[5].x.toFixed(1)} ${(c[5].y + dy).toFixed(1)}`;
    d += `H${c[4].x.toFixed(1)}L${c[3].x.toFixed(1)} ${(c[3].y + dy).toFixed(1)}`;
  }
  return d;
}

function layout(width: number, height: number): Layout {
  // On a wide card the total for the period is laid on the floor to the right of the columns.
  const caption = width >= 560;
  const left = 20;
  const room = width - left - (caption ? 140 : 20);
  const count = Math.max(5, Math.min(MONTHS.length, Math.floor(room / 64)));
  const step = Math.min(84, room / count);
  const hex = Math.min(50, step * 0.68);
  const months = MONTHS.slice(-count);
  const floor = height - FLOOR_ROOM;
  // The tallest column stops just under the tag's lane.
  const top = TAG_Y + TAG_H + 14 + hex / 4;
  const max = Math.max(...months.map((m) => m.recovered + m.open));
  return {
    width,
    height,
    xs: months.map((_, i) => left + step * (i + 0.5)),
    floor,
    hex,
    scale: (floor - top) / max,
    months,
    caption,
  };
}

export function startBentoChart(svg: SVGSVGElement): () => void {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let shape = layout(svg.clientWidth || 780, svg.clientHeight || 232);
  let active = shape.months.length - 1;
  let hovered = -1;
  let tagX = -1;
  let grownAt = 0;
  let next = 0;
  let frame = 0;
  let visible = false;

  /** How far each column has grown, 0 to 1. */
  function growth(i: number, now: number) {
    if (reducedMotion.matches) return 1;
    if (!grownAt) return 0;
    return easeOut(Math.max(0, Math.min(1, (now - grownAt - i * STAGGER_MS) / GROW_MS)));
  }

  function draw(now: number) {
    const { width, height, xs, floor, hex, scale, months } = shape;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.replaceChildren();

    const mask = el('mask', { id: 'bento-chart-fade', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width, height });
    mask.append(el('rect', { width, height, fill: 'url(#bento-fade-g)' }));
    svg.append(el('defs'), el('rect', { width, height, fill: 'url(#bento-floor)', mask: 'url(#bento-chart-fade)' }));
    svg.firstChild!.appendChild(mask);

    // Month names laid flat on the floor in front of each column; the picked month in vermilion.
    months.forEach((m, i) => {
      const label = el('text', {
        class: i === active ? 'iso-text iso-text-hot' : 'iso-label',
        transform: `translate(${(xs[i] - 9).toFixed(1)} ${(floor + hex / 4 + 22).toFixed(1)}) ${ISO}`,
      });
      label.textContent = m.month;
      svg.append(label);
    });

    // A dashed ring on the floor round the picked column.
    const ring = corners({ x: xs[active], y: floor }, hex * 1.45);
    svg.append(el('polygon', { class: 'chart-ring', points: points(ring) }));

    // The columns, left to right; they never overlap, so order only matters for the ring.
    let topOfActive = floor;
    months.forEach((m, i) => {
      const g = growth(i, now);
      const solid = m.recovered * scale * g;
      const open = m.open * scale * Math.max(0, (g - 0.35) / 0.65);
      const group = el('g', { class: hovered >= 0 && i !== active ? 'chart-col is-dim' : 'chart-col' });
      const x = xs[i];

      if (solid > 0.5) {
        const face = corners({ x, y: floor - solid }, hex);
        group.append(el('path', { class: 'chart-solid', d: walls(face, solid) }));
        group.append(el('path', { class: 'hive-line', d: layers(face, solid, 12) }));
        group.append(el('polygon', { class: 'chart-solid-top', points: points(face) }));
      }
      if (open > 0.5) {
        const face = corners({ x, y: floor - solid - open }, hex);
        group.append(el('path', { class: 'chart-open', d: walls(face, open) }));
        group.append(el('polygon', { class: i === active ? 'chart-open-top is-active' : 'chart-open-top', points: points(face) }));
      }
      if (i === active) topOfActive = floor - solid - open;
      svg.append(group);
    });

    // The total for the period, laid on the floor past the last column.
    if (shape.caption) {
      const total = months.reduce((sum, m) => sum + m.recovered, 0);
      const x = xs[xs.length - 1] + hex / 2 + 26;
      const caption = el('g', { transform: `translate(${x.toFixed(1)} ${(floor + 4).toFixed(1)}) ${ISO}` });
      const sum = el('text', { class: 'chart-total' });
      sum.textContent = money(total);
      const what = el('text', { class: 'iso-label', y: 18 });
      what.textContent = `back since ${months[0].month}`;
      caption.append(sum, what);
      svg.append(caption);

      // The key, above the total: a solid face for cash back, a dashed one for what's in dispute.
      [
        { cls: 'chart-solid', text: 'Recovered' },
        { cls: 'chart-open-top', text: 'In dispute' },
      ].forEach((item, i) => {
        const y = floor - 92 + i * 20;
        svg.append(el('polygon', { class: item.cls, points: points(corners({ x: x + 8, y }, 16)) }));
        const text = el('text', { class: 'chart-key', x: x + 22, y: y + 4 });
        text.textContent = item.text;
        svg.append(text);
      });
    }

    // The tag rides along the top lane and points down at its month.
    const m = months[active];
    const want = Math.max(8, Math.min(width - TAG_W - 8, xs[active] - TAG_W / 2));
    tagX = tagX < 0 || reducedMotion.matches ? want : tagX + (want - tagX) * 0.2;
    if (Math.abs(want - tagX) < 0.3) tagX = want;

    if (topOfActive < floor - 1) {
      svg.append(el('path', { class: 'chart-stem', d: `M${xs[active]} ${TAG_Y + TAG_H}V${topOfActive.toFixed(1)}` }));
      svg.append(el('circle', { class: 'chart-pin', cx: xs[active], cy: topOfActive.toFixed(1), r: 2.5 }));
    }
    const tag = el('g', { class: 'chart-tag', transform: `translate(${tagX.toFixed(1)} ${TAG_Y})` });
    tag.append(el('rect', { width: TAG_W, height: TAG_H, rx: 4 }));
    const name = el('text', { x: 10, y: 17 });
    name.textContent = `${m.month} 2026`;
    const back = el('text', { x: TAG_W - 10, y: 17, class: 'chart-tag-amount' });
    back.textContent = money(m.recovered);
    const open = el('text', { x: 10, y: 33, class: 'chart-tag-muted' });
    open.textContent = `${money(m.open)} still in dispute`;
    tag.append(name, back, open);
    svg.append(tag);
  }

  /** Whether anything is still moving: a column growing, or the tag sliding. */
  function settled(now: number) {
    const grown = reducedMotion.matches || (grownAt > 0 && now - grownAt > GROW_MS + STAGGER_MS * shape.months.length);
    const want = Math.max(8, Math.min(shape.width - TAG_W - 8, shape.xs[active] - TAG_W / 2));
    return grown && Math.abs(tagX - want) < 0.3;
  }

  function tick(now: number) {
    if (hovered < 0 && grownAt && now >= next) {
      active = (active + 1) % shape.months.length;
      next = now + CYCLE_MS;
    }
    draw(now);
    frame = requestAnimationFrame(tick);
  }

  const animating = () => visible && !document.hidden && !reducedMotion.matches;

  function sync() {
    const now = performance.now();
    if (visible && !grownAt) {
      grownAt = now;
      next = now + GROW_MS + CYCLE_MS;
    }
    if (animating()) {
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    draw(now);
  }

  /** Redraws once when paused (reduced motion, off screen), so hover still reads out. */
  function poke() {
    if (frame) return;
    const now = performance.now();
    draw(now);
    if (!settled(now)) draw(now + 10_000);
  }

  const pick = (event: PointerEvent) => {
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const step = shape.xs.length > 1 ? shape.xs[1] - shape.xs[0] : shape.width;
    const found = shape.xs.findIndex((x) => Math.abs(p.x - x) < step / 2);
    if (found === hovered) return;
    hovered = found;
    svg.style.cursor = found >= 0 ? 'pointer' : '';
    if (found >= 0) active = found;
    poke();
  };

  const onLeave = () => {
    hovered = -1;
    svg.style.cursor = '';
    next = performance.now() + CYCLE_MS;
    poke();
  };

  const resize = new ResizeObserver(() => {
    const width = Math.round(svg.clientWidth);
    const height = Math.round(svg.clientHeight);
    if (!width || !height || (width === shape.width && height === shape.height)) return;
    const fromEnd = shape.months.length - 1 - active;
    shape = layout(width, height);
    active = Math.max(0, shape.months.length - 1 - fromEnd);
    tagX = -1;
    poke();
  });

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: 0.35 });

  resize.observe(svg);
  visibility.observe(svg);
  svg.addEventListener('pointermove', pick, { passive: true });
  svg.addEventListener('pointerdown', pick, { passive: true });
  svg.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  sync();

  return () => {
    resize.disconnect();
    visibility.disconnect();
    svg.removeEventListener('pointermove', pick);
    svg.removeEventListener('pointerdown', pick);
    svg.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
    cancelAnimationFrame(frame);
  };
}
