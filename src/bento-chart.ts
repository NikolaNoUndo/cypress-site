/**
 * The wide Industries card: cash recovered each month as a strip of isometric hex columns standing
 * on the hex floor, nested like a honeycomb (every other month sits one row back). Each column is
 * a month and its height is what came back; the month is laid flat on its top. A month that hasn't
 * come in yet is a dashed footprint on the floor.
 *
 * The chart draws from a state (how far each month has risen, the figure on the right, whether
 * November's record is in), so src/bento-stories.ts can play it: the months rise one by one, the
 * figure counts up beside them, and November turns vermilion with "Up 235% since March".
 * Without the story the state is the finished chart. It is redrawn when the card changes size.
 * The static version is archive/bento-chart-static.ts. Figures are illustrative.
 */

const SVG = 'http://www.w3.org/2000/svg';
const ISO = 'matrix(0.894 -0.447 0.894 0.447 0 0)';

/** Thousands of dollars recovered each month, March to November. */
export const MONTHS = [
  { month: 'Mar', value: 12.4 },
  { month: 'Apr', value: 15.1 },
  { month: 'May', value: 18.6 },
  { month: 'Jun', value: 21.3 },
  { month: 'Jul', value: 24.9 },
  { month: 'Aug', value: 28.2 },
  { month: 'Sep', value: 33.5 },
  { month: 'Oct', value: 37.8 },
  { month: 'Nov', value: 41.6 },
];

/** Space between neighbouring columns, as a share of the hex width. */
const GAP = 1.5;
/** Pixels between the layer lines on the walls. */
const LAYER = 10;

export interface ChartState {
  /** How far each month (by MONTHS index) has risen, 0 to 1. */
  grown: number[];
  /** The figure on the right, in thousands. */
  value: number;
  /** The month the figure belongs to (MONTHS index), or -1 for none yet. */
  at: number;
  /** November is in: its top turns vermilion and the figure says how far it came. */
  done: boolean;
}

export interface ChartControl {
  /** The months the card has room for (MONTHS indexes); a narrow card drops the earliest. */
  shown(): number[];
  set(next: Partial<ChartState>): void;
  /** The last column dips and a ring spreads on the floor around its foot. */
  celebrate(): void;
}

interface Point {
  x: number;
  y: number;
}

interface Column {
  index: number;
  month: string;
  value: number;
  front: boolean;
  c: Point;
}

interface Layout {
  width: number;
  wide: boolean;
  w: number;
  top: number;
  scale: number;
  cols: Column[];
  figureX: number;
  colsLayer: SVGGElement;
  labelLayer: SVGGElement;
  fxLayer: SVGGElement;
  lastColumn: SVGGElement | null;
}

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

const f = (n: number) => n.toFixed(1);
const money = (k: number) => `$${(Math.round(k * 10) * 100).toLocaleString('en-US')}`;
/** A month's figure above its column: $12.4k. */
const short = (k: number) => `$${k.toFixed(1)}k`;
const points = (list: Point[]) => list.map((p) => `${f(p.x)},${f(p.y)}`).join(' ');
const growth = Math.round((MONTHS[MONTHS.length - 1].value / MONTHS[0].value - 1) * 100);

/** The six corners of a flattened hex face centred on c: left, upper left, upper right, right, lower right, lower left. */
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

/** A wall hanging `depth` down from the edge a–b. */
const wall = (a: Point, b: Point, depth: number) =>
  `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}v${f(depth)}L${f(a.x)} ${f(a.y + depth)}Z`;

/** Layer lines across the three front walls, one every LAYER pixels. */
function layers(c: Point[], depth: number) {
  let d = '';
  for (let dy = LAYER; dy < depth - 3; dy += LAYER) {
    d += `M${f(c[0].x)} ${f(c[0].y + dy)}L${f(c[5].x)} ${f(c[5].y + dy)}H${f(c[4].x)}L${f(c[3].x)} ${f(c[3].y + dy)}`;
  }
  return d;
}

/** The floor and the empty layers; the columns and the figure are drawn into them by render(). */
function layout(svg: SVGSVGElement, width: number, height: number): Layout {
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.replaceChildren();

  // The floor runs on past the chart to the card's bottom edge, under the copy (the svg shows its
  // overflow and the card clips it). It fades in from the top only, so the space under the
  // columns and around the copy keeps the pattern.
  const card = svg.closest('.bento-card');
  const below = card ? Math.max(0, Math.round(card.getBoundingClientRect().bottom - svg.getBoundingClientRect().bottom)) : 0;
  const floor = height + below;
  const fade = el('linearGradient', { id: 'bento-chart-fade-g', x1: 0, y1: 0, x2: 0, y2: 1 });
  fade.append(
    el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }),
    el('stop', { offset: f(Math.min(0.9, 120 / floor)), 'stop-color': '#fff' }),
  );
  const mask = el('mask', { id: 'bento-chart-fade', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width, height: floor });
  mask.append(el('rect', { width, height: floor, fill: 'url(#bento-chart-fade-g)' }));
  const defs = el('defs');
  defs.append(fade, mask);
  svg.append(defs, el('rect', { width, height: floor, fill: 'url(#bento-floor)', mask: 'url(#bento-chart-fade)' }));

  // Room on the right for the figure when the card is wide enough.
  const wide = width >= 560;
  const figure = wide ? 150 : 0;
  const room = width - (wide ? 80 : 40) - figure;
  // Neighbours sit 3/4 of a hex apart (times the gap); keep the hexes big enough to read a month on.
  let count = MONTHS.length;
  const span = (n: number) => 0.75 * GAP * (n - 1) + 1;
  while (count > 5 && room / span(count) < 44) count--;
  const first = MONTHS.length - count;
  const w = Math.min(56, room / span(count));
  const step = 0.75 * GAP * w;
  const lift = (w / 4) * GAP;
  // Centre the strip, and the figure beside it, in the card.
  const left = (width - (span(count) * w + figure)) / 2;

  // The strip's middle line on the floor; the last month is always in the front row.
  const mid = height - 30 - w / 4 - lift;
  const top = 70;
  const cols = MONTHS.slice(first).map((m, i) => {
    const front = (count - 1 - i) % 2 === 0;
    return { ...m, index: first + i, front, c: { x: left + w / 2 + step * i, y: mid + (front ? lift : -lift) } };
  });
  const scale = Math.min(...cols.map((col) => (col.c.y - w / 4 - top) / col.value));
  const end = cols[cols.length - 1];

  const colsLayer = el('g');
  const labelLayer = el('g');
  const fxLayer = el('g');
  svg.append(colsLayer, labelLayer, fxLayer);
  return { width, wide, w, top, scale, cols, figureX: end.c.x + w / 2 + 28, colsLayer, labelLayer, fxLayer, lastColumn: null };
}

function render(l: Layout, state: ChartState) {
  const { w, cols, scale } = l;
  l.colsLayer.replaceChildren();
  l.labelLayer.replaceChildren();
  l.lastColumn = null;

  // Back row first so the front row covers the foot of the columns behind it.
  const order = [...cols.filter((col) => !col.front), ...cols.filter((col) => col.front)];
  for (const col of order) {
    const g = el('g');
    const grown = state.grown[col.index] ?? 0;
    const last = col === cols[cols.length - 1];
    if (grown < 0.02) {
      // Not in yet: a dashed footprint with the month on the floor.
      g.append(el('polygon', { class: 'hex-slot', points: points(corners(col.c, w)) }));
      const name = el('text', {
        class: 'iso-label hex-month',
        'text-anchor': 'middle',
        transform: `translate(${f(col.c.x - 2)} ${f(col.c.y + 2)}) ${ISO}`,
      });
      name.textContent = col.month;
      g.append(name);
    } else {
      const h = col.value * scale * grown;
      const face = corners({ x: col.c.x, y: col.c.y - h }, w);
      const flag = last && state.done;
      g.append(
        el('path', { class: 'hive-wall', d: wall(face[0], face[5], h) + wall(face[5], face[4], h) + wall(face[4], face[3], h) }),
        el('path', { class: 'hex-shade', d: wall(face[4], face[3], h) }),
        el('path', { class: 'hive-line', d: layers(face, h) }),
        el('polygon', { class: flag ? 'hive-top is-flag' : 'hive-top', points: points(face) }),
      );
      // The month, laid flat on the top face.
      const name = el('text', {
        class: flag ? 'iso-text iso-text-on hex-month' : 'iso-text hex-month',
        'text-anchor': 'middle',
        transform: `translate(${f(col.c.x - 2)} ${f(col.c.y - h + 2)}) ${ISO}`,
      });
      name.textContent = col.month;
      g.append(name);
    }
    if (last) l.lastColumn = g;
    l.colsLayer.append(g);
  }

  if (state.at < 0) return;
  const label = (text: string, x: number, y: number, cls: string, anchor = 'start') => {
    const t = el('text', { class: cls, x: f(x), y: f(y), 'text-anchor': anchor });
    t.textContent = text;
    l.labelLayer.append(t);
  };

  // Each month that has come in carries its figure above its top, counting up as it rises.
  // On a wide card the last month's figure is the big one on the right instead.
  const end = cols[cols.length - 1];
  for (const col of cols) {
    const grown = state.grown[col.index] ?? 0;
    if (col.index > state.at || grown < 0.02 || (l.wide && col === end)) continue;
    const topY = col.c.y - col.value * scale * grown;
    const hot = col === end && state.done;
    label(short(col.value * grown), col.c.x, topY - w / 4 - 7, hot ? 'iso-text iso-text-hot hex-value' : 'iso-text hex-value', 'middle');
  }

  // The big figure reads the last month, level with its top, joined to it by a guide.
  if (!l.wide || state.at !== end.index) return;
  const topY = end.c.y - end.value * scale * (state.grown[end.index] ?? 0);
  const x = l.figureX;
  l.labelLayer.append(el('path', { class: 'hex-guide', d: `M${f(end.c.x + w / 2 + 6)} ${f(topY)}H${f(x - 8)}` }));
  label(money(state.value), x, topY + 7, 'chart-figure');
  label(`recovered in ${end.month}`, x, topY + 25, 'iso-label');
  if (state.done) label(`Up ${growth}% since March`, x, topY + 41, 'iso-text iso-text-hot');
}

export function startBentoChart(svg: SVGSVGElement): ChartControl {
  const state: ChartState = {
    grown: MONTHS.map(() => 1),
    value: MONTHS[MONTHS.length - 1].value,
    at: MONTHS.length - 1,
    done: true,
  };
  let current: Layout | null = null;
  let size = '';

  const redraw = (width: number, height: number) => {
    current = layout(svg, width, height);
    render(current, state);
  };

  const card = svg.closest('.bento-card');
  const resize = new ResizeObserver(() => {
    const width = Math.round(svg.clientWidth);
    const height = Math.round(svg.clientHeight);
    // The card's height too, since the floor runs to its bottom edge.
    const key = `${width}x${height}x${Math.round(card?.clientHeight ?? 0)}`;
    if (!width || !height || key === size) return;
    size = key;
    redraw(width, height);
  });
  resize.observe(svg);
  if (card) resize.observe(card);
  redraw(svg.clientWidth || 780, svg.clientHeight || 232);

  return {
    shown: () => (current ? current.cols.map((col) => col.index) : MONTHS.map((_, i) => i)),
    set(next) {
      Object.assign(state, next);
      if (current) render(current, state);
    },
    celebrate() {
      if (!current?.lastColumn) return;
      const l = current;
      const end = l.cols[l.cols.length - 1];
      l.lastColumn?.animate([{ translate: '0 0' }, { translate: '0 3px', offset: 0.3 }, { translate: '0 0' }], {
        duration: 460,
        easing: 'ease-out',
      });
      const rx = l.w * 0.8;
      const ring = el('ellipse', { class: 'f-ring', cx: f(end.c.x), cy: f(end.c.y), rx: f(rx), ry: f(rx / 2) });
      l.fxLayer.append(ring);
      ring
        .animate([{ opacity: 0.9, transform: 'scale(0.7)' }, { opacity: 0, transform: 'scale(1.7)' }], {
          duration: 1200,
          easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)',
        })
        .finished.then(() => ring.remove(), () => ring.remove());
    },
  };
}
