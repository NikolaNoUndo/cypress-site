// Archived: the Industries cards on hexagonal plates, no words (Cash back as nine month stacks, Disputes as sheets to the shop).
// Draws the five Industries cards in dark-grid.html as isometric line drawings of the retail world
// (shops, a truck, records, a carton, cash) standing on hexagonal plates over a dotted hexagon
// floor, the same kit as the Solutions panels (wire-scene.mjs) in its light dress (.wire.is-paper).
// No words, one vermilion accent each, each filling its card:
// Cash back (a stack for each month, March to November, rising), Ask (the question and the one
// record, among the others, that answers it, lifted and selected), Portals (the retailers and the
// distributor feeding the block of the day's deductions), Matched (the deduction over the delivery
// it is matched to) and Disputes (the disputes filed one after another to the retailer, the cash
// coming back).
// Run: node scripts/gen-industries-wire.mjs. It rewrites the <div class="bento"> block; the
// captions live here, in CARDS.
import fs from 'fs';
import { scene } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const H = 232;
const paper = { H, cls: 'is-paper', hr: 0.62 };
/** (x, y) on the floor to the (u, m) the kit places by. */
const um = (x, y) => [x - y, x + y];
/** A record lying flat, its lines on top; hot makes one of them the vermilion line. */
const record = (sc, u, m, hot = false, z = 0) => sc.box(u, m, z, 2.4, 1.6, 0.06, {
  lines: [{ v: 0.3, from: 0.12, to: 0.6 }, { v: 0.55, from: 0.12, to: 0.85, hot }, { v: 0.78, from: 0.12, to: 0.7 }],
});
/** A hexagonal plate, drawn before whatever stands on it. */
const pad = (sc, u, m, z, r, h = 0.3, o = {}) => {
  const [cx, cy] = sc.at(u, m);
  return sc.hex(u, m, z, r, h, { depth: cx + cy + z * 3 - r * 1.5, ...o });
};

// Cash back: a hexagonal plate for every month from March to November, its stack as tall as what
// came back; November, the record, in vermilion.
function cashBack() {
  const sc = scene({ id: 'bc', W: 860, s: 20, oy: H * 0.66, ...paper });
  const VALUES = [12.4, 15.1, 18.6, 16.8, 22.3, 26, 30.4, 35.2, 41.6];
  VALUES.forEach((v, i) => {
    const tile = pad(sc, -21.4 + i * 5.35, i % 2 ? -1.6 : 1.2, 0, 1.7);
    sc.coins(tile.cx, tile.cy, tile.top, Math.round(v / 2.4), { r: 0.85, th: 0.2, solid: true, hot: i === VALUES.length - 1, delay: 1 });
  });
  return sc.svg();
}

// Ask: the question on its screen; the vermilion line runs from it to the one record that answers
// it, lifted onto its plate and selected, among the others on the floor.
function ask() {
  const sc = scene({ id: 'ba', W: 420, s: 20, oy: H * 0.62, ...paper });
  const q = sc.box(0.4, -3.4, 1.2, 6, 0.08, 1.4, {
    faceLines: [{ v: 0.66, from: 0.07, to: 0.72, hot: true }, { v: 0.36, from: 0.07, to: 0.46 }],
  });
  for (const [u, m] of [[-8.4, 0.4], [-4.6, 4.6], [8, 4.4], [9.6, -1.4]]) record(sc, u, m);
  sc.outline(2.4, 3.4, 2.5);
  const tile = pad(sc, 2.4, 3.4, 0, 1.9, 0.3);
  const hit = record(sc, 2.4, 3.4, true, tile.top);
  sc.arc([q.x + q.w * 0.75, q.y + q.d, q.top - 1.4], [hit.cx, hit.cy, hit.top], 0.6, { hot: true });
  return sc.svg();
}

// Portals: the retailers, each shop on its plate, and the distributor's truck, feeding the block
// of the day's deductions.
function portals() {
  const sc = scene({ id: 'bp', W: 420, s: 16, oy: H * 0.6, ...paper, hr: 0.66 });
  const block = sc.hex(6.4, 0.2, 0, 2.6, 1.3, { slats: 3, inner: 0.6, hot: true });
  const to = [block.cx, block.cy, block.top];
  for (const [u, m] of [[-5.6, -7.2], [-10.4, 0], [-6, 7]]) {
    const tile = pad(sc, u, m, 0, 2.3, 0.25);
    const b = sc.store(u, m, tile.top);
    sc.guide([b.x + b.w, b.cy, b.top * 0.6], to, { flow: true });
  }
  const van = sc.truck(1.8, 8.2, 0);
  // From the front the truck meets the block's near side, not its top through it.
  sc.guide([van.x + van.w, van.cy, van.top], [block.cx - 1.6, block.cy + 1.6, 0.7], { flow: true });
  return sc.svg();
}

// Matched: the deduction on the upper plate, over the carton delivered on the lower one, tied by
// the dashed lines from corner to corner; the truck that brought it alongside.
function matched() {
  const sc = scene({ id: 'bm', W: 420, s: 17, oy: H * 0.72, ...paper });
  const [u, m] = [1.6, 0];
  const R = 3;
  const low = pad(sc, u, m, 0, R);
  const crate = sc.box(...um(low.cx + 0.3, low.cy - 0.6), low.top, 1.8, 1.8, 1.3, { faces: { t: 'w-hot' } });
  const z = 4.6;
  const high = pad(sc, u, m, z, R);
  const doc = sc.box(...um(high.cx + 0.2, high.cy - 0.5), high.top, 3, 1.9, 0.06, {
    lines: [{ v: 0.3, from: 0.1, to: 0.6 }, { v: 0.55, from: 0.1, to: 0.85, hot: true }, { v: 0.78, from: 0.1, to: 0.7 }],
  });
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const [x, y] = [low.cx + R * Math.cos(a), low.cy + R * Math.sin(a)];
    sc.guide([x, y, low.top], [x, y, z]);
  }
  sc.dot([doc.x + doc.w * 0.85, doc.y + doc.d * 0.55, doc.top], true);
  sc.dot([crate.cx, crate.cy, crate.top], true);
  const van = sc.truck(-9, 3.6, 0);
  sc.guide([van.x + van.w, van.cy, van.top], [low.cx - R * 0.5, low.cy + R * 0.87, low.top]);
  record(sc, 10.2, -3.2);
  return sc.svg();
}

// Disputes: filed one after another to the retailer, the latest in vermilion, and the cash coming
// back onto its stack.
function disputes() {
  const sc = scene({ id: 'bd', W: 420, s: 19, oy: H * 0.62, ...paper });
  const tile = pad(sc, 0.6, 4.2, 0, 2.3, 0.25);
  const shop = sc.store(0.6, 4.2, tile.top);
  for (let k = 0; k < 6; k++) {
    const x = shop.x - 2.4 - (5 - k) * 1.6;
    sc.box(...um(x, shop.cy), 0, 0.06, 1.3, 1.5, { faces: k === 5 ? { r: 'w-hot' } : {} });
  }
  const bank = pad(sc, 8.4, -1.6, 0, 2);
  sc.coins(bank.cx - 0.6, bank.cy + 0.5, bank.top, 6, { r: 0.7, solid: true });
  const cash = sc.coins(bank.cx + 0.5, bank.cy - 0.5, bank.top, 11, { r: 0.7, solid: true, hot: true, delay: 0.4 });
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
