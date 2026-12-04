// Draws the hero's one abstract drawing in dark-grid.html: a field of cash, banded bundles in stacks,
// between the hero's frame lines and read left to right. It has no base of its own: the front row
// stands on the drawing's bottom edge, which is the hero's bottom line. It runs off both ends of the
// drawing, so the frame lines cut it off and it fills the frame from line to line. On the left some stacks are
// missing, their places outlined in dashes: the deductions retailers hold back. To the right the
// stacks climb: the cash put to work. It stands still until the pointer rests on it: then, some of
// the time, a gap's own vermilion stack falls back into it (recovered), or vermilion bundles land on
// the stack under the pointer and pile up while it stays (earned), and after a while they go again.
// No captions.
// The two sides are kept in balance: the left stands a little taller at its end and eases down, and
// the climb on the right is a gentle one.
// Run: node scripts/gen-hero-wire.mjs. It rewrites the hero-flow block in dark-grid.html. The boxes
// come from the shared kit (wire-scene.mjs) in its flat-on projection, tipped a little further
// forward so the tops and the gaps show; colours and motion are the .wire rules in src/sections.css
// and the .hero-wire rules in src/dark-grid.css. src/hero-field.ts reads data-at (a stack's place, to
// lift it under the pointer) and data-gap (a held-back bundle's place, to drop it in when the
// pointer rests on it), and copies the loose bundle and its aim mark kept in <defs> (#wh-bundle,
// #wh-aim) to let bundles fall on the stack the pointer is over. Earlier drawings:
// archive/gen-hero-wire-cash-hover.mjs (this field when money also fell and disappeared by itself),
// gen-hero-wire-cash-rain.mjs (when
// every gap near the pointer filled at once), gen-hero-wire-cash-still.mjs (before the money
// fell and disappeared), gen-hero-wire-cash-inset.mjs (starting 48px in from the left frame line), gen-hero-wire-cash-steep.mjs (with a low left and a steep climb), gen-hero-wire-cash-wide.mjs (edge to edge, on a plate), gen-hero-wire-field.mjs (as a smaller captioned band), gen-hero-wire-street.mjs,
// gen-hero-wire-pipeline.mjs.
import fs from 'fs';
import { scene, f } from './wire-scene.mjs';

const HTML = new URL('../dark-grid.html', import.meta.url);
const [W, H, S] = [1300, 256, 10];
const sc = scene({ id: 'wh', W, H, s: S, ox: 0, oy: H, cls: 'hero-wire', proj: 'oblique', recede: [0.5, 0.4], floor: false });

/** The same drawing every run. */
let seed = 11;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const HOT = { l: 'w-hot', r: 'w-hot', t: 'w-hot' };

// The grid: NI columns across, NJ rows deep. A bundle is BW by BD and BH thick, its band SW wide. The
// front row's near face is at depth 0, the drawing's bottom edge.
const [NI, NJ] = [36, 6];
const [BW, BD, BH, SW] = [3.3, 2.2, 0.95, 0.8];
// The columns begin off the left edge, far enough that the back rows, which sit further right, reach it too.
const colX = (i) => -11 + i * 4.25;
const rowY = (j) => -(NJ - 1 - j) * 3.3 - BD / 2;
// The floor under them: a flat strip with no edge of its own, a little deeper than the back row. It
// runs off both ends of the drawing, so the frame lines cut the field off instead of it ending.
const [PX, PW, PD] = [-16, 168, 19.6];
sc.under(`<path class="h-floor" d="${sc.poly([[PX, -PD, 0], [PX + PW, -PD, 0], [PX + PW, 0, 0], [PX, 0, 0]])}" />`);

// Where the climb starts, as a share of the way across the drawing; no stack is missing past it.
const CLIMB = 0.48;

/** The attributes a piece of a stack carries, as the kit writes them on its own groups. */
const attrs = (o) => [
  ...Object.entries(o.data ?? {}).map(([k, v]) => `data-${k}="${v}"`),
  o.cls ? `class="${o.cls}"` : '',
  o.style ? `style="${o.style}"` : '',
].filter(Boolean).map((a) => ` ${a}`).join('');

/**
 * m bundles stacked on z: the block, a line between each bundle, and each one's paper band down the
 * front; top adds the note's border and the band across the top. g is what the pieces carry (class,
 * style, data), so they move as one.
 */
function bundles(cx, cy, z, m, { hot = false, top = true, g = {} } = {}) {
  const depth = cx + cy + z * 3;
  sc.box(cx, cy, z, BW, BD, m * BH, { slats: m, faces: hot ? HOT : {}, inset: top ? 0.3 : 0, depth, ...g });
  const [x0, x1, y, Y, T] = [cx - SW / 2, cx + SW / 2, cy - BD / 2, cy + BD / 2, z + m * BH];
  let bands = '';
  for (let k = 0; k < m; k++) {
    // Nearly the bundle's whole height, so the bands read as one strap with a seam between bundles.
    const [a, b] = [z + k * BH + 0.08, z + (k + 1) * BH - 0.08];
    bands += sc.poly([[x0, Y, a], [x1, Y, a], [x1, Y, b], [x0, Y, b]]);
  }
  if (top) bands += sc.poly([[x0, y, T], [x1, y, T], [x1, Y, T], [x0, Y, T]]);
  sc.add(depth + 0.001, `<g${attrs(g)}><path class="h-strap${hot ? ' is-hot' : ''}" d="${bands}" /></g>`);
  return T;
}

// One vermilion bundle on its own, drawn about the middle of its foot and kept out of sight in <defs>,
// with data-step, how high one bundle stands in the drawing. hero-field.ts copies it onto the top of
// a stack (a stack's data-at is that very point) when money falls where the pointer is, and copies
// the aim mark with it: the bundle's outline in dashes, shown where it will land while it falls.
{
  const o = sc.P(0, 0, 0);
  const rel = (ps, close = true) => 'M' + ps.map((p) => { const q = sc.P(...p); return `${f(q[0] - o[0])} ${f(q[1] - o[1])}`; }).join('L') + (close ? 'Z' : '');
  const [x, y, s, i] = [BW / 2, BD / 2, SW / 2, 0.3];
  const aim = rel([[-x, y, 0], [x, y, 0], [x, -y, 0], [x, -y, BH], [-x, -y, BH], [-x, y, BH]])
    + rel([[-x, y, BH], [x, y, BH], [x, y, 0]], false) + rel([[x, y, BH], [x, -y, BH]], false);
  sc.under([
    `<defs><path id="wh-aim" class="h-aim" d="${aim}" />`,
    `<g id="wh-bundle" data-step="${f(o[1] - sc.P(0, 0, BH)[1])}">`,
    `<path class="w-hot" d="${rel([[-x, y, 0], [x, y, 0], [x, y, BH], [-x, y, BH]])}" />`,
    `<path class="w-hot" d="${rel([[x, -y, 0], [x, y, 0], [x, y, BH], [x, -y, BH]])}" />`,
    `<path class="w-hot" d="${rel([[-x, -y, BH], [x, -y, BH], [x, y, BH], [-x, y, BH]])}" />`,
    `<path class="w-mark" d="${rel([[-x + i, -y + i, BH], [x - i, -y + i, BH], [x - i, y - i, BH], [-x + i, y - i, BH]])}" />`,
    `<path class="h-strap is-hot" d="${rel([[-s, y, 0.08], [s, y, 0.08], [s, y, BH - 0.08], [-s, y, BH - 0.08]])}${rel([[-s, -y, BH], [s, -y, BH], [s, y, BH], [-s, y, BH]])}" />`,
    `</g></defs>`,
  ].join(''));
}

/**
 * A block that is not there, from z up to top, as a dashed outline: something is owed here. Each edge
 * is drawn once (the silhouette, then the three that meet at the near top corner).
 */
function ghost(cx, cy, z, top) {
  const [x, y, X, Y] = [cx - BW / 2, cy - BD / 2, cx + BW / 2, cy + BD / 2];
  const edges = sc.poly([[x, Y, z], [X, Y, z], [X, y, z], [X, y, top], [x, y, top], [x, Y, top]])
    + sc.poly([[x, Y, top], [X, Y, top], [X, Y, z]], false)
    + sc.poly([[X, Y, top], [X, y, top]], false);
  sc.add(cx + cy + z * 3 - 0.02, `<path class="w-dash" d="${edges}" />`);
}

for (let j = 0; j < NJ; j++) {
  for (let i = 0; i < NI; i++) {
    const [cx, cy] = [colX(i) + (rnd() - 0.5) * 0.3, rowY(j)];
    // How far across the drawing it stands, as the viewer sees it (the back rows sit further right).
    const across = sc.P(cx, cy)[0];
    const t = across / W;
    const z = 0;
    // The climb: slow at first, then steeper, the back rows a step ahead of the front. It is kept low,
    // and the left end stands up a little and eases down to the middle, so neither side outweighs the other.
    const rise = Math.max(0, (t - CLIMB + 0.05) / (1 - CLIMB + 0.05)) ** 1.9;
    const mound = 3 * Math.max(0, 1 - t / 0.4) ** 1.4;
    const m = Math.round(2.4 + rnd() * 1.3 + mound + rise * (8.5 + (NJ - 1 - j) * 0.6) + rise * rnd() * 2.5);
    const held = t < CLIMB && rnd() < 0.26;
    const earned = !held && rise > 0.04 && rnd() < 0.22 ? Math.max(1, Math.round(m * 0.16)) : 0;
    if (across < -40 || across > W + 40) continue;
    // Where its top is, and how far down the drawing its foot is (the nearer of two places is the lower).
    const place = [...sc.P(cx, cy, z + m * BH), sc.P(cx, cy, z)[1]].map(f).join(' ');

    if (held) {
      // The missing stack, outlined, and its own vermilion stack drawn in it out of sight: when the
      // pointer rests on the gap, some of the time, it falls in (hero-field.ts).
      ghost(cx, cy, z, z + m * BH);
      bundles(cx, cy, z, m, { hot: true, g: { cls: 'h-won', data: { gap: place } } });
      continue;
    }

    // The draws the moving field made here are still taken, so the stacks keep their places and heights.
    if (earned || (t < CLIMB && m > 2 && rnd() < 0.2)) rnd();
    bundles(cx, cy, z, m, { g: { data: { at: place } } });
  }
}

const START = '      <div class="hero-flow"';
const END = '      <!-- /hero-flow -->';
const markup = [
  `${START} role="img" aria-label="A field of stacked bundles of cash: gaps where retailers held cash back, and the stacks climbing as the cash is put to work.">`,
  `        ${sc.svg()}`,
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
