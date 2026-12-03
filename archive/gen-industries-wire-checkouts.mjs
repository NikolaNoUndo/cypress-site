// Archived: the Industries cards with checkouts, shelves and hex tiles (before the plate style).
// Draws the five Industries cards in dark-grid.html as isometric wireframe objects on a dotted hexagon
// floor, the same kit as the Solutions panels (wire-scene.mjs) in its light dress (.wire.is-paper):
// Cash back (coin stacks rising month by month on hex tiles), Ask (the question asked on a laptop,
// the records on the floor, and the one record that answers it), Portals (the retailers, drawn as
// store checkouts and shelves, feeding one block of deductions), Matched (a deduction tied to its
// proof of delivery, stamped) and Disputes (filed disputes in their tray, the cash coming back). Run: node scripts/gen-industries-wire.mjs. It
// rewrites the <div class="bento"> block; the captions live here, in CARDS.
import fs from 'fs';
import { scene } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const H = 232;
const paper = { H, cls: 'is-paper', hr: 0.62 };
/** (x, y) on the floor to the (u, m) the kit places by. */
const um = (x, y) => [x - y, x + y];

// Cash back: one stack per month from March to November, the record month in vermilion, a dashed
// line over their tops.
function cashBack() {
  const sc = scene({ id: 'bc', W: 860, s: 20, oy: H * 0.68, ...paper });
  const VALUES = [12.4, 15.1, 18.6, 16.8, 22.3, 26, 30.4, 35.2, 41.6];
  let prev;
  VALUES.forEach((v, i) => {
    const tile = sc.hex(-18.4 + i * 4.6, i % 2 ? -1 : 0.6, 0, 1.25, 0.3);
    const last = i === VALUES.length - 1;
    const top = sc.coins(tile.cx, tile.cy, tile.top, Math.round(v / 3), { r: 0.8, th: 0.22, hot: last, delay: 1 });
    if (prev) sc.guide(prev, top);
    prev = top;
  });
  return sc.svg();
}

// Ask: the question is typed on the laptop; it finds, among the records on the floor, the one that
// answers it, lifted and selected.
function ask() {
  const sc = scene({ id: 'ba', W: 420, s: 19, oy: H * 0.6, ...paper });
  const doc = (u, m, z, hot = false) =>
    sc.box(u, m, z, 2.6, 1.8, 0.1, {
      lines: [{ v: 0.25, from: 0.12, to: 0.6 }, { v: 0.5, from: 0.12, to: 0.85, hot }, { v: 0.75, from: 0.12, to: 0.7 }],
    });
  doc(-2.5, -4.8, 0);
  doc(2.5, 4.6, 0);
  doc(7.5, -4.5, 0);
  doc(9.5, 2.5, 0);
  sc.outline(3.5, -0.2, 2.2);
  const answer = doc(3.5, -0.2, 1.1, true);
  const q = sc.laptop(-8.2, 0.6, {
    lines: [{ v: 0.74, from: 0.14, to: 0.7 }, { v: 0.54, from: 0.14, to: 0.86, hot: true }, { v: 0.34, from: 0.14, to: 0.5 }],
  });
  sc.arc([q.cx, q.cy, q.top], [answer.cx, answer.cy, answer.top], 2.2, { hot: true });
  return sc.svg();
}

// Portals: the retailers, checkouts and shelves, each feeding the one block of the day's deductions.
function portals() {
  const sc = scene({ id: 'bp', W: 420, s: 18, oy: H * 0.56, ...paper, hr: 0.66 });
  const block = sc.hex(0, 0, 0, 1.7, 1.5, { slats: 3, inner: 0.6, hot: true });
  const SHOPS = [
    [-10, -1, 'checkout'], [-5.5, -6.8, 'shelf'], [5.5, -6.8, 'shelf'], [10, -1, 'checkout'], [0.6, 7.6, 'checkout'],
  ];
  for (const [u, m, kind] of SHOPS) {
    const p = kind === 'shelf' ? sc.shelf(u, m) : sc.checkout(u, m);
    // The ones behind feed the top; the one in front meets the block's near side, not through it.
    let to = [block.cx, block.cy, block.top];
    if (m > 0) {
      const [dx, dy] = [p.cx - block.cx, p.cy - block.cy];
      const k = (1.7 * Math.cos(Math.PI / 6)) / Math.hypot(dx, dy);
      to = [block.cx + dx * k, block.cy + dy * k, 0.8];
    }
    sc.guide([p.cx, p.cy, p.top], to, { flow: true });
  }
  return sc.svg();
}

// Matched: the deduction and its proof of delivery side by side, the matching lines tied, stamped.
function matched() {
  const sc = scene({ id: 'bm', W: 420, s: 19, oy: H * 0.56, ...paper });
  const lines = [
    { v: 0.22, from: 0.1, to: 0.55 }, { v: 0.4, from: 0.1, to: 0.85 },
    { v: 0.58, from: 0.1, to: 0.72, hot: true }, { v: 0.76, from: 0.1, to: 0.8 },
  ];
  const ded = sc.box(-4.2, 0.2, 0, 3.4, 2.6, 0.1, { lines });
  const pod = sc.box(4.2, 0.2, 0, 3.4, 2.6, 0.1, { lines });
  const on = (d, k) => [d.x + d.w * k, d.y + d.d * 0.58, d.top];
  sc.arc(on(ded, 0.72), on(pod, 0.1), 1.8, { hot: true });
  sc.hex(0.4, 4.6, 0, 0.85, 0.45, { inner: 0.55, hot: true });
  return sc.svg();
}

// Disputes: the filed disputes standing in their tray, and the cash coming back onto its stack.
function disputes() {
  const sc = scene({ id: 'bd', W: 420, s: 19, oy: H * 0.64, ...paper });
  const tray = sc.box(-4.6, 0.4, 0, 3, 3, 0.45);
  let front;
  [-0.85, 0, 0.85].forEach((dy, k) => {
    const [u, m] = um(tray.cx, tray.cy + dy);
    front = sc.box(u, m, tray.top, 2.2, 0.05, 1.7, {
      faceLines: [
        { v: 0.82, from: 0.15, to: 0.7 }, { v: 0.64, from: 0.15, to: 0.85, hot: k === 1 },
        { v: 0.46, from: 0.15, to: 0.6 }, { v: 0.28, from: 0.15, to: 0.75 },
      ],
    });
  });
  const tile = sc.hex(4.6, 0.6, 0, 1.4, 0.3);
  sc.coins(tile.cx - 0.5, tile.cy + 0.4, tile.top, 5);
  const tall = sc.coins(tile.cx + 0.4, tile.cy - 0.45, tile.top, 9, { hot: true, delay: 0.4 });
  sc.arc([front.cx, front.cy, front.top], tall, 2.4, { hot: true });
  return sc.svg();
}

const CARDS = [
  { wide: true, art: cashBack(), title: 'Cash back, month after month', text: 'What came back each month, from $12,400 in March to $41,600 in November.' },
  { art: ask(), title: "Ask, don't dig", text: 'Ask why a customer short-paid and get the answer with the documents behind it.' },
  { art: portals(), title: 'Deductions pulled from retailer portals', text: 'Walmart, Kroger, Target and your distributors, collected every day.' },
  { art: matched(), title: 'Each line matched to its document', text: 'Every deduction tied to the invoice, PO or proof of delivery behind it.' },
  { art: disputes(), title: 'Disputes filed, cash returned', text: 'Cypress files the dispute with the proof attached, and the money comes back.' },
];

const bento = [
  '      <div class="bento" data-reveal>',
  CARDS.map((c) => [
    `        <article class="bento-card${c.wide ? ' bento-wide' : ''}">`,
    `          <div class="bento-art bento-art-wire" aria-hidden="true">`,
    `            ${c.art}`,
    `          </div>`,
    `          <div class="bento-copy">`,
    `            <h3>${c.title}</h3>`,
    `            <p>${c.text}</p>`,
    `          </div>`,
    `        </article>`,
  ].join('\n')).join('\n\n'),
  '      </div>',
].join('\n');

let html = fs.readFileSync(HTML, 'utf8');
const s = html.indexOf('      <div class="bento" data-reveal>');
const e = html.indexOf('\n    </section>', s);
if (s < 0 || e < 0) throw new Error('No bento in dark-grid.html');
html = html.slice(0, s) + bento + html.slice(e);
fs.writeFileSync(HTML, html);
console.log('Industries cards written.');
