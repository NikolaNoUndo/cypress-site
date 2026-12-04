// Archived: the hero's third drawing as it first stood: a band of plain stacked blocks inside the frame
// lines, with three captions under it and no interaction. scripts/gen-hero-wire.mjs now draws it
// larger, edge to edge, as bundles of cash that answer the pointer. To run this one again, move it
// back into scripts/ (it imports ./wire-scene.mjs). Markup: hero-field.html; styles: hero-field.css.
// Draws the hero's one abstract drawing in dark-grid.html: a long field of stacked blocks on a plate,
// read left to right. On the left some blocks are missing, their places marked with dashes: the
// deductions retailers hold back. In the middle vermilion blocks drop into the gaps: recovered. To
// the right the stacks climb, vermilion on top: the cash put to work. One thing, doing the two
// things the headline says.
// Run: node scripts/gen-hero-wire.mjs. It rewrites the hero-flow block in dark-grid.html; the
// captions live here, in STEPS. The blocks come from the shared kit (wire-scene.mjs) in its flat-on
// projection; colours and motion are the .wire rules in src/sections.css and the .hero-wire rules in
// src/dark-grid.css. Earlier drawings: archive/gen-hero-wire-street.mjs, gen-hero-wire-pipeline.mjs.
import fs from 'fs';
import { scene, f } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const [W, H, S] = [1300, 196, 10];
const sc = scene({ id: 'wh', W, H, s: S, ox: 0, oy: 184, cls: 'hero-wire', proj: 'oblique', floor: false });

/** The same drawing every run. */
let seed = 11;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const HOT = { l: 'w-hot', r: 'w-hot', t: 'w-hot' };

// The plate, and the grid on it: NI columns across, NJ rows deep, each cell a stack of slabs TH thick.
const [PX, PW, PD] = [3, 118, 13.6];
const [NI, NJ, TH] = [40, 5, 0.45];
const [BW, BD] = [2.2, 1.8];
const plate = sc.plate(PX + PW / 2, -PD / 2, 0, PW, PD, { h: 0.4, inset: 0.5 });
const colX = (i) => PX + 2.35 + i * 2.9;
const rowY = (j) => -PD + 1.75 + j * 2.5;

// Where each part begins, as a share of the way across: the gaps fill from FILL on, the climb starts
// at CLIMB, and no cell is missing past it.
const [FILL, CLIMB] = [0.27, 0.5];
// Each recovered block drops in a little after the one to its left, over this many seconds.
const WAVE = 4.5;

for (let j = 0; j < NJ; j++) {
  for (let i = 0; i < NI; i++) {
    const t = i / (NI - 1);
    const [cx, cy] = [colX(i) + (rnd() - 0.5) * 0.3, rowY(j)];
    const depth = cx + cy + plate.top * 3;
    // The climb: slow at first, then steep, the back rows a step ahead of the front.
    const rise = Math.max(0, (t - CLIMB + 0.05) / (1 - CLIMB + 0.05)) ** 1.9;
    const n = Math.round(3 + rnd() * 1.4 + rise * (22 + (NJ - 1 - j) * 1.6) + rise * rnd() * 3);
    const held = t < CLIMB && rnd() < 0.3;

    if (held) {
      // The missing block, as a dashed outline of where it should stand: something is owed here.
      // Each edge is drawn once (the silhouette, then the three that meet at the near top corner).
      const [x, y, z, top] = [cx - BW / 2, cy - BD / 2, plate.top, plate.top + n * TH];
      const [X, Y] = [x + BW, y + BD];
      const ghost = sc.poly([[x, Y, z], [X, Y, z], [X, y, z], [X, y, top], [x, y, top], [x, Y, top]])
        + sc.poly([[x, Y, top], [X, Y, top], [X, Y, z]], false)
        + sc.poly([[X, Y, top], [X, y, top]], false);
      sc.add(depth - 0.02, `<path class="w-dash" d="${ghost}" />`);
      // Left of FILL it stays empty. From FILL on, a vermilion block drops into it.
      if (t >= FILL) {
        const delay = ((t - FILL) / (CLIMB - FILL)) * WAVE + j * 0.12;
        sc.box(cx, cy, plate.top, BW, BD, n * TH, { faces: HOT, slats: n, cls: 'h-fill', style: `animation-delay:${f(delay)}s` });
      }
      continue;
    }

    // An ordinary stack; on the climb, about one in three carries what it earned on top, in vermilion.
    const earned = rise > 0.04 && rnd() < 0.28 ? Math.max(1, Math.round(n * 0.16)) : 0;
    sc.box(cx, cy, plate.top, BW, BD, (n - earned) * TH, { slats: n - earned });
    if (earned) sc.box(cx, cy, plate.top + (n - earned) * TH, BW, BD, earned * TH, { faces: HOT, slats: earned });
  }
}

// The captions under the field, each at the left edge of its part (px across the 1300-wide drawing).
const edge = (t) => (colX(Math.round(t * (NI - 1))) - BW / 2) * S;
const STEPS = [
  { at: edge(0.05), name: 'Held back', text: 'Deductions your retailers keep' },
  { at: edge(FILL), name: 'Recovered', text: 'Agents dispute each one' },
  { at: edge(CLIMB + 0.03), name: 'Put to work', text: 'The cash earns a return' },
];

const START = '      <div class="hero-flow"';
const END = '      <!-- /hero-flow -->';
const markup = [
  `${START} role="img" aria-label="A field of stacked blocks: gaps where retailers held cash back, vermilion blocks filling them as it is recovered, and the stacks climbing as the cash is put to work.">`,
  `        <div class="hero-flow-inner">`,
  `          ${sc.svg()}`,
  `          <ol class="hero-flow-steps" aria-hidden="true">`,
  ...STEPS.map((s) => `            <li style="left:${f((s.at / W) * 100)}%"><strong>${s.name}</strong><span>${s.text}</span></li>`),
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
console.log('Hero field written.');
