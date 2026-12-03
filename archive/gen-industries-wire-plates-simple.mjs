// Archived: the Industries cards in the plate style, the simple pass (one shop, five stacks, few objects, no labels).
// Draws the five Industries cards in dark-grid.html as simple isometric line drawings of the retail
// world (a shop, a truck, receipts, a carton, cash) on thin base plates over a dotted hexagon floor,
// the same kit as the Solutions panels (wire-scene.mjs) in its light dress (.wire.is-paper). Only
// the things that tell each card's story, one vermilion accent each:
// Cash back (the shop's cash coming back as stacks rising month by month), Ask (the question
// finding the one receipt that answers it), Portals (the shop and the distributor's truck feeding
// the day's deductions), Matched (the deduction over the delivery it is matched to) and Disputes
// (the disputes filed to the shop, the cash coming back).
// Run: node scripts/gen-industries-wire.mjs. It rewrites the <div class="bento"> block; the
// captions live here, in CARDS.
import fs from 'fs';
import { scene } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const H = 232;
const paper = { H, cls: 'is-paper', hr: 0.62 };
/** (x, y) on the floor to the (u, m) the kit places by. */
const um = (x, y) => [x - y, x + y];
/** A plain upright sheet, side-on; hot makes it the vermilion one. */
const sheet = (sc, x, y, hot = false) => sc.box(...um(x, y), 0, 0.06, 1.3, 1.5, { faces: hot ? { r: 'w-hot' } : {} });

// Cash back: the shop; the cash it returns, a stack every other month from March to November,
// rising along the plate, the record month in vermilion.
function cashBack() {
  const sc = scene({ id: 'bc', W: 860, s: 22, oy: H * 0.6, ...paper });
  const base = sc.plate(-8, 1, 0, 4.2, 3.8);
  const shop = sc.store(...um(base.cx, base.cy), base.top);
  const VALUES = [12.4, 18.6, 22.3, 30.4, 41.6];
  const chart = sc.plate(6, -0.5, 0, 8, 2.4);
  let first;
  VALUES.forEach((v, i) => {
    const top = sc.coins(chart.cx - 2.8 + i * 1.4, chart.cy, chart.top, Math.round(v / 2.6), {
      r: 0.5, th: 0.16, solid: true, hot: i === VALUES.length - 1, delay: 1,
    });
    first ??= top;
  });
  sc.arc([shop.cx, shop.cy, shop.top + 0.4], first, 2.4, { hot: true });
  return sc.svg();
}

// Ask: the question on its screen; the vermilion line runs from it to the one receipt, among the
// others, that answers it.
function ask() {
  const sc = scene({ id: 'ba', W: 420, s: 21, oy: H * 0.66, ...paper });
  const [zx, zy] = sc.at(2.4, 1.4);
  sc.zone(2.4, 1.4, 5.6, 4.4);
  sheet(sc, zx + 0.6, zy - 1.6);
  const receipt = sc.box(...um(zx, zy + 1), 0, 1.3, 0.05, 1.6, {
    faceLines: [{ v: 0.7, from: 0.15, to: 0.7 }, { v: 0.45, from: 0.15, to: 0.85, hot: true }],
  });
  const q = sc.box(-5.6, -1.2, 2.6, 2.4, 0.08, 1.4, {
    faceLines: [{ v: 0.62, from: 0.14, to: 0.8, hot: true }, { v: 0.36, from: 0.14, to: 0.55 }],
  });
  const from = [q.x + q.w * 0.9, q.y + q.d, q.top - 1.4 * 0.38];
  sc.arc(from, [receipt.cx, receipt.y + receipt.d, receipt.top], 1.4, { hot: true });
  return sc.svg();
}

// Portals: the shop and the distributor's truck, feeding the day's deductions collected inside a
// dashed box.
function portals() {
  const sc = scene({ id: 'bp', W: 420, s: 19, oy: H * 0.56, ...paper, hr: 0.66 });
  const shopBase = sc.plate(-6, -1.8, 0, 3.8, 3.4);
  const shop = sc.store(...um(shopBase.cx, shopBase.cy), shopBase.top);
  const van = sc.truck(-3.4, 5.8, 0);
  const base = sc.plate(5.6, 0.6, 0, 3.2, 3.2);
  let top;
  for (let k = 0; k < 3; k++) {
    top = sc.box(...um(base.cx, base.cy), base.top + k * 0.16, 2, 1.5, 0.16, {
      lines: k === 2 ? [{ v: 0.5, from: 0.15, to: 0.8, hot: true }] : [],
    });
  }
  sc.cage(...um(base.cx, base.cy), base.top, 2.6, 2.6, 2);
  sc.arc([shop.cx, shop.cy, shop.top + 0.4], [top.cx, top.cy, top.top], 2.4, { hot: true });
  sc.guide([van.x + van.w, van.cy, van.top], [base.x, base.cy + 0.6, base.top]);
  return sc.svg();
}

// Matched: the deduction on the upper plate, over the carton delivered on the lower one.
function matched() {
  const sc = scene({ id: 'bm', W: 420, s: 19, oy: H * 0.68, ...paper });
  const [u, m] = [0, 0.4];
  const low = sc.plate(u, m, 0, 3.6, 3.6);
  const crate = sc.box(u, m, low.top, 1.5, 1.5, 1.2, { faces: { t: 'w-hot' } });
  const z = 4;
  const high = sc.plate(u, m, z, 3.6, 3.6);
  const doc = sc.box(u, m, high.top, 2.4, 1.8, 0.06, {
    lines: [{ v: 0.35, from: 0.12, to: 0.6 }, { v: 0.62, from: 0.12, to: 0.8, hot: true }],
  });
  for (const [x, y] of [[low.x, low.y], [low.x + 3.6, low.y], [low.x + 3.6, low.y + 3.6], [low.x, low.y + 3.6]]) {
    sc.guide([x, y, low.top], [x, y, z]);
  }
  sc.dot([doc.x + doc.w * 0.8, doc.y + doc.d * 0.62, doc.top], true);
  sc.dot([crate.cx, crate.cy, crate.top], true);
  return sc.svg();
}

// Disputes: filed one after another to the shop, the latest in vermilion, and the cash coming back
// onto its stack.
function disputes() {
  const sc = scene({ id: 'bd', W: 420, s: 20, oy: H * 0.58, ...paper });
  const [x0, y0] = sc.at(-6.5, 0.5);
  [0, 1, 2].forEach((k) => sheet(sc, x0 + k * 1.2, y0, k === 2));
  const shop = sc.store(...um(x0 + 5.6, y0), 0);
  const tile = sc.plate(6.4, -3, 0, 2.2, 2.2);
  const cash = sc.coins(tile.cx, tile.cy, tile.top, 9, { r: 0.6, solid: true, hot: true, delay: 0.4 });
  sc.arc([shop.cx, shop.cy, shop.top + 0.4], cash, 2.2, { hot: true });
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
