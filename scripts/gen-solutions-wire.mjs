// Draws the three Solutions panels in dark-grid.html as isometric wireframe objects on a fading floor
// of hexagons: Recover (hexagonal crates, a receipt printer, coin stacks on a hex plate), Match (a deduction and its
// promo agreement, the shared line tied between them) and Cash (a safe, and coin stacks growing on hex
// tiles). Run: node scripts/gen-solutions-wire.mjs. It rewrites the <ul class="sol-grid"> block in
// dark-grid.html; the captions live here, in CELLS. Colours and motion are the .wire rules in
// src/sections.css.
import fs from 'fs';
import { scene, f } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
// 1. Recover: short-shipped crates, the printer that files the dispute, and the cash coming back.
function recover() {
  const sc = scene({ id: 'wr', W: 640, s: 22 });
  const crates = { obj: 'crates', act: true };
  const crate = sc.hex(-12, 1, 0, 1.55, 2.2, { ribs: 5, ...crates });
  sc.hex(-12.8, 4.9, 0, 1.1, 1.5, { ribs: 4, ...crates });
  const top = sc.hex(-11.8, 0.8, crate.top, 1.05, 1.3, { slats: 3, cls: 'w-lid', ...crates });

  sc.outline(-1, 0.8, 3.3);
  const printer = { obj: 'printer', act: true };
  const body = sc.hex(-1, 0.8, 0, 2.1, 1.8, { slats: 2, ...printer });
  sc.hex(-1.7, -0.4, body.top, 0.55, 0.9, printer);
  // The receipt, standing up out of the slot, its vermilion line marking the amount.
  const receipt = sc.box(-0.2, 1.2, body.top, 1.5, 0.05, 2.3, {
    ...printer,
    print: true,
    depth: body.cx + body.cy + body.top * 3 + 1,
    faceLines: [
      { v: 0.88, from: 0.15, to: 0.75 }, { v: 0.76, from: 0.15, to: 0.55 }, { v: 0.64, from: 0.15, to: 0.85 },
      { v: 0.5, from: 0.15, to: 0.85, hot: true }, { v: 0.36, from: 0.15, to: 0.6 }, { v: 0.24, from: 0.15, to: 0.7 },
    ],
  });


  const cash = { obj: 'cash', act: true };
  const plate = sc.hex(10.5, 0.8, 0, 2.7, 0.4, { inner: 0.86, ...cash });
  const [px, py] = [plate.cx, plate.cy];
  sc.coins(px - 1.1, py + 0.3, plate.top, 4, cash);
  const tall = sc.coins(px + 0.2, py - 0.9, plate.top, 9, { hot: true, delay: 0.6, ...cash });
  sc.coins(px + 0.6, py + 0.9, plate.top, 6, cash);

  // A few loose hex tokens up front, tied in a row; vermilion passes along them.
  const queue = { obj: 'queue' };
  const a = sc.hex(2.2, 6.2, 0, 0.5, 0.35, { seq: 0, ...queue });
  const b = sc.hex(3.8, 6.8, 0, 0.5, 0.35, { seq: 1, ...queue });
  const c = sc.hex(5.4, 6.2, 0, 0.5, 0.35, { seq: 2, last: true, ...queue });
  sc.guide([a.cx, a.cy, a.top], [b.cx, b.cy, b.top]);
  sc.guide([b.cx, b.cy, b.top], [c.cx, c.cy, c.top]);

  // Lift the crate lid and the shortage goes to the printer; it prints the dispute, and the cash comes back.
  sc.arc([top.cx, top.cy, top.top], [receipt.cx, receipt.cy, receipt.top], 3.2, { from: 'crates', to: 'printer' });
  sc.arc([receipt.cx, receipt.cy, receipt.top], tall, 4, { hot: true, from: 'printer', to: 'cash', delay: 1.1 });
  return sc.svg();
}

// 2. Match: the deduction on the floor, its promo agreement lifted over it, the shared line tied.
function match() {
  const sc = scene({ id: 'wm', W: 320, s: 21, oy: 352 * 0.6 });
  const doc = (u, m, z, o = {}) =>
    sc.box(u, m, z, 4.2, 3, 0.12, {
      obj: 'docs',
      ...o,
      lines: [
        { v: 0.2, from: 0.1, to: 0.55 }, { v: 0.38, from: 0.1, to: 0.85 },
        { v: 0.56, from: 0.1, to: 0.7, hot: true }, { v: 0.74, from: 0.1, to: 0.8 },
      ],
    });
  const low = doc(-1.4, 1.6, 0);
  sc.outline(1.4, -0.8, 3.1);
  // The agreement can be grabbed and dragged down to lie on the deduction (.w-agreement), lines on lines.
  const [lc, hc] = [sc.at(-1.4, 1.6), sc.at(1.4, -0.8)];
  const [ax, ay] = sc.P(lc[0], lc[1], 0.12);
  const [bx, by] = sc.P(hc[0], hc[1], 2.6);
  const high = doc(1.4, -0.8, 2.6, { cls: 'w-agreement', style: `--dx:${f(ax - bx)}px;--dy:${f(ay - by)}px` });
  // Tie the two vermilion lines end to end.
  const end = (d, k) => [d.x + d.w * k, d.y + d.d * 0.56, d.top];
  sc.guide(end(low, 0.1), end(high, 0.1), { flow: true });
  sc.guide(end(low, 0.7), end(high, 0.7), { flow: true });

  const stamp = sc.hex(5.2, 4.2, 0, 0.95, 0.5, { inner: 0.55, hot: true, obj: 'stamp', cls: 'w-stamp' });
  const open = sc.hex(-5.6, 5.2, 0, 0.55, 0.7, { obj: 'open' });
  sc.hex(-4.2, 6.1, 0, 0.55, 0.7, { obj: 'open' });
  return sc.svg();
}

// 3. Cash: the safe, and the cash it puts to work stacking up on hex tiles.
function cash() {
  const sc = scene({ id: 'wc', W: 320, s: 20, oy: 352 * 0.62 });
  sc.outline(-4, 0.8, 3.2);
  const safe = sc.box(-4, 0.8, 0, 3, 3, 3.2, { door: 0.35, obj: 'safe', act: true });
  const stacks = [
    [1.6, 3.2, 3],
    [4, 1.2, 6],
    [6.4, -0.8, 10],
  ];
  let last;
  stacks.forEach(([u, m, n], i) => {
    const obj = `stack-${i}`;
    const tile = sc.hex(u, m, 0, 1.05, 0.3, { obj });
    last = sc.coins(tile.cx, tile.cy, tile.top, n, { hot: i === stacks.length - 1, delay: 1.8, obj });
  });
  sc.arc([safe.cx, safe.cy, safe.top], last, 3.4, { hot: true, from: 'safe', to: 'stack-2' });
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
