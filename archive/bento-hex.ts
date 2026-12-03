/**
 * The three step figures under the honeycomb, built from the same isometric hex cells:
 * a small island of the block, with something happening on it.
 *  - collect: deductions drop onto the island one by one, each named as it lands.
 *  - match:   a deduction tries the documents around it until one matches, which lifts.
 *  - return:  columns rise out of the island like a bar chart; the last one is the cash back.
 * Each runs on a loop while on screen, and holds a still frame under reduced motion.
 * Names and amounts are illustrative.
 */

const SVG = 'http://www.w3.org/2000/svg';
const W = 44;
const H = 22;
const STEP_X = (W * 3) / 4;
const STEP_Y = H;
/** Depth of the island's walls below its surface, and the spacing of the layer lines. */
const DEPTH = 20;
const LAYER = 7;
const TAG_W = 128;
const VIEW = { x: -40, y: -84, w: 300, h: 180 };

interface Point {
  x: number;
  y: number;
}

type Wall = 'stone' | 'flag';
type Top = 'white' | 'flag' | 'pale';
type Marks = 'none' | 'ink' | 'paper';

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

/** A cell's centre from its column and row (odd columns sit half a row lower). */
const at = (q: number, r: number): Point => ({ x: q * STEP_X, y: r * STEP_Y + (q % 2) * (STEP_Y / 2) });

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

/** Three short paper marks across a top face, as on the honeycomb. */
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

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const out = (x: number) => 1 - (1 - clamp(x)) ** 3;
const inOut = (x: number) => {
  const k = clamp(x);
  return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
};

/**
 * One hex prism standing on (or floating over) a cell. Heights are elevations above the
 * island's surface. A front wall marked closed has a neighbour in front, so it stops at the surface.
 */
class Prism {
  readonly g = el('g');
  private readonly walls = el('path', { class: 'hive-wall' });
  private readonly lines = el('path', { class: 'hive-line' });
  private readonly top = el('polygon', { class: 'hive-top' });
  private readonly marks = el('path', { class: 'hive-col-lines' });
  private hasMarks = false;

  constructor(
    parent: Element,
    readonly p: Point,
    private readonly open: [boolean, boolean, boolean] = [true, true, true],
  ) {
    this.g.append(this.walls, this.lines, this.top, this.marks);
    parent.append(this.g);
  }

  look(wall: Wall, top: Top, marks: Marks) {
    this.walls.setAttribute('class', wall === 'flag' ? 'hive-col-side' : 'hive-wall');
    this.top.setAttribute('class', top === 'flag' ? 'hive-top is-flag' : top === 'pale' ? 'hive-col-top' : 'hive-top');
    this.marks.setAttribute('class', marks === 'paper' ? 'hive-flag-lines' : 'hive-col-lines');
    this.hasMarks = marks !== 'none';
    return this;
  }

  set(bottom: number, top: number, opacity = 1) {
    this.g.style.opacity = opacity < 1 ? String(opacity) : '';
    if (opacity <= 0) return;
    const c = corners({ x: this.p.x, y: this.p.y - top });
    const fronts: [Point, Point][] = [
      [c[0], c[5]],
      [c[5], c[4]],
      [c[4], c[3]],
    ];
    let walls = '';
    let lines = '';
    fronts.forEach(([a, b], i) => {
      const low = this.open[i] ? bottom : Math.max(bottom, 0);
      const height = top - low;
      if (height <= 0.05) return;
      walls += `M${a.x} ${a.y}L${b.x} ${b.y}V${b.y + height}L${a.x} ${a.y + height}Z`;
      for (let k = LAYER; k < height - 1.5; k += LAYER) lines += `M${a.x} ${a.y + k}L${b.x} ${b.y + k}`;
    });
    this.walls.setAttribute('d', walls);
    this.lines.setAttribute('d', lines);
    this.top.setAttribute('points', points(c));
    this.marks.setAttribute('d', this.hasMarks ? docLines({ x: this.p.x, y: this.p.y - top }) : '');
  }
}

/** The island: a long strip of the honeycomb, seven cells by three with its corners cut, back to front. */
function island(parent: Element) {
  const cut = new Set(['0,0', '0,2', '6,0', '6,2']);
  const spots: Point[] = [];
  for (let q = 0; q <= 6; q++) {
    for (let r = 0; r <= 2; r++) if (!cut.has(`${q},${r}`)) spots.push(at(q, r));
  }
  spots.sort((a, b) => a.y - b.y || a.x - b.x);
  const key = (p: Point) => `${Math.round(p.x)},${Math.round(p.y)}`;
  const taken = new Set(spots.map(key));
  const cells = new Map<string, Prism>();
  for (const p of spots) {
    const open: [boolean, boolean, boolean] = [
      !taken.has(key({ x: p.x - STEP_X, y: p.y + STEP_Y / 2 })),
      !taken.has(key({ x: p.x, y: p.y + STEP_Y })),
      !taken.has(key({ x: p.x + STEP_X, y: p.y + STEP_Y / 2 })),
    ];
    const prism = new Prism(parent, p, open).look('stone', 'white', 'none');
    prism.set(-DEPTH, 0);
    cells.set(key(p), prism);
  }
  return (q: number, r: number) => {
    const cell = cells.get(key(at(q, r)));
    if (!cell) throw new Error(`No island cell at ${q},${r}`);
    return cell;
  };
}

/** The small white label used on the honeycomb: a name and amount, and a line under them. */
function makeTag(parent: Element) {
  const g = el('g', { class: 'hive-tag' });
  const box = el('rect', { width: TAG_W, height: 36, rx: 4 });
  const who = el('text', { x: 9, y: 15 });
  const amount = el('text', { x: TAG_W - 9, y: 15, class: 'hive-tag-amount' });
  const what = el('text', { x: 9, y: 28, class: 'hive-tag-muted' });
  g.append(box, who, amount, what);
  parent.append(g);
  return (x: number, y: number, opacity: number, text?: [string, string, string]) => {
    g.style.opacity = String(clamp(opacity));
    g.setAttribute('transform', `translate(${x} ${y})`);
    if (text) [who.textContent, amount.textContent, what.textContent] = text;
  };
}

/** Points along a raised arc from a to b, up to fraction f of the way. */
function arc(a: Point, b: Point, f: number) {
  const cx = (a.x + b.x) / 2;
  const cy = Math.min(a.y, b.y) - 34;
  let d = '';
  const steps = 20;
  for (let i = 0; i <= steps * f; i++) {
    const k = i / steps;
    const x = (1 - k) ** 2 * a.x + 2 * (1 - k) * k * cx + k ** 2 * b.x;
    const y = (1 - k) ** 2 * a.y + 2 * (1 - k) * k * cy + k ** 2 * b.y;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

type Render = (t: number, loop: number) => void;
interface Scene {
  /** Loop length and the still frame, in seconds. */
  length: number;
  still: number;
  render: Render;
}

const PORTALS: [string, string, string][] = [
  ['Walmart', '$2,400', 'Promo overbill'],
  ['Kroger', '$1,240', 'Short shipment'],
  ['Target', '$860', 'Late delivery'],
  ['UNFI', '$410', 'Unsaleables'],
  ['KeHE', '$1,920', 'Pricing'],
  ['Costco', '$3,240', 'Short shipment'],
];

/** Fig. 01: deductions drop out of the portals onto the island, one at a time. */
function collect(svg: SVGSVGElement, cell: (q: number, r: number) => Prism): Scene {
  const slots = [cell(3, 0), cell(5, 1), cell(1, 1), cell(4, 2), cell(2, 1), cell(6, 1)].map((c) => c.p);
  const items = el('g');
  svg.append(items);
  // Drawn back to front, but kept in landing order.
  const tiles: Prism[] = [];
  slots
    .map((p, slot) => ({ p, slot }))
    .sort((a, b) => a.p.y - b.p.y)
    .forEach(({ p, slot }) => (tiles[slot] = new Prism(items, p).look('flag', 'flag', 'paper')));
  const tag = makeTag(svg);
  const DROP = 70;
  const THICK = 6;
  return {
    length: 6.4,
    still: 4.6,
    render(t, loop) {
      const gone = 1 - span(t, 5.5, 6.1);
      let shown = -1;
      tiles.forEach((tile, slot) => {
        // Each loop starts the drops from a different slot.
        const turn = (slot - loop + tiles.length * 64) % tiles.length;
        const land = 0.4 + turn * 0.7;
        const f = out(span(t, land - 0.5, land));
        const lift = DROP * (1 - f) - 6 * span(t, 5.5, 6.1);
        tile.set(lift, lift + THICK, Math.min(span(t, land - 0.5, land - 0.3), gone));
        if (t >= land && t < land + 1.2) shown = slot;
      });
      if (shown < 0) {
        tag(0, 0, 0);
        return;
      }
      const turn = (shown - loop + tiles.length * 64) % tiles.length;
      const land = 0.4 + turn * 0.7;
      const p = slots[shown];
      const right = p.x < 99;
      tag(
        right ? p.x + W / 2 + 6 : p.x - W / 2 - 6 - TAG_W,
        p.y - THICK - 40,
        Math.min(span(t, land, land + 0.15), 1 - span(t, land + 0.85, land + 1.2)),
        PORTALS[(turn + loop * 2) % PORTALS.length],
      );
    },
  };
}

/** Fig. 02: a deduction reaches for the documents around it; the one that matches lifts. */
function match(svg: SVGSVGElement, cell: (q: number, r: number) => Prism): Scene {
  const docSpots = [cell(4, 0), cell(5, 1), cell(4, 2), cell(0, 1), cell(6, 1)].map((c) => c.p);
  const home = cell(2, 1).p;
  const items = el('g');
  svg.append(items);
  // Back to front, with the deduction in its place among the documents.
  const all = [...docSpots.map((p, i) => ({ p, i })), { p: home, i: -1 }].sort((a, b) => a.p.y - b.p.y);
  const docs: Prism[] = [];
  let deduction!: Prism;
  for (const { p, i } of all) {
    const prism = new Prism(items, p);
    if (i < 0) deduction = prism.look('flag', 'flag', 'paper');
    else docs[i] = prism.look('stone', 'white', 'ink');
  }
  deduction.set(0, 9);
  const probe = el('path', { class: 'hive-guides' });
  const link = el('path', { class: 'hex-link' });
  svg.append(probe, link);
  const tag = makeTag(svg);
  const LIFT = 12;
  const THICK = 5;
  const DOCS: [string, string, string][] = [
    ['POD 4471', '$1,240', 'Signed, full delivery'],
    ['Promo 22-B', '$2,400', 'Agreed rate'],
    ['BOL 9081', '$860', 'Delivered on time'],
  ];
  return {
    length: 5.6,
    still: 3.2,
    render(t, loop) {
      const hit = loop % docSpots.length;
      const tries = [(hit + 2) % docSpots.length, (hit + 4) % docSpots.length, hit];
      const from = { x: home.x, y: home.y - 9 };
      probe.setAttribute('d', '');
      tries.forEach((index, k) => {
        const s = 0.3 + k * 0.7;
        if (t < s || t > s + 0.6 || k === 2) return;
        const to = { x: docSpots[index].x, y: docSpots[index].y - THICK };
        probe.setAttribute('d', arc(from, to, out(span(t, s, s + 0.35))));
        probe.style.opacity = String(1 - span(t, s + 0.45, s + 0.6));
      });
      // The match: the guide reaches it, turns solid, and the document lifts to meet the deduction.
      const s = 1.7;
      const doc = docSpots[hit];
      const reach = out(span(t, s, s + 0.35));
      const up = out(span(t, s + 0.35, s + 0.8)) * (1 - inOut(span(t, 4.6, 5.1)));
      const to = { x: doc.x, y: doc.y - THICK - LIFT * up };
      const fade = 1 - span(t, 4.6, 5.0);
      link.setAttribute('d', t >= s ? arc(from, to, reach) : '');
      link.style.opacity = String(fade);
      docs.forEach((d, i) => {
        const lift = i === hit ? LIFT * up : 0;
        d.look('stone', i === hit && up > 0.02 ? 'pale' : 'white', 'ink');
        d.set(lift, lift + THICK);
      });
      const right = doc.x < 99;
      tag(
        right ? doc.x + W / 2 + 6 : doc.x - W / 2 - 6 - TAG_W,
        doc.y - THICK - LIFT - 42,
        Math.min(span(t, s + 0.6, s + 0.9), fade),
        DOCS[loop % DOCS.length],
      );
    },
  };
}

/** Fig. 03: columns rise out of the island, each taller than the last; the last is the cash back. */
function cashBack(svg: SVGSVGElement, cell: (q: number, r: number) => Prism): Scene {
  const columns = [cell(1, 1), cell(2, 1), cell(3, 1), cell(4, 1), cell(5, 1)];
  const heights = [10, 18, 28, 40, 56];
  columns[columns.length - 1].look('flag', 'pale', 'ink');
  const tag = makeTag(svg);
  const last = columns[columns.length - 1].p;
  const AMOUNTS: [string, string, string][] = [
    ['Recovered', '+$3,240', 'Back in your account'],
    ['Recovered', '+$1,920', 'Back in your account'],
    ['Recovered', '+$2,400', 'Back in your account'],
  ];
  return {
    length: 6,
    still: 3.2,
    render(t, loop) {
      const down = inOut(span(t, 4.9, 5.5));
      columns.forEach((column, j) => {
        const s = 0.3 + j * 0.28;
        column.set(-DEPTH, heights[j] * out(span(t, s, s + 0.7)) * (1 - down));
      });
      tag(
        last.x - W / 2 - TAG_W + 8,
        last.y - heights[heights.length - 1] - H / 2 - 46,
        Math.min(span(t, 1.8, 2.1), 1 - span(t, 4.6, 4.9)),
        AMOUNTS[loop % AMOUNTS.length],
      );
    },
  };
}

const SCENES = { collect, match, return: cashBack };

export function startHexScene(svg: SVGSVGElement): () => void {
  const build = SCENES[svg.dataset.scene as keyof typeof SCENES];
  if (!build) return () => {};
  svg.setAttribute('viewBox', `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`);
  const floor = el('g');
  svg.append(floor);
  const scene = build(svg, island(floor));

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const start = performance.now();
  let frame = 0;
  let visible = false;

  const tick = (now: number) => {
    const elapsed = (now - start) / 1000;
    const loop = Math.floor(elapsed / scene.length);
    scene.render(elapsed - loop * scene.length, loop);
    frame = requestAnimationFrame(tick);
  };
  const animating = () => visible && !document.hidden && !reducedMotion.matches;

  function sync() {
    if (animating()) {
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    scene.render(scene.still, 0);
  }

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  visibilityObserver.observe(svg);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  sync();

  return () => {
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
    cancelAnimationFrame(frame);
  };
}
