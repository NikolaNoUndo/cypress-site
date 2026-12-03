// Draws the Industries cards in dark-grid.html as isometric line drawings of the retail world
// (shops, a truck, records, a carton, cash) on a dotted hexagon floor, the same kit as the Solutions
// panels (wire-scene.mjs) in its light dress (.wire.is-paper). No words, one vermilion accent each:
// Cash back (the cash running from the shop along a dotted route into the wallet, a coin after
// another, on a loop), Ask (the question and the one record, among the others, that answers it,
// lifted and selected), Portals (the retailers and the distributor feeding the block of the day's
// deductions) and Matched (the deduction over the delivery it is matched to). Disputes is the
// isometric list, kept as markup here and played by src/bento-stories.ts.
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

// Cash back: the cash comes the shop's way along the dotted route, waits at its door, and runs on
// into the wallet, a coin after another, month after month; the wallet brightens as each lands.
function cashBack() {
  const sc = scene({ id: 'bc', W: 860, s: 22, oy: H * 0.72, ...paper });
  // The route zigzags along the floor's axes; M is the shop's door, E the wallet's foot.
  const pt = (u, m) => [...sc.at(u, m), 0];
  const [S, A, C, M, D, E] = [pt(-25, -5), pt(-15, 5), pt(-5, -5), pt(0, 0), pt(5, 5), pt(15, -5)];
  const tile = pad(sc, 1.9, -1.9, 0, 1.95, 0.2);
  sc.store(1.9, -1.9, tile.top);
  const pulse = sc.route([S, A, C, M, D, E], { stop: 3, coins: 3, dur: 6 });
  sc.hex(15, -5, 0, 0.45, 0.1, { hot: true });
  sc.walletPanel(15.8, -5.8, 0, 4.2, 2.8, { pulse });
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

// Disputes is the isometric list of disputes, each with its status, that src/bento-stories.ts runs
// past and stops at each Filed one as its cash comes back; its floor and fade are the shared defs.
const ISO_DEFS = "        <!-- Shared by the isometric cards: a faint hex floor laid flat, and a fade to the card's edges. -->\n        <svg class=\"bento-defs\" width=\"0\" height=\"0\" aria-hidden=\"true\" focusable=\"false\">\n          <defs>\n            <pattern id=\"bento-floor\" width=\"42\" height=\"24.25\" patternUnits=\"userSpaceOnUse\" patternTransform=\"matrix(0.894 -0.447 0.894 0.447 0 0)\">\n              <path d=\"M0 12.12L7 0H21L28 12.12L21 24.25H7ZM28 12.12H42\" fill=\"none\" stroke=\"#141414\" stroke-opacity=\"0.13\" stroke-dasharray=\"2 2\" />\n            </pattern>\n            <radialGradient id=\"bento-fade-g\" cx=\"0.5\" cy=\"0.5\" r=\"0.62\">\n              <stop offset=\"0.45\" stop-color=\"#fff\" />\n              <stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\" />\n            </radialGradient>\n            <mask id=\"bento-fade\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"420\" height=\"232\">\n              <rect width=\"420\" height=\"232\" fill=\"url(#bento-fade-g)\" />\n            </mask>\n          </defs>\n        </svg>";
const DISPUTES = "        <!--\n          Fig. 03: the disputes run past, each with its status. With JS (src/bento-stories.ts) the list\n          stops each time a Filed dispute reaches the middle, the cash comes back and Filed turns into\n          the amount, then it runs on; the rows are drawn there. The rows below are the no-JS version.\n        -->\n        <article class=\"bento-card\">\n          <div class=\"bento-art bento-art-iso\" aria-hidden=\"true\">\n            <svg class=\"b-iso\" viewBox=\"0 0 420 232\" preserveAspectRatio=\"xMidYMid slice\" data-story=\"disputes\">\n              <rect width=\"420\" height=\"232\" fill=\"url(#bento-floor)\" mask=\"url(#bento-fade)\" />\n              <g mask=\"url(#bento-fade)\">\n                <g transform=\"matrix(0.894 -0.447 0.894 0.447 24 112)\">\n                  <g class=\"iso-drift\">\n                    <g><text class=\"iso-label\" x=\"0\" y=\"-132\">#2031</text><text class=\"iso-text\" x=\"46\" y=\"-132\">UNFI · unsaleables</text><polygon class=\"iso-chip-hot\" points=\"200,-136 208,-146 276,-146 284,-136 276,-126 208,-126\" /><text class=\"iso-text iso-text-on\" x=\"212\" y=\"-132\">+$410</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"-88\">#2027</text><text class=\"iso-text\" x=\"46\" y=\"-88\">KeHE · pricing</text><polygon class=\"iso-chip\" points=\"200,-92 208,-102 276,-102 284,-92 276,-82 208,-82\" /><text class=\"iso-text\" x=\"212\" y=\"-88\">Filed</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"-44\">#2024</text><text class=\"iso-text\" x=\"46\" y=\"-44\">Costco · short ship</text><polygon class=\"iso-chip-hot\" points=\"200,-48 208,-58 276,-58 284,-48 276,-38 208,-38\" /><text class=\"iso-text iso-text-on\" x=\"212\" y=\"-44\">+$3,240</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"0\">#2041</text><text class=\"iso-text\" x=\"46\" y=\"0\">Target · short ship</text><polygon class=\"iso-chip\" points=\"200,-4 208,-14 276,-14 284,-4 276,6 208,6\" /><text class=\"iso-text\" x=\"212\" y=\"0\">Filed</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"44\">#2038</text><text class=\"iso-text\" x=\"46\" y=\"44\">Walmart · promo</text><polygon class=\"iso-chip-hot\" points=\"200,40 208,30 276,30 284,40 276,50 208,50\" /><text class=\"iso-text iso-text-on\" x=\"212\" y=\"44\">+$2,400</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"88\">#2035</text><text class=\"iso-text\" x=\"46\" y=\"88\">Kroger · pricing</text><polygon class=\"iso-chip-stone\" points=\"200,84 208,74 276,74 284,84 276,94 208,94\" /><text class=\"iso-text\" x=\"212\" y=\"88\">In review</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"132\">#2031</text><text class=\"iso-text\" x=\"46\" y=\"132\">UNFI · unsaleables</text><polygon class=\"iso-chip-hot\" points=\"200,128 208,118 276,118 284,128 276,138 208,138\" /><text class=\"iso-text iso-text-on\" x=\"212\" y=\"132\">+$410</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"176\">#2027</text><text class=\"iso-text\" x=\"46\" y=\"176\">KeHE · pricing</text><polygon class=\"iso-chip\" points=\"200,172 208,162 276,162 284,172 276,182 208,182\" /><text class=\"iso-text\" x=\"212\" y=\"176\">Filed</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"220\">#2024</text><text class=\"iso-text\" x=\"46\" y=\"220\">Costco · short ship</text><polygon class=\"iso-chip-hot\" points=\"200,216 208,206 276,206 284,216 276,226 208,226\" /><text class=\"iso-text iso-text-on\" x=\"212\" y=\"220\">+$3,240</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"264\">#2041</text><text class=\"iso-text\" x=\"46\" y=\"264\">Target · short ship</text><polygon class=\"iso-chip\" points=\"200,260 208,250 276,250 284,260 276,270 208,270\" /><text class=\"iso-text\" x=\"212\" y=\"264\">Filed</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"308\">#2038</text><text class=\"iso-text\" x=\"46\" y=\"308\">Walmart · promo</text><polygon class=\"iso-chip-hot\" points=\"200,304 208,294 276,294 284,304 276,314 208,314\" /><text class=\"iso-text iso-text-on\" x=\"212\" y=\"308\">+$2,400</text></g>\n                    <g><text class=\"iso-label\" x=\"0\" y=\"352\">#2035</text><text class=\"iso-text\" x=\"46\" y=\"352\">Kroger · pricing</text><polygon class=\"iso-chip-stone\" points=\"200,348 208,338 276,338 284,348 276,358 208,358\" /><text class=\"iso-text\" x=\"212\" y=\"352\">In review</text></g>\n                  </g>\n                </g>\n              </g>\n            </svg>\n          </div>\n          <div class=\"bento-copy\">\n            <h3>Disputes filed, cash returned</h3>\n            <p>Cypress files the dispute with the proof attached, and the money comes back.</p>\n          </div>\n        </article>";

const CARDS = [
  { wide: true, art: cashBack(), title: 'Cash back, month after month', text: 'What came back each month, from $12,400 in March to $41,600 in November.' },
  { art: ask(), title: "Ask, don't dig", text: 'Ask why a customer short-paid and get the answer with the documents behind it.' },
  { art: portals(), title: 'Deductions pulled from retailer portals', text: 'Walmart, Kroger, Target and your distributors, collected every day.' },
  { art: matched(), title: 'Each line matched to its document', text: 'Every deduction tied to the invoice, PO or proof of delivery behind it.' },
  { html: DISPUTES },
];

const bento = [
  '      <div class="bento" data-reveal>',
  ISO_DEFS,
  '',
  CARDS.map((c) => c.html ?? [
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
