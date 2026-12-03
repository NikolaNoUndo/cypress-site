/**
 * The wide Industries card: cash recovered each month as one isometric slab standing on the hex
 * floor. Its front face is the area under the curve, its top is a thin strip set back along the
 * floor, and faint lines mark the months. Static: it is only redrawn when the card changes size.
 * The old interactive hex-column chart is in archive/bento-chart-columns.ts. Figures are illustrative.
 */

const SVG = 'http://www.w3.org/2000/svg';

/** Thousands of dollars recovered each month, March to November. */
const MONTHS = [12.4, 15.1, 18.6, 21.3, 24.9, 28.2, 33.5, 37.8, 41.6];
const FIRST = 'Mar';
const LAST = 'Nov';

/** How far the slab's top is set back: its depth along the floor, seen from above. */
const DEPTH = 14;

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

/** A smooth curve through the points (Catmull-Rom as cubic Béziers), without the leading move. */
function smooth(p: Point[], dy = 0) {
  let d = '';
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[i];
    const c = p[i + 1];
    const e = p[Math.min(p.length - 1, i + 2)];
    d += `C${f(b.x + (c.x - a.x) / 6)} ${f(b.y + (c.y - a.y) / 6 + dy)} ${f(c.x - (e.x - b.x) / 6)} ${f(c.y - (e.y - b.y) / 6 + dy)} ${f(c.x)} ${f(c.y + dy)}`;
  }
  return d;
}

function draw(svg: SVGSVGElement, width: number, height: number) {
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.replaceChildren();

  const mask = el('mask', { id: 'bento-chart-fade', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width, height });
  mask.append(el('rect', { width, height, fill: 'url(#bento-fade-g)' }));
  const defs = el('defs');
  defs.append(mask);
  svg.append(defs, el('rect', { width, height, fill: 'url(#bento-floor)', mask: 'url(#bento-chart-fade)' }));

  // Room on the right for the latest month's figure when the card is wide enough.
  const wide = width >= 560;
  const left = wide ? 48 : 24;
  const right = width - (wide ? 172 : 24);
  const base = height - 40;
  const top = wide ? 40 : 64;
  const scale = (base - DEPTH - top) / Math.max(...MONTHS);
  const pts = MONTHS.map((v, i) => ({
    x: left + ((right - left) * i) / (MONTHS.length - 1),
    y: base - v * scale,
  }));
  const first = pts[0];
  const last = pts[pts.length - 1];

  // Front face: the area under the curve.
  svg.append(el('path', { class: 'slab-front', d: `M${f(first.x)} ${base}V${f(first.y)}${smooth(pts)}V${base}Z` }));

  // A faint line at each month, floor to curve.
  svg.append(
    el('path', {
      class: 'slab-months',
      d: pts.slice(1, -1).map((p) => `M${f(p.x)} ${base}V${f(p.y)}`).join(''),
    }),
  );

  // Top strip: the curve, and the same curve set back along the floor.
  const back = pts.map((p) => ({ x: p.x, y: p.y - DEPTH })).reverse();
  svg.append(
    el('path', {
      class: 'slab-top',
      d: `M${f(first.x)} ${f(first.y)}${smooth(pts)}V${f(last.y - DEPTH)}${smooth(back)}Z`,
    }),
  );

  // The two ends of the year: months under the floor line, the figures beside the slab.
  const label = (text: string, x: number, y: number, cls: string, anchor = 'start') => {
    const t = el('text', { class: cls, x: f(x), y: f(y), 'text-anchor': anchor });
    t.textContent = text;
    svg.append(t);
  };
  label(FIRST, first.x, base + 22, 'iso-label');
  label(LAST, last.x, base + 22, 'iso-label', 'end');
  label(money(MONTHS[0]), first.x, first.y - DEPTH - 10, 'iso-label');
  if (wide) {
    label(money(MONTHS[MONTHS.length - 1]), last.x + 20, last.y + 4, 'slab-figure');
    label(`recovered in ${LAST}`, last.x + 20, last.y + 22, 'iso-label');
  } else {
    label(money(MONTHS[MONTHS.length - 1]), last.x, last.y - DEPTH - 10, 'iso-text', 'end');
  }
}

export function startBentoChart(svg: SVGSVGElement): () => void {
  let size = '';
  const resize = new ResizeObserver(() => {
    const width = Math.round(svg.clientWidth);
    const height = Math.round(svg.clientHeight);
    if (!width || !height || `${width}x${height}` === size) return;
    size = `${width}x${height}`;
    draw(svg, width, height);
  });
  resize.observe(svg);
  draw(svg, svg.clientWidth || 780, svg.clientHeight || 232);
  return () => resize.disconnect();
}
