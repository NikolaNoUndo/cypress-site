// Archived: the Industries cards in the plate style, the detailed first pass (strip of shops, nine stacks, shelf and checkout in Ask, pallet and trucks).
// Draws the five Industries cards in dark-grid.html as isometric line drawings of the retail world
// (shops, a delivery truck, pallets, receipts) set on thin base plates over a dotted hexagon floor,
// the same kit as the Solutions panels (wire-scene.mjs) in its light dress (.wire.is-paper):
// Cash back (the retailers' cash coming back as stacks rising month by month), Ask (the question
// on its screen finding the one receipt that answers it), Portals (the shops and the distributor's
// truck feeding the day's deductions), Matched (the deduction over the delivery it is matched to)
// and Disputes (the disputes filed one after another to the shop, the cash coming back).
// Run: node scripts/gen-industries-wire.mjs. It rewrites the <div class="bento"> block; the
// captions live here, in CARDS.
import fs from 'fs';
import { scene } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const H = 232;
const paper = { H, cls: 'is-paper', hr: 0.62 };
/** (x, y) on the floor to the (u, m) the kit places by. */
const um = (x, y) => [x - y, x + y];

// Cash back: the retailers on their plate; the cash they return, one stack per month from March to
// November rising along the other plate, the record month in vermilion, a dashed line over the tops.
function cashBack() {
  const sc = scene({ id: 'bc', W: 860, s: 17, oy: H * 0.6, ...paper });
  const shops = sc.plate(-11, 1, 0, 8, 2.8);
  let mid;
  [-2.6, 0, 2.6].forEach((dx) => {
    const st = sc.store(...um(shops.cx + dx, shops.cy), shops.top);
    if (!dx) mid = st;
  });
  const VALUES = [12.4, 15.1, 18.6, 16.8, 22.3, 26, 30.4, 35.2, 41.6];
  const chart = sc.plate(6, -0.5, 0, 11.6, 2.4);
  let first;
  VALUES.forEach((v, i) => {
    const top = sc.coins(chart.cx - 4.8 + i * 1.2, chart.cy, chart.top, Math.round(v / 2.6), {
      r: 0.44, th: 0.16, hot: i === VALUES.length - 1, delay: 1,
    });
    first ??= top;
  });
  sc.arc([mid.cx, mid.cy, mid.top + 0.6], first, 2.4, { hot: true });
  return sc.svg();
}

// Ask: the question on its screen; dashed lines run from it to the store, and the vermilion one to
// the receipt that answers it, under the magnifier.
function ask() {
  const sc = scene({ id: 'ba', W: 420, s: 17, oy: H * 0.6, ...paper });
  const [zx, zy] = sc.at(2.2, 1.6);
  sc.zone(2.2, 1.6, 7, 5.6);
  const shelf = sc.shelf(...um(zx - 1.4, zy - 1.5), { w: 2.4, d: 0.8, h: 1.6 });
  const till = sc.checkout(...um(zx + 1.6, zy - 1.4), { w: 2.2, d: 1 });
  const receipt = sc.box(...um(zx + 0.2, zy + 1.6), 0, 1.3, 0.05, 1.6, {
    faceLines: [
      { v: 0.82, from: 0.15, to: 0.7 }, { v: 0.64, from: 0.15, to: 0.85, hot: true },
      { v: 0.46, from: 0.15, to: 0.6 }, { v: 0.28, from: 0.15, to: 0.75 },
    ],
  });
  sc.magnifier(...um(zx + 2.8, zy + 2.2), { z: 1.9, r: 0.55 });
  const q = sc.box(-5.8, -1.2, 2.6, 2.6, 0.08, 1.6, {
    screen: 0.1,
    faceLines: [{ v: 0.74, from: 0.14, to: 0.62 }, { v: 0.5, from: 0.14, to: 0.82, hot: true }, { v: 0.26, from: 0.14, to: 0.5 }],
  });
  const on = (v) => [q.x + q.w * 0.9, q.y + q.d, q.top - 1.6 + 1.6 * v];
  sc.guide(on(0.74), [shelf.cx, shelf.cy, shelf.top]);
  sc.guide(on(0.26), [till.cx, till.cy, till.top]);
  sc.guide(on(0.5), [receipt.cx, receipt.y + receipt.d, receipt.top - 0.6]);
  sc.dot(on(0.74));
  sc.dot(on(0.26));
  sc.dot(on(0.5), true);
  return sc.svg();
}

// Portals: the shops on their plate and the distributor's truck, feeding the day's deductions,
// collected in a pile inside a dashed box.
function portals() {
  const sc = scene({ id: 'bp', W: 420, s: 15, oy: H * 0.6, ...paper, hr: 0.66 });
  const shops = sc.plate(-6.5, -1.6, 0, 5.6, 2.6);
  const a = sc.store(...um(shops.cx - 1.35, shops.cy), shops.top, { w: 2.2 });
  sc.store(...um(shops.cx + 1.35, shops.cy), shops.top, { w: 2.2 });
  const van = sc.truck(-3.2, 7, 0);
  const base = sc.plate(6, 0.6, 0, 3.4, 3.4);
  let top;
  for (let k = 0; k < 6; k++) {
    top = sc.box(...um(base.cx, base.cy), base.top + k * 0.14, 2, 1.5, 0.14, {
      lines: k === 5 ? [{ v: 0.3, from: 0.12, to: 0.6 }, { v: 0.55, from: 0.12, to: 0.85, hot: true }, { v: 0.78, from: 0.12, to: 0.7 }] : [],
    });
  }
  sc.cage(...um(base.cx, base.cy), base.top, 2.7, 2.7, 2.2);
  sc.arc([a.cx, a.cy, a.top + 0.6], [top.cx, top.cy, top.top], 2.4, { hot: true });
  sc.guide([van.x + van.w, van.cy, van.top], [base.x, base.cy + 0.6, base.top]);
  return sc.svg();
}

// Matched: the deduction on the upper plate, over the delivery it is matched to on the lower one,
// the truck that brought it alongside.
function matched() {
  const sc = scene({ id: 'bm', W: 420, s: 15, oy: H * 0.66, ...paper });
  const [u, m] = [2.6, 0.4];
  const low = sc.plate(u, m, 0, 4, 4);
  const crate = sc.pallet(u, m, low.top, { hot: true });
  const z = 4.6;
  const high = sc.plate(u, m, z, 4, 4);
  const doc = sc.box(u, m, high.top, 2.8, 2, 0.06, {
    lines: [
      { v: 0.25, from: 0.1, to: 0.55 }, { v: 0.45, from: 0.1, to: 0.85 },
      { v: 0.65, from: 0.1, to: 0.72, hot: true }, { v: 0.85, from: 0.1, to: 0.8 },
    ],
  });
  for (const [x, y] of [[low.x, low.y], [low.x + 4, low.y], [low.x + 4, low.y + 4], [low.x, low.y + 4]]) {
    sc.guide([x, y, low.top], [x, y, z]);
  }
  sc.dot([doc.x + doc.w * 0.72, doc.y + doc.d * 0.65, doc.top], true);
  sc.dot([crate.cx, crate.cy, crate.top], true);
  const van = sc.truck(-6.4, 1.2, 0);
  sc.guide([van.x + van.w, van.cy, van.top], [low.x, low.cy, low.top]);
  return sc.svg();
}

// Disputes: filed one after another from the tray to the shop, the latest in vermilion, and the cash
// coming back onto its stack.
function disputes() {
  const sc = scene({ id: 'bd', W: 420, s: 15, oy: H * 0.58, ...paper });
  const tray = sc.plate(-9, -1.8, 0, 2.4, 2.4);
  for (let k = 0; k < 4; k++) sc.box(...um(tray.cx, tray.cy), tray.top + k * 0.14, 1.7, 1.3, 0.14);
  const sheet = (k, hot) => sc.box(...um(tray.cx + 2.3 + k * 1.15, tray.cy), 0, 0.06, 1.3, 1.5, {
    faces: hot ? { r: 'w-hot' } : {},
    rlines: hot ? [] : [{ v: 0.8, from: 0.15, to: 0.7 }, { v: 0.6, from: 0.15, to: 0.85 }, { v: 0.4, from: 0.15, to: 0.6 }],
  });
  [0, 1, 2].forEach((k) => sheet(k, false));
  sheet(3, true);
  const shop = sc.store(...um(tray.cx + 8.6, tray.cy), 0, { w: 2.2, d: 1.8 });
  const tile = sc.plate(7, -4, 0, 2.6, 2.6);
  sc.coins(tile.cx - 0.5, tile.cy + 0.4, tile.top, 5);
  const tall = sc.coins(tile.cx + 0.45, tile.cy - 0.45, tile.top, 9, { hot: true, delay: 0.4 });
  sc.arc([shop.cx, shop.cy, shop.top + 0.6], tall, 2.2, { hot: true });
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
