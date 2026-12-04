// Archived: the hero's first band, an abstract pipeline (streams, a block of sheets, stacked cases, a
// gate, a row of cash). Replaced by the street scene in scripts/gen-hero-wire.mjs. To run it again,
// move it back into scripts/ (it imports ./wire-scene.mjs). Markup: hero-pipeline.html; styles:
// hero-pipeline.css.
// Draws the hero's pipeline in dark-grid.html: one wide wireframe band that reads left to right as
// Connect (retailer documents streaming in), Recover (the agent, a block of sheets whose face it
// reads, and the cases it works, stacked on a plate with the won ones lifted out in vermilion),
// Approve (the gate they pass) and Put it to work (the cash stacking up along the row).
// Run: node scripts/gen-hero-wire.mjs. It rewrites the hero-flow block in dark-grid.html; the step
// labels live here, in STEPS. The boxes come from the shared kit (wire-scene.mjs) in its flat-on
// projection; colours and motion are the .hero-wire rules in src/dark-grid.css and the .wire rules
// in src/sections.css.
import fs from 'fs';
import { scene, f } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const [W, H, S, OY] = [1300, 226, 10, 204];
const sc = scene({ id: 'wh', W, H, s: S, ox: 0, oy: OY, cls: 'hero-wire', proj: 'oblique', floor: false });

/** The same drawing every run. */
let seed = 7;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const xy = (p) => p.map(f).join(' ');
const HOT = { l: 'w-hot', r: 'w-hot', t: 'w-hot' };

// 1. Connect: lines in from the left edge, gathering onto the block's near edge, and the retailers'
// documents riding them.
const [BX, BW, BD, BH] = [30, 10, 12, 13];
const LINES = 11;
const streams = [];
for (let k = 0; k < LINES; k++) {
  const t = k / (LINES - 1);
  const from = [-20, 34 + t * 176 + (rnd() - 0.5) * 10];
  const to = sc.P(BX, 0, BH - 0.9 - t * (BH - 1.8));
  const c1 = [from[0] + 150 + rnd() * 40, from[1]];
  const c2 = [to[0] - 120 - rnd() * 30, to[1]];
  streams.push({ from, c1, c2, to, d: `M${xy(from)}C${xy(c1)} ${xy(c2)} ${xy(to)}` });
}
const along = ({ from, c1, c2, to }, t) => {
  const b = (i) => (1 - t) ** 3 * from[i] + 3 * (1 - t) ** 2 * t * c1[i] + 3 * (1 - t) * t ** 2 * c2[i] + t ** 3 * to[i];
  const v = (i) => 3 * (1 - t) ** 2 * (c1[i] - from[i]) + 6 * (1 - t) * t * (c2[i] - c1[i]) + 3 * t ** 2 * (to[i] - c2[i]);
  return { at: [b(0), b(1)], turn: (Math.atan2(v(1), v(0)) * 180) / Math.PI };
};
let flow = `<path class="h-stream" d="${streams.map((s) => s.d).join('')}" />`;
// A sheet on most lines. Each rides its line on a loop (SMIL, no script), already on its way when the
// page opens; the still ones stand in for them under reduced motion.
streams.forEach((s, k) => {
  if (k % 4 === 3) return;
  const sheet = `<rect x="-6" y="-4" width="12" height="8" transform="rotate(${f((rnd() - 0.5) * 50)})" />`;
  const dur = 11 + rnd() * 8;
  const begin = `-${f(rnd() * dur)}s`;
  flow += `<g class="h-sheet is-moving" opacity="0">${sheet}`
    + `<animateMotion dur="${f(dur)}s" begin="${begin}" repeatCount="indefinite" rotate="auto" path="${s.d}" />`
    + `<animate attributeName="opacity" dur="${f(dur)}s" begin="${begin}" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.1;0.93;1" />`
    + `</g>`;
  const p = along(s, 0.22 + rnd() * 0.6);
  flow += `<g class="h-sheet is-still" transform="translate(${xy(p.at)}) rotate(${f(p.turn)})">${sheet}</g>`;
});
sc.under(flow);

// 2. Recover, the agent: a block of sheets stood on edge, with what it is reading on its face.
const block = sc.box(BX + BW / 2, -BD / 2, 0, BW, BD, BH, { hatch: 0.6 });
let edges = '';
for (let yy = block.y + 0.6; yy < -0.05; yy += 0.6) edges += sc.poly([[BX, yy, BH], [BX + BW, yy, BH]], false);
// One sheet in vermilion: the document it has open.
const open = -4.2;
const live = sc.poly([[BX, open, BH], [BX + BW, open, BH], [BX + BW, open, 0]], false);
// The face: a grid of marks, heavier where the two documents agree. Each column lights in turn.
const [COLS, ROWS] = [14, 19];
let face = '';
for (let i = 0; i < COLS; i++) {
  let col = '';
  for (let j = 0; j < ROWS; j++) {
    const [u, v] = [(i + 1) / (COLS + 1), (j + 1) / (ROWS + 1)];
    const near = (a, b, r) => Math.exp(-(((u - a) / r) ** 2 + ((v - b) / r) ** 2));
    const r = 0.055 + 0.19 * Math.max(near(0.68, 0.7, 0.24), near(0.33, 0.27, 0.22));
    const [x, z] = [BX + BW * u, BH * v];
    col += sc.poly([[x - r, 0, z - r], [x + r, 0, z - r], [x + r, 0, z + r], [x - r, 0, z + r]]);
  }
  face += `<path class="h-dot" style="animation-delay:${f(i * 0.4)}s" d="${col}" />`;
}
sc.add(block.cx + block.cy + 0.01, `<g><path class="w-mark" d="${edges}" /><path class="w-hotline" d="${live}" />${face}</g>`);

// The cases it works: a plate of stacked files, deeper at the back.
const [PX, PW, PD] = [48, 28, 16];
const plate = sc.plate(PX + PW / 2, -PD / 2, 0, PW, PD, { h: 0.4, inset: 0.5 });
sc.guide([BX + BW, -BD / 2, 0], [PX, -BD / 2, 0], { flow: true });
const [NI, NJ, TH] = [9, 6, 0.45];
const stacks = [];
for (let j = 0; j < NJ; j++) {
  for (let i = 0; i < NI; i++) {
    const hill = Math.exp(-(((i - 4.3) / 3.6) ** 2)) * (1 - j / 7.5);
    const n = Math.round(3 + 10 * hill + rnd() * 3);
    const cx = PX + 2.7 + i * 2.9 + (rnd() - 0.5) * 0.5;
    const cy = -PD + 2.5 + j * 2.45;
    const b = sc.box(cx, cy, plate.top, 2.2, 1.8, n * TH, { slats: n });
    stacks[j * NI + i] = b;
  }
}

// The won ones, lifted out of their stacks in vermilion and tied through to the gate.
const [GX, GD, GH, RY] = [88, 7, 7.6, -6];
const gate = [GX + 0.2, RY, 2.6];
const lifted = [[1, 4, 8.6], [1, 1, 11.2], [4, 2, 12], [5, 4, 9.2], [7, 1, 12.2], [7, 3, 9.8]].map(([i, j, z]) => {
  const b = stacks[j * NI + i];
  // Each floats clear of its own stack.
  const up = Math.max(z, b.top + 3);
  sc.box(b.cx, b.cy, up, 2.6, 2, 0.3, { faces: HOT });
  sc.guide([b.cx, b.cy, up], [b.cx, b.cy, b.top]);
  return [b.cx, b.cy, up + 0.3];
});
const curve = (a, b) => {
  const [p, q] = [sc.P(...a), sc.P(...b)];
  const reach = (q[0] - p[0]) * 0.5;
  return `M${xy(p)}C${xy([p[0] + reach, p[1]])} ${xy([q[0] - reach, q[1]])} ${xy(q)}`;
};
let links = '';
const order = [...lifted].sort((a, b) => sc.P(...a)[0] - sc.P(...b)[0]);
order.slice(1).forEach((p, k) => { links += `<path class="h-link is-faint" d="${curve(order[k], p)}" />`; });
lifted.forEach((p, k) => {
  const d = curve(p, gate);
  const begin = `${f(k * 0.9)}s`;
  links += `<path class="h-link" d="${d}" />`
    + `<circle class="h-pulse" r="2.6" opacity="0">`
    + `<animateMotion dur="5.4s" begin="${begin}" repeatCount="indefinite" calcMode="spline" keyPoints="0;1;1" keyTimes="0;0.5;1" keySplines="0.45 0 0.25 1;0 0 1 1" path="${d}" />`
    + `<animate attributeName="opacity" dur="5.4s" begin="${begin}" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.05;0.46;0.5;1" />`
    + `</circle>`;
});
sc.overlay(links);

// 3. Approve: the gate every recovered case passes.
sc.box(GX, RY, 0, 0.4, GD, GH, { panels: [{ face: 'r', from: 0.14, to: 0.86, v0: 0.1, v1: 0.9 }] });
sc.dot(gate, true);

// 4. Put it to work: past the gate the cash lands on a row of stacks, each taller than the last.
sc.guide([GX + 0.4, RY, 0], [W / S + 4, RY, 0]);
const [SLAB, ROW] = [0.5, 96.5];
[1, 2, 3, 5, 7, 9].forEach((n, k) => {
  const x = ROW + k * 6;
  if (n > 1) sc.box(x, RY, 0, 3.2, 2.6, (n - 1) * SLAB, { slats: n - 1 });
  sc.box(x, RY, (n - 1) * SLAB, 3.2, 2.6, SLAB, { faces: HOT, cls: 'w-drop', style: `animation-delay:${f(k * 0.6)}s` });
});

// The labels under the band, each at its stage's left edge (px across the 1300-wide drawing).
const STEPS = [
  { at: 132, text: 'Connect' },
  { at: BX * S, text: 'Recover' },
  { at: (GX + 0.6) * S, text: 'Approve' },
  { at: (ROW + 1.4) * S, text: 'Put it to work' },
];

const START = '      <div class="hero-flow"';
const END = '      <!-- /hero-flow -->';
const block_ = [
  `${START} role="img" aria-label="How Cypress works: connect your retailers, agents recover the deductions, you approve, and the cash is put to work.">`,
  `        <div class="hero-flow-inner">`,
  `          ${sc.svg()}`,
  `          <ol class="hero-flow-steps" aria-hidden="true">`,
  ...STEPS.map((s) => `            <li style="left:${f((s.at / W) * 100)}%">${s.text}</li>`),
  `          </ol>`,
  `        </div>`,
  `      </div>`,
  END,
].join('\n');

let html = fs.readFileSync(HTML, 'utf8');
const s = html.indexOf(START);
const e = html.indexOf(END, s);
if (s < 0 || e < 0) throw new Error('No hero-flow block in dark-grid.html');
html = html.slice(0, s) + block_ + html.slice(e + END.length);
fs.writeFileSync(HTML, html);
console.log('Hero pipeline written.');
