// Archived: the Solutions generator with square crates and printer, before the hexagonal ones.
// Draws the three Solutions panels in dark-grid.html as isometric wireframe objects on a fading floor
// of hexagons: Recover (crates, a receipt printer, coin stacks on a hex plate), Match (a deduction and its
// promo agreement, the shared line tied between them) and Cash (a safe, and coin stacks growing on hex
// tiles). Run: node scripts/gen-solutions-wire.mjs. It rewrites the <ul class="sol-grid"> block in
// dark-grid.html; the captions live here, in CELLS. Colours and motion are the .wire rules in
// src/sections.css.
import fs from 'fs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const C30 = Math.cos(Math.PI / 6);
const f = (n) => (Math.round(n * 10) / 10).toString();

function scene({ id, W, H = 352, s, oy = H * 0.56 }) {
  const ox = W / 2;
  const items = [];
  const floor = [];
  const over = [];
  /** World (x, y, z) to the panel: x runs down to the right, y down to the left, z up. */
  const P = (x, y, z = 0) => [ox + (x - y) * C30 * s, oy + (x + y) * 0.5 * s - z * s];
  /** A point by where it sits across the panel (u) and how near it is (m). */
  const at = (u, m) => [(m + u) / 2, (m - u) / 2];
  const pt = (p) => P(...p).map(f).join(' ');
  const poly = (ps, close = true) => 'M' + ps.map(pt).join('L') + (close ? 'Z' : '');
  const add = (depth, svg) => items.push({ depth, svg });

  /** A box centred on (u, m), standing on z. Faces are opaque so whatever is behind is hidden. */
  function box(u, m, z, w, d, h, o = {}) {
    const [cx, cy] = at(u, m);
    const x = cx - w / 2;
    const y = cy - d / 2;
    const t = z + h;
    const parts = [
      `<path class="w-l" d="${poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]])}" />`,
      `<path class="w-r" d="${poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]])}" />`,
      `<path class="w-t" d="${poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])}" />`,
    ];
    let marks = '';
    // Vertical hatching down the right face.
    if (o.hatch) for (let yy = y + o.hatch; yy < y + d - 0.05; yy += o.hatch) marks += poly([[x + w, yy, z], [x + w, yy, t]], false);
    // Slats across the left face.
    if (o.slats) for (let i = 1; i < o.slats; i++) { const zz = z + (h * i) / o.slats; marks += poly([[x, y + d, zz], [x + w, y + d, zz]], false); }
    if (marks) parts.push(`<path class="w-mark" d="${marks}" />`);
    // Lines of text on the top face, running along x; one can be the vermilion line.
    for (const l of o.lines ?? []) {
      parts.push(`<path class="${l.hot ? 'w-hotline' : 'w-text'}" d="${poly([[x + w * l.from, y + d * l.v, t], [x + w * l.to, y + d * l.v, t]], false)}" />`);
    }
    // Lines across the left face (an upright sheet), from the top down.
    for (const l of o.faceLines ?? []) {
      const zz = z + h * l.v;
      parts.push(`<path class="${l.hot ? 'w-hotline' : 'w-text'}" d="${poly([[x + w * l.from, y + d, zz], [x + w * l.to, y + d, zz]], false)}" />`);
    }
    // A safe's door and dial on the right face.
    if (o.door) {
      const i = o.door;
      parts.push(`<path class="w-door" d="${poly([[x + w, y + i, z + i], [x + w, y + d - i, z + i], [x + w, y + d - i, t - i], [x + w, y + i, t - i]])}" />`);
      const dc = [x + w, y + d / 2 - 0.15, z + h / 2];
      const ring = (r) => Array.from({ length: 37 }, (_, k) => {
        const a = (k / 36) * Math.PI * 2;
        return [dc[0], dc[1] + r * Math.cos(a), dc[2] + r * Math.sin(a)];
      });
      parts.push(`<path class="w-dial" d="${poly(ring(0.55))}" /><path class="w-mark" d="${poly(ring(0.32))}${poly([[dc[0], dc[1] + 0.85, dc[2]], [dc[0], dc[1] + 1.05, dc[2]]], false)}" />`);
    }
    add(o.depth ?? cx + cy + z * 3, `<g>${parts.join('')}</g>`);
    return { x, y, w, d, top: t, cx, cy };
  }

  /** A coin: a short cylinder; the top one of a stack can be the vermilion one. */
  function cylinder(cx, cy, z, r, h, o = {}) {
    const [bx, by] = P(cx, cy, z);
    const [, ty] = P(cx, cy, z + h);
    const rx = r * s * Math.SQRT2 * C30;
    const ry = r * s * Math.SQRT2 * 0.5;
    return `<path class="w-r" d="M${f(bx - rx)} ${f(ty)}L${f(bx - rx)} ${f(by)}A${f(rx)} ${f(ry)} 0 0 0 ${f(bx + rx)} ${f(by)}L${f(bx + rx)} ${f(ty)}Z" /><ellipse class="${o.hot ? 'w-hot' : 'w-t'}" cx="${f(bx)}" cy="${f(ty)}" rx="${f(rx)}" ry="${f(ry)}" />`;
  }

  function coins(cx, cy, z, n, o = {}) {
    const r = o.r ?? 0.62;
    const th = o.th ?? 0.2;
    let svg = '';
    for (let i = 0; i < n; i++) svg += cylinder(cx, cy, z + i * th, r, th, { hot: o.hot && i === n - 1 });
    add(cx + cy + z * 3, `<g>${svg}</g>`);
    return [cx, cy, z + n * th];
  }

  /** A hexagonal prism: a plate, a tile or a token. */
  function hex(u, m, z, r, h, o = {}) {
    const [cx, cy] = at(u, m);
    const rot = o.rot ?? 0;
    const v = Array.from({ length: 6 }, (_, i) => {
      const a = rot + (i * Math.PI) / 3;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
    let svg = '';
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3 + Math.PI / 6;
      if (Math.cos(a) + Math.sin(a) <= 1e-6) continue;
      const [p, q] = [v[i], v[(i + 1) % 6]];
      const cls = Math.cos(a) > Math.sin(a) ? 'w-r' : 'w-l';
      svg += `<path class="${cls}" d="${poly([[...p, z], [...q, z], [...q, z + h], [...p, z + h]])}" />`;
    }
    svg += `<path class="${o.hot ? 'w-hot' : 'w-t'}" d="${poly(v.map((p) => [...p, z + h]))}" />`;
    if (o.inner) svg += `<path class="${o.hot ? 'w-hotmark' : 'w-mark'}" d="${poly(v.map((p) => [cx + (p[0] - cx) * o.inner, cy + (p[1] - cy) * o.inner, z + h]))}" />`;
    add(o.depth ?? cx + cy + z * 3, `<g>${svg}</g>`);
    return { cx, cy, top: z + h };
  }

  /** A dashed hexagon on the floor with square handles at its corners, like a selection. */
  function outline(u, m, r, rot = 0) {
    const [cx, cy] = at(u, m);
    const v = Array.from({ length: 6 }, (_, i) => [cx + r * Math.cos(rot + (i * Math.PI) / 3), cy + r * Math.sin(rot + (i * Math.PI) / 3), 0]);
    const handles = v.map((p) => { const [a, b] = P(...p); return `<rect class="w-handle" x="${f(a - 2.5)}" y="${f(b - 2.5)}" width="5" height="5" />`; }).join('');
    floor.push(`<path class="w-dash" d="${poly(v)}" />${handles}`);
  }

  /** A dashed path that rises in an arc between two points, with a dot at each end. */
  function arc(a, b, lift, o = {}) {
    const ps = Array.from({ length: 49 }, (_, i) => {
      const t = i / 48;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + lift * Math.sin(Math.PI * t)];
    });
    const [ex, ey] = P(...b);
    const [sx, sy] = P(...a);
    over.push(`<path class="w-arc" d="${poly(ps, false)}" /><circle class="w-end" cx="${f(sx)}" cy="${f(sy)}" r="2.2" /><circle class="${o.hot ? 'w-end is-hot' : 'w-end'}" cx="${f(ex)}" cy="${f(ey)}" r="2.6" />`);
  }

  /** A straight dashed guide between two points. */
  const guide = (a, b) => over.push(`<path class="w-guide" d="${poly([a, b], false)}" />`);

  function svg() {
    // A floor of small dotted hexagons (side HR), laid out in world space so it lies flat in the
    // same projection as the objects. Each hexagon draws only its three far edges (the near three
    // belong to its neighbours), so every edge is drawn once and the dots stay even.
    const HR = 0.55;
    let hexes = '';
    for (let i = -80; i <= 80; i++) {
      for (let j = -80; j <= 80; j++) {
        const cx = i * 1.5 * HR;
        const cy = (j + (i & 1 ? 0.5 : 0)) * Math.sqrt(3) * HR;
        const [px, py] = P(cx, cy);
        if (px < -30 || px > W + 30 || py < -30 || py > H + 30) continue;
        hexes += poly(Array.from({ length: 4 }, (_, k) => [cx + HR * Math.cos((k * Math.PI) / 3), cy + HR * Math.sin((k * Math.PI) / 3), 0]), false);
      }
    }
    items.sort((p, q) => p.depth - q.depth);
    return [
      `<svg class="wire" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`,
      `<defs><radialGradient id="${id}-g" cx="0.5" cy="0.56" r="0.62"><stop offset="0.45" stop-color="#fff" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></radialGradient>`,
      `<mask id="${id}-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${id}-g)" /></mask></defs>`,
      `<g mask="url(#${id}-fade)"><path class="w-grid is-hex" d="${hexes}" /></g>`,
      floor.join(''),
      items.map((i) => i.svg).join(''),
      over.join(''),
      `</svg>`,
    ].join('');
  }

  return { at, box, coins, hex, outline, arc, guide, svg };
}

// 1. Recover: short-shipped crates, the printer that files the dispute, and the cash coming back.
function recover() {
  const sc = scene({ id: 'wr', W: 640, s: 22 });
  const crate = sc.box(-12, 1, 0, 2.6, 2.6, 2.2, { hatch: 0.32 });
  sc.box(-12.6, 4.6, 0, 1.9, 1.9, 1.5, { hatch: 0.32 });
  const top = sc.box(-11.8, 0.8, crate.top, 1.8, 1.8, 1.3, { slats: 3 });

  sc.outline(-1, 0.8, 3.3, Math.PI / 6);
  const body = sc.box(-1, 0.8, 0, 3.4, 3, 1.8, { slats: 2 });
  sc.box(-1.9, -0.6, body.top, 1.3, 1, 0.9);
  // The receipt, standing up out of the slot, its vermilion line marking the amount.
  const receipt = sc.box(-0.2, 1.2, body.top, 1.5, 0.05, 2.3, {
    depth: body.cx + body.cy + body.top * 3 + 1,
    faceLines: [
      { v: 0.88, from: 0.15, to: 0.75 }, { v: 0.76, from: 0.15, to: 0.55 }, { v: 0.64, from: 0.15, to: 0.85 },
      { v: 0.5, from: 0.15, to: 0.85, hot: true }, { v: 0.36, from: 0.15, to: 0.6 }, { v: 0.24, from: 0.15, to: 0.7 },
    ],
  });

  const plate = sc.hex(10.5, 0.8, 0, 2.7, 0.4, { inner: 0.86 });
  const [px, py] = [plate.cx, plate.cy];
  sc.coins(px - 1.1, py + 0.3, plate.top, 4);
  const tall = sc.coins(px + 0.2, py - 0.9, plate.top, 9, { hot: true });
  sc.coins(px + 0.6, py + 0.9, plate.top, 6);

  // A few loose hex tokens up front, tied in a row.
  const a = sc.hex(2.2, 6.2, 0, 0.5, 0.35, { rot: Math.PI / 6 });
  const b = sc.hex(3.8, 6.8, 0, 0.5, 0.35, { rot: Math.PI / 6 });
  const c = sc.hex(5.4, 6.2, 0, 0.5, 0.35, { rot: Math.PI / 6, hot: true });
  sc.guide([a.cx, a.cy, a.top], [b.cx, b.cy, b.top]);
  sc.guide([b.cx, b.cy, b.top], [c.cx, c.cy, c.top]);

  sc.arc([top.cx, top.cy, top.top], [receipt.cx, receipt.cy, receipt.top], 3.2);
  sc.arc([receipt.cx, receipt.cy, receipt.top], tall, 4, { hot: true });
  return sc.svg();
}

// 2. Match: the deduction on the floor, its promo agreement lifted over it, the shared line tied.
function match() {
  const sc = scene({ id: 'wm', W: 320, s: 21, oy: 352 * 0.6 });
  const doc = (u, m, z) =>
    sc.box(u, m, z, 4.2, 3, 0.12, {
      lines: [
        { v: 0.2, from: 0.1, to: 0.55 }, { v: 0.38, from: 0.1, to: 0.85 },
        { v: 0.56, from: 0.1, to: 0.7, hot: true }, { v: 0.74, from: 0.1, to: 0.8 },
      ],
    });
  const low = doc(-1.4, 1.6, 0);
  sc.outline(1.4, -0.8, 3.1);
  const high = doc(1.4, -0.8, 2.6);
  // Tie the two vermilion lines end to end.
  const end = (d, k) => [d.x + d.w * k, d.y + d.d * 0.56, d.top];
  sc.guide(end(low, 0.1), end(high, 0.1));
  sc.guide(end(low, 0.7), end(high, 0.7));

  sc.hex(5.2, 4.2, 0, 0.95, 0.5, { inner: 0.55, hot: true });
  sc.box(-5.6, 5.2, 0, 0.8, 0.8, 0.8);
  sc.box(-4.4, 6, 0, 0.8, 0.8, 0.8);
  return sc.svg();
}

// 3. Cash: the safe, and the cash it puts to work stacking up on hex tiles.
function cash() {
  const sc = scene({ id: 'wc', W: 320, s: 20, oy: 352 * 0.62 });
  sc.outline(-4, 0.8, 3.2, Math.PI / 6);
  const safe = sc.box(-4, 0.8, 0, 3, 3, 3.2, { door: 0.35 });
  const stacks = [
    [1.6, 3.2, 3],
    [4, 1.2, 6],
    [6.4, -0.8, 10],
  ];
  let last;
  stacks.forEach(([u, m, n], i) => {
    const tile = sc.hex(u, m, 0, 1.05, 0.3, { rot: Math.PI / 6 });
    last = sc.coins(tile.cx, tile.cy, tile.top, n, { hot: i === stacks.length - 1 });
  });
  sc.arc([safe.cx, safe.cy, safe.top], last, 3.4, { hot: true });
  return sc.svg();
}

const CELLS = [
  {
    wide: true,
    art: recover(),
    title: 'Recover every invalid deduction.',
    text: "AI agents dispute short pays, promo deductions and chargebacks with the backup attached, then follow each one until it's paid.",
  },
  {
    art: match(),
    title: 'Keep the books matched.',
    text: "Payments, remittances and invoices matched line by line, so the few that don't stand out with the reason.",
  },
  {
    art: cash(),
    title: 'Put the cash to work.',
    text: 'Recovered cash tracked to the dollar, and moved only when you approve.',
  },
];

const grid = [
  '        <ul class="sol-grid">',
  ...CELLS.map((c) => [
    `          <li class="sol-cell${c.wide ? ' sol-cell-wide' : ''}">`,
    `            <div class="sol-art" aria-hidden="true">`,
    `              ${c.art}`,
    `            </div>`,
    `            <h3>${c.title}</h3>`,
    `            <p>${c.text}</p>`,
    `          </li>`,
  ].join('\n')),
  '        </ul>',
].join('\n');

let html = fs.readFileSync(HTML, 'utf8');
const s = html.indexOf('        <ul class="sol-grid">');
const e = html.indexOf('        </ul>', s);
if (s < 0 || e < 0) throw new Error('No sol-grid in dark-grid.html');
html = html.slice(0, s) + grid + html.slice(e + '        </ul>'.length);
fs.writeFileSync(HTML, html);
console.log('Solutions panels written.');
