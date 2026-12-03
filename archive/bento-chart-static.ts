/**
 * The wide Industries card: cash recovered each month as a strip of isometric hex columns standing
 * on the hex floor, nested like a honeycomb (every other month sits one row back). Each column is
 * a month and its height is what came back; the month is laid flat on its top, and the latest
 * month has the vermilion top. Static: it is only redrawn when the card changes size.
 * Older versions are in archive/ (bento-chart-columns.ts, bento-chart-slab.ts). Figures are illustrative.
 */

const SVG = 'http://www.w3.org/2000/svg';
const ISO = 'matrix(0.894 -0.447 0.894 0.447 0 0)';

/** Thousands of dollars recovered each month, March to November. */
const MONTHS = [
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

interface Point {
  x: number;
  y: number;
}

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

const f = (n: number) => n.toFixed(1);
const money = (k: number) => `$${Math.round(k * 1000).toLocaleString('en-US')}`;
const points = (list: Point[]) => list.map((p) => `${f(p.x)},${f(p.y)}`).join(' ');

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

function draw(svg: SVGSVGElement, width: number, height: number) {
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

  // Room on the right for the latest month's figure when the card is wide enough.
  const wide = width >= 560;
  const figure = wide ? 150 : 0;
  const room = width - (wide ? 80 : 40) - figure;
  // Neighbours sit 3/4 of a hex apart (times the gap); keep the hexes big enough to read a month on.
  let count = MONTHS.length;
  const span = (n: number) => 0.75 * GAP * (n - 1) + 1;
  while (count > 5 && room / span(count) < 44) count--;
  const months = MONTHS.slice(-count);
  const w = Math.min(56, room / span(count));
  const step = 0.75 * GAP * w;
  const lift = (w / 4) * GAP;
  // Centre the strip, and the figure beside it, in the card.
  const left = (width - (span(count) * w + figure)) / 2;

  // The strip's middle line on the floor; the last month is always in the front row.
  const mid = height - 30 - w / 4 - lift;
  const top = 70;
  const cols = months.map((m, i) => {
    const front = (count - 1 - i) % 2 === 0;
    return { ...m, front, c: { x: left + w / 2 + step * i, y: mid + (front ? lift : -lift) } };
  });
  const scale = Math.min(...cols.map((col) => (col.c.y - w / 4 - top) / col.value));

  // Back row first so the front row covers the foot of the columns behind it.
  const order = [...cols.filter((col) => !col.front), ...cols.filter((col) => col.front)];
  for (const col of order) {
    const h = col.value * scale;
    const face = corners({ x: col.c.x, y: col.c.y - h }, w);
    const last = col === cols[cols.length - 1];
    const g = el('g');
    g.append(
      el('path', { class: 'hive-wall', d: wall(face[0], face[5], h) + wall(face[5], face[4], h) + wall(face[4], face[3], h) }),
      el('path', { class: 'hex-shade', d: wall(face[4], face[3], h) }),
      el('path', { class: 'hive-line', d: layers(face, h) }),
      el('polygon', { class: last ? 'hive-top is-flag' : 'hive-top', points: points(face) }),
    );
    // The month, laid flat on the top face.
    const name = el('text', {
      class: last ? 'iso-text iso-text-on hex-month' : 'iso-text hex-month',
      'text-anchor': 'middle',
      transform: `translate(${f(col.c.x - 2)} ${f(col.c.y - h + 2)}) ${ISO}`,
    });
    name.textContent = col.month;
    g.append(name);
    svg.append(g);
  }

  // The latest month's figure beside the strip, joined to its top by a dashed guide.
  const end = cols[cols.length - 1];
  const label = (text: string, x: number, y: number, cls: string, anchor = 'start') => {
    const t = el('text', { class: cls, x: f(x), y: f(y), 'text-anchor': anchor });
    t.textContent = text;
    svg.append(t);
  };
  if (wide) {
    const endTop = end.c.y - end.value * scale;
    const x = end.c.x + w / 2 + 28;
    svg.append(el('path', { class: 'hex-guide', d: `M${f(end.c.x + w / 2 + 6)} ${f(endTop)}H${f(x - 8)}` }));
    label(money(end.value), x, endTop + 7, 'chart-figure');
    label(`recovered in ${end.month}`, x, endTop + 25, 'iso-label');
  } else {
    label(money(end.value), end.c.x + w / 2, top - 8, 'iso-text iso-text-hot', 'end');
  }
}

export function startBentoChart(svg: SVGSVGElement): () => void {
  let size = '';
  const card = svg.closest('.bento-card');
  const resize = new ResizeObserver(() => {
    const width = Math.round(svg.clientWidth);
    const height = Math.round(svg.clientHeight);
    // The card's height too, since the floor runs to its bottom edge.
    const key = `${width}x${height}x${Math.round(card?.clientHeight ?? 0)}`;
    if (!width || !height || key === size) return;
    size = key;
    draw(svg, width, height);
  });
  resize.observe(svg);
  if (card) resize.observe(card);
  draw(svg, svg.clientWidth || 780, svg.clientHeight || 232);
  return () => resize.disconnect();
}
