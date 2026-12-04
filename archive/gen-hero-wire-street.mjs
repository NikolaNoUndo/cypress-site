// Archived: the hero's second drawing, a literal isometric street (shops, the agent's desk, a laptop
// and stamp, a safe and coin stacks). Replaced by the field of blocks in scripts/gen-hero-wire.mjs. To
// run it again, move it back into scripts/ (it imports ./wire-scene.mjs). Markup: hero-street.html;
// styles: hero-street.css.
// Draws the street along the hero's bottom edge in dark-grid.html, with the same isometric kit as
// the Solutions panels and the Industries cards (wire-scene.mjs). Left to right it is the product:
// Connect (the retailers' shops), Recover (the agent's desk: a deduction and the proof lifted over
// it, tied line to line, under the magnifier), Approve (your laptop, and the stamp that comes down)
// and Put it to work (the safe, and the cash stacking up beside it). Coins leave each shop's door,
// run the dotted route past the desk, wait at the laptop until the stamp lands, and end in the safe.
// Run: node scripts/gen-hero-wire.mjs. It rewrites the hero-flow block in dark-grid.html; the step
// labels live here, in STEPS. Colours and motion are the .wire rules in src/sections.css and the
// .hero-wire rules in src/dark-grid.css. The first band, an abstract pipeline, is
// archive/gen-hero-wire-pipeline.mjs.
import fs from 'fs';
import { scene, f } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const [W, H, S] = [1300, 212, 24];
const sc = scene({ id: 'wh', W, H, s: S, oy: 150, cls: 'hero-wire', hr: 0.6 });
/** (u, m) on the floor as a world point. */
const pt = (u, m) => [...sc.at(u, m), 0];
/** How far across the drawing (px) a u sits, for the labels. */
const px = (u) => sc.P(...pt(u, 0))[0];

// The route runs along the front of the street, at this nearness; everything stands behind it.
const STREET = 4;

// 1. Connect: three retailers side by side. The middle one, the big one, has the vermilion awning.
const shops = [
  sc.store(-25.5, -0.5),
  sc.store(-19.8, -0.7, 0, { w: 3.3, d: 2.4, h: 2.4, hot: true }),
  sc.store(-14.2, -0.5, 0, { h: 1.7 }),
];

// 2. Recover: the deduction on the desk, its proof lifted over it, the matching lines tied, and the
// magnifier that found it.
const sheet = (u, m, z) => sc.box(u, m, z, 4.2, 3, 0.12, {
  lines: [
    { v: 0.2, from: 0.1, to: 0.55 }, { v: 0.38, from: 0.1, to: 0.85 },
    { v: 0.56, from: 0.1, to: 0.7, hot: true }, { v: 0.74, from: 0.1, to: 0.8 },
  ],
});
const low = sheet(-6.4, 0.2, 0);
const high = sheet(-4, -2.2, 2.5);
const end = (d, k) => [d.x + d.w * k, d.y + d.d * 0.56, d.top];
sc.guide(end(low, 0.1), end(high, 0.1), { flow: true });
sc.guide(end(low, 0.7), end(high, 0.7), { flow: true });
sc.magnifier(-9.8, 1.6, { z: 1.9 });

// 3. Approve: your laptop, the case on its screen, and the stamp beside it.
sc.outline(5.6, -0.4, 2.9);
sc.laptop(5.6, -0.4, {
  lines: [{ v: 0.72, from: 0.15, to: 0.7 }, { v: 0.52, from: 0.15, to: 0.85, hot: true }, { v: 0.32, from: 0.15, to: 0.55 }],
});
sc.hex(9.4, 1.9, 0, 0.95, 0.5, { inner: 0.55, hot: true, cls: 'h-stamp' });

// 4. Put it to work: the safe, and the cash it puts to work stacking up on its tiles.
const safe = sc.box(16.5, -1, 0, 3, 3, 3.2, { door: 0.35 });
[[21.6, 0.4, 3], [24.1, -1.1, 6], [26.6, -2.6, 10]].forEach(([u, m, n], i) => {
  const tile = sc.hex(u, m, 0, 1.05, 0.3);
  sc.coins(tile.cx, tile.cy, tile.top, n, { hot: true, delay: i * 1.4 });
});

// The route: out of each shop's door to the street, along it to the laptop, on past the safe and
// back up to its door.
const wait = pt(7.2, STREET);
const doorY = safe.cy;
const turn = [STREET - doorY, doorY, 0];
const home = [safe.x + safe.w + 0.25, doorY, 0];
const ways = shops.map((b) => {
  const x = b.x + b.w / 2;
  return [[x, b.y + b.d, 0], [x, STREET - x, 0], wait, turn, home];
});
// Drawn once: the street itself, then each shop's way down to it.
let lines = sc.poly([ways[0][1], turn, home], false);
for (const way of ways) lines += sc.poly([way[0], way[1]], false);
sc.under(`<path class="w-guide is-route" d="${lines}" />`);

// The coins, one every BEAT seconds (SMIL, no script), each from the next shop along. They reach the
// laptop on the beat, which is when the stamp lifts (.h-stamp, the same 3s), and wait there under it.
const [DUR, BEAT, MOVE, HOLD] = [18, 3, 0.8, 0.07];
let coins = '';
for (let k = 0; k < DUR / BEAT; k++) {
  const way = ways[k % ways.length];
  const scr = way.map((p) => sc.P(...p));
  const legs = scr.slice(1).map((q, i) => Math.hypot(q[0] - scr[i][0], q[1] - scr[i][1]));
  const total = legs.reduce((a, b) => a + b, 0);
  const at = (legs[0] + legs[1]) / total;
  const done = MOVE + HOLD;
  const begin = `${f(k * BEAT - at * MOVE * DUR)}s`;
  coins += `<circle class="w-coin" r="4" opacity="0">`
    + `<animateMotion dur="${DUR}s" begin="${begin}" repeatCount="indefinite" calcMode="linear" keyPoints="0;${at.toFixed(3)};${at.toFixed(3)};1;1" keyTimes="0;${(at * MOVE).toFixed(3)};${(at * MOVE + HOLD).toFixed(3)};${done};1" path="${sc.poly(way, false)}" />`
    + `<animate attributeName="opacity" dur="${DUR}s" begin="${begin}" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.03;${(done - 0.02).toFixed(2)};${done};1" />`
    + `</circle>`;
}
sc.overlay(coins);

// The steps under the street, each centred under its part of it (u across the floor).
const STEPS = [
  { u: -19.8, name: 'Connect', text: 'Your retailers and books' },
  { u: -5.6, name: 'Recover', text: 'Agents dispute every deduction' },
  { u: 6.8, name: 'Approve', text: 'You just approve' },
  { u: 21.6, name: 'Put it to work', text: 'The cash earns a return' },
];

const START = '      <div class="hero-flow"';
const END = '      <!-- /hero-flow -->';
const markup = [
  `${START} role="img" aria-label="How Cypress works: connect your retailers, agents recover the deductions, you approve, and the cash is put to work.">`,
  `        <div class="hero-flow-inner">`,
  `          ${sc.svg()}`,
  `          <ol class="hero-flow-steps" aria-hidden="true">`,
  ...STEPS.map((s) => `            <li style="left:${f((px(s.u) / W) * 100)}%"><strong>${s.name}</strong>${s.text}</li>`),
  `          </ol>`,
  `        </div>`,
  `      </div>`,
  END,
].join('\n');

let html = fs.readFileSync(HTML, 'utf8');
const s = html.indexOf(START);
const e = html.indexOf(END, s);
if (s < 0 || e < 0) throw new Error('No hero-flow block in dark-grid.html');
html = html.slice(0, s) + markup + html.slice(e + END.length);
fs.writeFileSync(HTML, html);
console.log('Hero street written.');
