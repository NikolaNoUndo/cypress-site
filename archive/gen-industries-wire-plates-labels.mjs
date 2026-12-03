// Archived: the Industries cards in the plate style, filled to the edges with labels in the drawing's planes.
// Draws the five Industries cards in dark-grid.html as isometric line drawings of the retail world
// (shops, a truck, receipts, cartons, cash) on thin base plates over a dotted hexagon floor, the
// same kit as the Solutions panels (wire-scene.mjs) in its light dress (.wire.is-paper). Each fills
// its card and runs off its edges, with small labels set in the drawing's planes, one vermilion
// accent each: Cash back (a stack for each month, March to November), Ask (the question and the
// one record, among the others, that answers it), Portals (the retailers and the distributor
// feeding the day's deductions), Matched (the deduction over the delivery it is matched to) and
// Disputes (the disputes filed one after another to the retailer, the cash coming back).
// Run: node scripts/gen-industries-wire.mjs. It rewrites the <div class="bento"> block; the
// captions live here, in CARDS.
import fs from 'fs';
import { scene } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const H = 232;
const paper = { H, cls: 'is-paper', hr: 0.62 };
/** (x, y) on the floor to the (u, m) the kit places by. */
const um = (x, y) => [x - y, x + y];
/** A record lying on the floor, its lines on top; hot makes one of them the vermilion line. */
const record = (sc, u, m, hot = false, z = 0) => sc.box(u, m, z, 2.4, 1.6, 0.06, {
  lines: [{ v: 0.3, from: 0.12, to: 0.6 }, { v: 0.55, from: 0.12, to: 0.85, hot }, { v: 0.78, from: 0.12, to: 0.7 }],
});
/** A name on a shop's roof. */
const roof = (sc, b, text) => sc.label([b.x + 0.35, b.y + b.d - 0.45, b.top], text, { size: 10, depth: b.cx + b.cy + 0.05 });
/** A label on the floor just in front of a box or plate. */
const below = (sc, b, text, o = {}) => sc.label([b.x, b.y + b.d + (o.gap ?? 0.55), o.z ?? 0], text, o);

// Cash back: a plate for every month from March to November, its stack as tall as what came back,
// the month and the amount on the floor in front; November, the record, in vermilion.
function cashBack() {
  const sc = scene({ id: 'bc', W: 860, s: 20, oy: H * 0.66, ...paper });
  const MONTHS = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const VALUES = [12.4, 15.1, 18.6, 16.8, 22.3, 26, 30.4, 35.2, 41.6];
  VALUES.forEach((v, i) => {
    const hot = i === VALUES.length - 1;
    const tile = sc.plate(-21.4 + i * 5.35, i % 2 ? -1.6 : 1.2, 0, 2.8, 2.8);
    sc.coins(tile.cx, tile.cy, tile.top, Math.round(v / 2.4), { r: 0.85, th: 0.2, solid: true, hot, delay: 1 });
    below(sc, tile, `${MONTHS[i]}  $${v.toFixed(1)}k`, { hot, size: 11 });
  });
  return sc.svg();
}

// Ask: the question on its screen; the vermilion line runs from it to the one record, among the
// invoices, orders and delivery proofs on the floor, that answers it.
function ask() {
  const sc = scene({ id: 'ba', W: 420, s: 20, oy: H * 0.62, ...paper });
  const q = sc.box(1, -4.2, 1.4, 8, 0.08, 1.4, {});
  sc.label([q.x + 0.5, q.y + q.d, q.top - 0.85], 'Why did Kroger short-pay?', { plane: 'left', size: 11, depth: q.cx + q.cy + 1.4 * 3 + 0.1 });
  const RECS = [[-8.4, 0.4, 'INV-4470'], [-4.6, 4.6, 'PO-2290'], [2.4, 3.4, 'POD-118', true], [8, 4.4, 'BOL-0912'], [9.6, -1.4, 'CR-031']];
  let hit;
  for (const [u, m, name, hot] of RECS) {
    const r = record(sc, u, m, hot);
    below(sc, r, name, { hot, gap: 0.45 });
    if (hot) hit = r;
  }
  sc.arc([q.x + q.w * 0.75, q.y + q.d, q.top - 1.4], [hit.cx, hit.cy, hit.top], 0.6, { hot: true });
  return sc.svg();
}

// Portals: the retailers and the distributor's truck, each feeding the day's deductions, collected
// in a pile inside the dashed box.
function portals() {
  const sc = scene({ id: 'bp', W: 420, s: 16, oy: H * 0.6, ...paper, hr: 0.66 });
  const box = sc.at(5.4, 0.6);
  const base = sc.plate(5.4, 0.6, 0, 4.6, 4.6);
  let top;
  for (let k = 0; k < 5; k++) {
    top = sc.box(5.4, 0.6, base.top + k * 0.16, 2.8, 2, 0.16, {
      lines: k === 4 ? [{ v: 0.3, from: 0.12, to: 0.6 }, { v: 0.55, from: 0.12, to: 0.85, hot: true }, { v: 0.78, from: 0.12, to: 0.7 }] : [],
    });
  }
  sc.cage(5.4, 0.6, base.top, 3.8, 3.8, 2.8);
  below(sc, base, '312 deductions today', { gap: 0.5, hot: true });
  const SHOPS = [[-7.6, -6.4, 'Walmart'], [-10.6, -0.2, 'Kroger'], [-8.2, 5.8, 'Target']];
  for (const [u, m, name] of SHOPS) {
    const b = sc.store(u, m, 0);
    roof(sc, b, name);
    sc.guide([b.x + b.w, b.cy, b.top * 0.6], [base.x, box[1], base.top + 1.2], { flow: true });
  }
  const van = sc.truck(-0.6, 7.6, 0);
  below(sc, van, 'Distributor', { gap: 0.5 });
  sc.guide([van.x + van.w, van.cy, van.top], [base.x + 2.3, base.y + base.d, base.top + 1.2], { flow: true });
  return sc.svg();
}

// Matched: the deduction on the upper plate, over the carton delivered on the lower one; the
// proof found, the two tied with the vermilion line.
function matched() {
  const sc = scene({ id: 'bm', W: 420, s: 17, oy: H * 0.74, ...paper });
  const [u, m] = [1.6, 0];
  const low = sc.plate(u, m, 0, 5, 5);
  const crate = sc.box(...um(low.cx + 0.3, low.cy - 0.9), low.top, 1.8, 1.8, 1.3, { faces: { t: 'w-hot' } });
  below(sc, low, 'POD-118', { z: low.top, gap: -0.55, over: true, size: 10 });
  const z = 4.6;
  const high = sc.plate(u, m, z, 5, 5);
  const doc = sc.box(...um(high.cx + 0.3, high.cy - 1), high.top, 3, 1.8, 0.06, {
    lines: [{ v: 0.3, from: 0.1, to: 0.6 }, { v: 0.55, from: 0.1, to: 0.85, hot: true }, { v: 0.78, from: 0.1, to: 0.7 }],
  });
  below(sc, high, '#4471  $1,240', { z: high.top, gap: -0.55, over: true, size: 10 });
  for (const [x, y] of [[low.x, low.y], [low.x + 5, low.y], [low.x + 5, low.y + 5], [low.x, low.y + 5]]) {
    sc.guide([x, y, low.top], [x, y, z]);
  }
  const a = [doc.x + doc.w * 0.85, doc.y + doc.d * 0.55, doc.top];
  const b = [crate.cx, crate.cy, crate.top];
  sc.dot(a, true);
  sc.dot(b, true);
  const van = sc.truck(-9, 3.6, 0);
  sc.guide([van.x + van.w, van.cy, van.top], [low.x, low.cy, low.top]);
  [[-9.6, -4.4, 'INV-4471'], [10.2, -3.2, 'PO-2290']].forEach(([ru, rm, name]) => {
    const r = record(sc, ru, rm);
    below(sc, r, name, { gap: 0.45 });
  });
  return sc.svg();
}

// Disputes: filed one after another to the retailer, the latest in vermilion, and the cash coming
// back onto its stack.
function disputes() {
  const sc = scene({ id: 'bd', W: 420, s: 19, oy: H * 0.62, ...paper });
  const shop = sc.store(0.6, 4.2, 0);
  roof(sc, shop, 'Kroger');
  const y0 = shop.cy;
  for (let k = 0; k < 6; k++) {
    const hot = k === 5;
    const x = shop.x - 1.8 - (5 - k) * 1.6;
    const sh = sc.box(...um(x, y0), 0, 0.06, 1.3, 1.5, { faces: hot ? { r: 'w-hot' } : {} });
    sc.label([sh.x - 0.5, sh.y + sh.d + 0.55, 0], `#${417 + k}`, { size: 9, hot });
  }
  const tile = sc.plate(8.4, -1.6, 0, 3.2, 3.2);
  sc.coins(tile.cx - 0.6, tile.cy + 0.5, tile.top, 6, { r: 0.7, solid: true });
  const cash = sc.coins(tile.cx + 0.5, tile.cy - 0.5, tile.top, 11, { r: 0.7, solid: true, hot: true, delay: 0.4 });
  below(sc, tile, '+$3,120 back', { hot: true });
  sc.arc([shop.cx, shop.cy, shop.top + 0.4], cash, 2.4, { hot: true });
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
