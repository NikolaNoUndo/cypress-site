// The isometric wireframe kit shared by the Solutions panels (gen-solutions-wire.mjs) and the
// Industries cards (gen-industries-wire.mjs): world-to-panel projection, boxes, hexagonal prisms,
// coin stacks, floor outlines, dashed arcs (with travelers) and guides, on a dotted hexagon floor.
// Colours and motion are the .wire rules in src/sections.css. The hero's field of cash
// (gen-hero-wire.mjs) uses the same boxes in a flat-on projection (proj: 'oblique'), with no floor.

const C30 = Math.cos(Math.PI / 6);
export const f = (n) => (Math.round(n * 10) / 10).toString();

/**
 * One panel's drawing. cls is added to the svg's class (is-paper for the light cards); hr is the
 * side of the floor's hexagons in world units, so they keep their size on screen at a smaller s.
 * proj 'oblique' turns the boxes' left faces flat to the viewer, with depth running up to the right
 * at half scale, so a scene can run along a wide band (recede sets how far each unit of depth moves
 * a point right and up); floor: false leaves the hexagon floor out.
 */
export function scene({ id, W, H = 352, s, ox = W / 2, oy = H * 0.56, cls = '', hr = 0.55, proj = 'iso', recede = [0.5, 0.25], floor: hasFloor = true }) {
  const oblique = proj === 'oblique';
  const items = [];
  const floor = [];
  const over = [];
  /** World (x, y, z) to the panel: x runs down to the right, y down to the left, z up. */
  const P = oblique
    ? (x, y, z = 0) => [ox + (x - y * recede[0]) * s, oy + (y * recede[1] - z) * s]
    : (x, y, z = 0) => [ox + (x - y) * C30 * s, oy + (x + y) * 0.5 * s - z * s];
  /** A point by where it sits across the panel (u) and how near it is (m). */
  const at = oblique ? (u, m) => [u, m] : (u, m) => [(m + u) / 2, (m - u) / 2];
  const pt = (p) => P(...p).map(f).join(' ');
  const poly = (ps, close = true) => 'M' + ps.map(pt).join('L') + (close ? 'Z' : '');
  const add = (depth, svg) => items.push({ depth, svg });
  /** Markup drawn under every object (the floor layer), or over them all. */
  const under = (svg) => floor.push(svg);
  const overlay = (svg) => over.push(svg);
  const defs = [];
  /**
   * An object's group. Pieces with the same obj act together; act marks the ones that do something
   * when the pointer is on them (src/wire-objects.ts), cls and style hook their moves in CSS, and
   * data adds data-* attributes for a script to read.
   */
  const open = (o) => {
    const a = [];
    if (o.obj) a.push(`data-obj="${o.obj}"`);
    if (o.act) a.push('data-act');
    for (const [k, v] of Object.entries(o.data ?? {})) a.push(`data-${k}="${v}"`);
    if (o.cls) a.push(`class="${o.cls}"`);
    if (o.style) a.push(`style="${o.style}"`);
    return a.length ? `<g ${a.join(' ')}>` : '<g>';
  };

  /** A box centred on (u, m), standing on z. Faces are opaque so whatever is behind is hidden. */
  function box(u, m, z, w, d, h, o = {}) {
    const [cx, cy] = at(u, m);
    const x = cx - w / 2;
    const y = cy - d / 2;
    const t = z + h;
    const fc = { l: 'w-l', r: 'w-r', t: 'w-t', ...o.faces };
    const parts = [
      `<path class="${fc.l}" d="${poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]])}" />`,
      `<path class="${fc.r}" d="${poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]])}" />`,
      `<path class="${fc.t}" d="${poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])}" />`,
    ];
    // A bevel: a second outline just inside the top face, as on a base plate.
    if (o.inset) {
      const i = o.inset;
      parts.push(`<path class="w-mark" d="${poly([[x + i, y + i, t], [x + w - i, y + i, t], [x + w - i, y + d - i, t], [x + i, y + d - i, t]])}" />`);
    }
    // Panels (doors, windows, a windscreen) on the left face, or with face 'r' the right one: from/to
    // across it, v0/v1 up it.
    for (const p of o.panels ?? []) {
      const [a0, a1, b0, b1] = [p.from, p.to, z + h * p.v0, z + h * p.v1];
      const q = p.face === 'r'
        ? [[x + w, y + d * a0, b0], [x + w, y + d * a1, b0], [x + w, y + d * a1, b1], [x + w, y + d * a0, b1]]
        : [[x + w * a0, y + d, b0], [x + w * a1, y + d, b0], [x + w * a1, y + d, b1], [x + w * a0, y + d, b1]];
      parts.push(`<path class="${p.cls ?? 'w-pane'}" d="${poly(q)}" />`);
    }
    // Lines across the right face (a sheet standing side-on), from the top down.
    for (const l of o.rlines ?? []) {
      const zz = z + h * l.v;
      parts.push(`<path class="${l.hot ? 'w-hotline' : 'w-text'}" d="${poly([[x + w, y + d * l.from, zz], [x + w, y + d * l.to, zz]], false)}" />`);
    }
    let marks = '';
    // Vertical hatching down the right face.
    if (o.hatch) for (let yy = y + o.hatch; yy < y + d - 0.05; yy += o.hatch) marks += poly([[x + w, yy, z], [x + w, yy, t]], false);
    // Slats across the left face.
    if (o.slats) for (let i = 1; i < o.slats; i++) { const zz = z + (h * i) / o.slats; marks += poly([[x, y + d, zz], [x + w, y + d, zz]], false); }
    if (marks) parts.push(`<path class="w-mark" d="${marks}" />`);
    // Lines of text on the top face, running along x; one can be the vermilion line.
    for (const l of o.lines ?? []) {
      parts.push(`<path class="${l.hot ? 'w-hotline' : 'w-text'}" d="${poly([[x + w * l.from, y + d * l.v, t], [x + w * l.to, y + d * l.v, t]], false)}" />`);
    }
    // A screen: an inset panel on the left face (the one turned to the viewer), inside its bezel.
    if (o.screen) {
      const i = o.screen;
      parts.push(`<path class="w-screen" d="${poly([[x + i, y + d, z + i], [x + w - i, y + d, z + i], [x + w - i, y + d, t - i], [x + i, y + d, t - i]])}" />`);
    }
    // Lines across the left face (an upright sheet), from the top down.
    for (const l of o.faceLines ?? []) {
      const zz = z + h * l.v;
      parts.push(`<path class="${l.hot ? 'w-hotline' : 'w-text'}" d="${poly([[x + w * l.from, y + d, zz], [x + w * l.to, y + d, zz]], false)}" />`);
    }
    // A safe's door and dial on the right face.
    if (o.door) {
      const i = o.door;
      parts.push(`<path class="w-door" d="${poly([[x + w, y + i, z + i], [x + w, y + d - i, z + i], [x + w, y + d - i, t - i], [x + w, y + i, t - i]])}" />`);
      const dc = [x + w, y + d / 2 - 0.15, z + h / 2];
      const ring = (r) => Array.from({ length: 37 }, (_, k) => {
        const a = (k / 36) * Math.PI * 2;
        return [dc[0], dc[1] + r * Math.cos(a), dc[2] + r * Math.sin(a)];
      });
      parts.push(`<path class="w-dial" d="${poly(ring(0.55))}" /><path class="w-mark" d="${poly(ring(0.32))}${poly([[dc[0], dc[1] + 0.85, dc[2]], [dc[0], dc[1] + 1.05, dc[2]]], false)}" />`);
    }
    let body = parts.join('');
    if (o.print) {
      // A sheet coming up out of a slot: clipped at its foot, so it can slide up from below (.w-receipt).
      const foot = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y, z)];
      foot[0][0] -= 1.5;
      foot[2][0] += 1.5;
      const up = foot.map(([px, py]) => [px, py - 400]).reverse();
      defs.push(`<clipPath id="${id}-slot"><path d="M${[...foot, ...up].map((p) => p.map(f).join(' ')).join('L')}Z" /></clipPath>`);
      body = `<g clip-path="url(#${id}-slot)"><g class="w-receipt" style="--rise:${f(h * s)}px">${body}</g></g>`;
    }
    add(o.depth ?? cx + cy + z * 3, `${open(o)}${body}</g>`);
    return { x, y, w, d, top: t, cx, cy };
  }

  /** (x, y) on the floor to the (u, m) things are placed by. */
  const um = (x, y) => [x - y, x + y];

  /** A laptop open toward the viewer: the keyboard, and the screen standing at its back edge. */
  function laptop(u, m, o = {}) {
    const w = o.w ?? 2.6;
    const d = o.d ?? 1.8;
    const base = box(u, m, 0, w, d, 0.14, {
      lines: [{ v: 0.32, from: 0.12, to: 0.88 }, { v: 0.5, from: 0.12, to: 0.88 }, { v: 0.68, from: 0.25, to: 0.75 }],
    });
    const [su, sm] = um(base.cx, base.y + 0.05);
    return box(su, sm, base.top, w, 0.1, o.h ?? 1.7, {
      screen: 0.13,
      faceLines: o.lines,
      depth: base.cx + base.cy + 1,
    });
  }

  /**
   * A store checkout: the counter with its belt, a product riding it, and the register at the far
   * end, its screen turned to the viewer. Returns the register's screen.
   */
  function checkout(u, m, o = {}) {
    const w = o.w ?? 2.8;
    const d = o.d ?? 1.2;
    const counter = box(u, m, 0, w, d, 0.9, {
      slats: 2,
      lines: [{ v: 0.22, from: 0.04, to: 0.66 }, { v: 0.78, from: 0.04, to: 0.66 }],
    });
    const at = (k, j) => um(counter.x + w * k, counter.y + d * j);
    box(...at(0.3, 0.5), counter.top, 0.5, 0.45, 0.38);
    box(...at(0.84, 0.5), counter.top, 0.12, 0.12, 0.3);
    return box(...at(0.84, 0.5), counter.top + 0.3, 0.8, 0.08, 0.6, {
      screen: 0.07,
      faceLines: [{ v: 0.62, from: 0.2, to: 0.75 }, { v: 0.36, from: 0.2, to: 0.6 }],
      depth: counter.cx + counter.cy + counter.top * 3 + 2,
    });
  }

  /** A store shelf: three shelves down its face and stock standing on top. Returns the shelf. */
  function shelf(u, m, o = {}) {
    const w = o.w ?? 2.6;
    const d = o.d ?? 0.9;
    const unit = box(u, m, 0, w, d, o.h ?? 2, { slats: 4 });
    const at = (k) => um(unit.x + w * k, unit.y + d * 0.5);
    [[0.2, 0.5, 0.55], [0.5, 0.42, 0.4], [0.78, 0.5, 0.65]].forEach(([k, s0, h]) => box(...at(k), unit.top, s0, s0, h));
    return unit;
  }

  /** A monitor on its stand, turned to the viewer. */
  function monitor(u, m, o = {}) {
    const foot = box(u, m, 0, 0.9, 0.6, 0.08);
    box(u, m, foot.top, 0.16, 0.16, 0.5);
    return box(u, m, foot.top + 0.5, o.w ?? 2.2, 0.12, o.h ?? 1.5, {
      screen: 0.11,
      faceLines: o.lines,
      depth: foot.cx + foot.cy + 3,
    });
  }

  /**
   * A thin base plate with a bevelled top, that a group of things stands on. It is drawn before
   * anything on it, however far back that sits.
   */
  function plate(u, m, z, w, d, o = {}) {
    const [cx, cy] = at(u, m);
    return box(u, m, z, w, d, o.h ?? 0.2, { inset: 0.16, ...o, depth: o.depth ?? cx - w / 2 + cy - d / 2 + z * 3 - 0.5 });
  }

  /** A ring standing upright, facing the viewer: in the x-z plane at y. */
  const ringXZ = (cx, y, cz, r) => Array.from({ length: 37 }, (_, k) => {
    const a = (k / 36) * Math.PI * 2;
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  });

  /**
   * A shop: its door and window turned to the viewer under a striped awning, and the sign on the
   * roof. hot gives the awning vermilion stripes. Returns the building.
   */
  function store(u, m, z = 0, o = {}) {
    const w = o.w ?? 2.8;
    const d = o.d ?? 2.1;
    const h = o.h ?? 1.9;
    const b = box(u, m, z, w, d, h, { panels: [{ from: 0.38, to: 0.62, v0: 0, v1: 0.46 }] });
    const depth = b.cx + b.cy + z * 3;
    const fy = b.y + d;
    const ha = z + h * 0.76;
    const [p, drop] = [0.5, 0.3];
    let aw = '';
    for (let k = 0; k < 3; k++) {
      const [x0, x1] = [b.x + (w * k) / 3, b.x + (w * (k + 1)) / 3];
      const cls = k % 2 ? 'w-r' : o.hot ? 'w-hot' : 'w-l';
      aw += `<path class="${cls}" d="${poly([[x0, fy, ha], [x1, fy, ha], [x1, fy + p, ha - drop], [x0, fy + p, ha - drop]])}" />`;
    }
    add(depth + 0.01, `<g>${aw}</g>`);
    return b;
  }

  /** A delivery truck heading down to the right: its box, the cab with its windows, the wheels. */
  function truck(u, m, z = 0, o = {}) {
    const L = o.w ?? 3.2;
    const d = o.d ?? 1.2;
    const [cx, cy] = at(u, m);
    const x0 = cx - L / 2;
    const lift = 0.24;
    const body = box(...um(x0 + L * 0.36, cy), z + lift, L * 0.72, d, 1.25);
    const cab = box(...um(x0 + L * 0.865, cy), z + lift, L * 0.25, d * 0.9, 0.85, {
      panels: [{ face: 'r', from: 0.1, to: 0.9, v0: 0.48, v1: 0.86 }],
    });
    let wheels = '';
    for (const wx of [x0 + 0.6, x0 + L * 0.86]) {
      const yy = wx > x0 + L * 0.75 ? cab.y + cab.d : body.y + d;
      wheels += `<path class="w-dial" d="${poly(ringXZ(wx, yy, z + lift, 0.25))}" />`;
    }
    add(cab.cx + cab.cy + (z + lift) * 3 + 0.01, `<g>${wheels}</g>`);
    return body;
  }

  /** A pallet of cartons, two by two and one more on top; hot makes that one's top vermilion. */
  function pallet(u, m, z = 0, o = {}) {
    const [cx, cy] = at(u, m);
    const base = box(u, m, z, 2, 2, 0.24, {
      panels: [0.1, 0.42, 0.74].map((k) => ({ from: k, to: k + 0.16, v0: 0.2, v1: 0.7, cls: 'w-r' })),
    });
    const tape = [{ v: 0.5, from: 0.08, to: 0.92 }];
    for (const [dx, dy] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
      box(...um(cx + dx, cy + dy), base.top, 0.92, 0.92, 0.72, { lines: tape });
    }
    return box(...um(cx - 0.05, cy + 0.05), base.top + 0.72, 0.92, 0.92, 0.72, {
      lines: o.hot ? [] : tape,
      faces: o.hot ? { t: 'w-hot' } : {},
    });
  }

  /** A magnifying glass standing on its handle, its lens turned to the viewer. */
  function magnifier(u, m, o = {}) {
    const [cx, cy] = at(u, m);
    const r = o.r ?? 0.62;
    const zc = o.z ?? 2;
    box(u, m, 0, 0.14, 0.14, zc - r);
    add(cx + cy + 0.01, `<g><path class="w-t" d="${poly(ringXZ(cx, cy, zc, r))}" /><path class="w-pane" d="${poly(ringXZ(cx, cy, zc, r * 0.76))}" /></g>`);
    return [cx, cy, zc];
  }

  /** A dashed rectangle on the floor marking an area. */
  function zone(u, m, w, d) {
    const [cx, cy] = at(u, m);
    const [x, y] = [cx - w / 2, cy - d / 2];
    floor.push(`<path class="w-dash" d="${poly([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]])}" />`);
  }

  /** A dashed box drawn round something, its hidden edges too, like a selection in space. */
  function cage(u, m, z, w, d, h) {
    const [cx, cy] = at(u, m);
    const [x, y, t] = [cx - w / 2, cy - d / 2, z + h];
    const sq = (zz) => [[x, y, zz], [x + w, y, zz], [x + w, y + d, zz], [x, y + d, zz]];
    let e = poly(sq(z)) + poly(sq(t));
    for (const [a, b] of [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]) e += poly([[a, b, z], [a, b, t]], false);
    over.push(`<path class="w-dash" d="${e}" />`);
  }

  /** A dot marking a point, vermilion with hot. */
  const dot = (p, hot = false) => {
    const [a, b] = P(...p);
    over.push(`<circle class="${hot ? 'w-end is-hot' : 'w-end'}" cx="${f(a)}" cy="${f(b)}" r="2.4" />`);
  };

  /**
   * A dotted route along the floor through pts, and coins running it one after another, on a loop
   * (SMIL, no script). With stop, the index of a point in pts, each coin waits there a moment, as at
   * a shop's door. Returns when a coin arrives, every period seconds after phase, for whatever
   * greets it at the end.
   */
  function route(pts, o = {}) {
    const d = poly(pts, false);
    const scr = pts.map((p) => P(...p));
    const segs = scr.slice(1).map((q, i) => Math.hypot(q[0] - scr[i][0], q[1] - scr[i][1]));
    const total = segs.reduce((a, b) => a + b, 0);
    const [n, dur, move, hold] = [o.coins ?? 3, o.dur ?? 6, 0.78, 0.1];
    let keyPoints = '0;1;1';
    let keyTimes = `0;${move + hold};1`;
    if (o.stop != null) {
      const at = segs.slice(0, o.stop).reduce((a, b) => a + b, 0) / total;
      keyPoints = `0;${at.toFixed(3)};${at.toFixed(3)};1;1`;
      keyTimes = `0;${(at * move).toFixed(3)};${(at * move + hold).toFixed(3)};${move + hold};1`;
    }
    const end = move + hold;
    let svg = `<path class="w-guide is-route" d="${d}" />`;
    for (let k = 0; k < n; k++) {
      const begin = `${((k * dur) / n).toFixed(2)}s`;
      svg += `<circle class="w-coin" r="4" opacity="0">`
        + `<animateMotion dur="${dur}s" begin="${begin}" repeatCount="indefinite" calcMode="linear" keyPoints="${keyPoints}" keyTimes="${keyTimes}" path="${d}" />`
        + `<animate attributeName="opacity" dur="${dur}s" begin="${begin}" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.04;${(end - 0.02).toFixed(2)};${(end + 0.02).toFixed(2)};1" />`
        + `</circle>`;
    }
    over.push(svg);
    return { period: dur / n, phase: (end * dur) % (dur / n) };
  }

  /**
   * An upright panel facing the viewer (in the x-z plane), dashed and tinted vermilion, with a
   * wallet drawn on it: where the cash ends up. pulse ({ period, phase }, from route) brightens it
   * as each coin arrives.
   */
  function walletPanel(u, m, z, w, h, o = {}) {
    const [cx, cy] = at(u, m);
    const x = cx - w / 2;
    const F = (a, b) => [x + w * a, cy, z + h * b];
    const rect = (a0, a1, b0, b1) => poly([F(a0, b0), F(a1, b0), F(a1, b1), F(a0, b1)]);
    const pulse = o.pulse
      ? `<animate attributeName="fill-opacity" dur="${o.pulse.period}s" begin="${o.pulse.phase.toFixed(2)}s" repeatCount="indefinite" values="0.3;0.08;0.08" keyTimes="0;0.5;1" />`
      : '';
    const wallet = rect(0.3, 0.7, 0.3, 0.64)
      + poly([F(0.3, 0.64), F(0.58, 0.76), F(0.64, 0.64)], false)
      + rect(0.56, 0.7, 0.42, 0.53);
    add(cx + cy + z * 3, `<g><path class="w-panel" fill-opacity="0.08" d="${rect(0, 1, 0, 1)}">${pulse}</path><path class="w-icon" d="${wallet}" /></g>`);
    return { x, y: cy, w, top: z + h, cx, cy };
  }

  /** A coin: a short cylinder; the top one of a stack can be the vermilion one. */
  function cylinder(cx, cy, z, r, h, o = {}) {
    const [bx, by] = P(cx, cy, z);
    const [, ty] = P(cx, cy, z + h);
    const rx = r * s * Math.SQRT2 * C30;
    const ry = r * s * Math.SQRT2 * 0.5;
    return `<path class="w-r" d="M${f(bx - rx)} ${f(ty)}L${f(bx - rx)} ${f(by)}A${f(rx)} ${f(ry)} 0 0 0 ${f(bx + rx)} ${f(by)}L${f(bx + rx)} ${f(ty)}Z" /><ellipse class="${o.hot ? 'w-hot' : 'w-t'}" cx="${f(bx)}" cy="${f(ty)}" rx="${f(rx)}" ry="${f(ry)}" />`;
  }

  function coins(cx, cy, z, n, o = {}) {
    const r = o.r ?? 0.62;
    const th = o.th ?? 0.2;
    let svg = '';
    // solid: the stack as one plain cylinder, only the top coin drawn on its own.
    if (o.solid) {
      const top = cylinder(cx, cy, z + (n - 1) * th, r, th, { hot: o.hot });
      svg = cylinder(cx, cy, z, r, (n - 1) * th) + (o.hot ? `<g class="w-drop"${o.delay ? ` style="animation-delay:${o.delay}s"` : ''}>${top}</g>` : top);
      add(cx + cy + z * 3, `${open(o)}${svg}</g>`);
      return [cx, cy, z + n * th];
    }
    for (let i = 0; i < n; i++) {
      const coin = cylinder(cx, cy, z + i * th, r, th, { hot: o.hot && i === n - 1 });
      // The vermilion coin on top keeps dropping onto the stack (.w-drop).
      svg += o.hot && i === n - 1 ? `<g class="w-drop"${o.delay ? ` style="animation-delay:${o.delay}s"` : ''}>${coin}</g>` : coin;
    }
    add(cx + cy + z * 3, `${open(o)}${svg}</g>`);
    return [cx, cy, z + n * th];
  }

  /**
   * A hexagonal prism: a crate, a plate, a tile or a token. ribs draws vertical lines down each
   * visible side, slats horizontal ones round it; seq lights its top vermilion in turn (.w-seq).
   */
  function hex(u, m, z, r, h, o = {}) {
    const [cx, cy] = at(u, m);
    const rot = o.rot ?? 0;
    const v = Array.from({ length: 6 }, (_, i) => {
      const a = rot + (i * Math.PI) / 3;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
    let svg = '';
    let marks = '';
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3 + Math.PI / 6;
      if (Math.cos(a) + Math.sin(a) <= 1e-6) continue;
      const [p, q] = [v[i], v[(i + 1) % 6]];
      const cls = Math.cos(a) > Math.sin(a) ? 'w-r' : 'w-l';
      svg += `<path class="${cls}" d="${poly([[...p, z], [...q, z], [...q, z + h], [...p, z + h]])}" />`;
      for (let k = 1; k < (o.slats ?? 0); k++) {
        const zz = z + (h * k) / o.slats;
        marks += poly([[...p, zz], [...q, zz]], false);
      }
      for (let k = 1; k < (o.ribs ?? 0); k++) {
        const t = k / o.ribs;
        const w = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        marks += poly([[...w, z + 0.12], [...w, z + h - 0.12]], false);
      }
    }
    if (marks) svg += `<path class="w-mark" d="${marks}" />`;
    const top = o.hot ? 'w-hot' : o.seq != null ? `w-t w-seq${o.last ? ' is-last' : ''}` : 'w-t';
    const delay = o.seq ? ` style="animation-delay:${o.seq * 1.2}s"` : '';
    svg += `<path class="${top}"${delay} d="${poly(v.map((p) => [...p, z + h]))}" />`;
    if (o.inner) svg += `<path class="${o.hot ? 'w-hotmark' : 'w-mark'}" d="${poly(v.map((p) => [cx + (p[0] - cx) * o.inner, cy + (p[1] - cy) * o.inner, z + h]))}" />`;
    add(o.depth ?? cx + cy + z * 3, `${open(o)}${svg}</g>`);
    return { cx, cy, top: z + h };
  }

  /** A dashed hexagon on the floor with square handles at its corners, like a selection. */
  function outline(u, m, r, rot = 0) {
    const [cx, cy] = at(u, m);
    const v = Array.from({ length: 6 }, (_, i) => [cx + r * Math.cos(rot + (i * Math.PI) / 3), cy + r * Math.sin(rot + (i * Math.PI) / 3), 0]);
    const handles = v.map((p) => { const [a, b] = P(...p); return `<rect class="w-handle" x="${f(a - 2.5)}" y="${f(b - 2.5)}" width="5" height="5" />`; }).join('');
    floor.push(`<path class="w-dash" d="${poly(v)}" />${handles}`);
  }

  let travelers = 0;
  /**
   * A dashed path that rises in an arc between two points, with a dot at each end. With from, a
   * vermilion dot travels it when that object is set off (src/wire-objects.ts); to names the object
   * it lands on, which then plays its own part; delay holds it back while the first part plays.
   */
  function arc(a, b, lift, o = {}) {
    const ps = Array.from({ length: 49 }, (_, i) => {
      const t = i / 48;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + lift * Math.sin(Math.PI * t)];
    });
    const [ex, ey] = P(...b);
    const [sx, sy] = P(...a);
    const d = poly(ps, false);
    let traveler = '';
    if (o.from) {
      const tid = `${id}-t${travelers++}`;
      traveler = `<circle class="w-traveler" r="3.2"><animateMotion id="${tid}" data-from="${o.from}"${o.to ? ` data-to="${o.to}"` : ''} data-delay="${o.delay ?? 0}" data-dur="1.1" dur="1.1s" begin="indefinite" fill="freeze" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.45 0 0.25 1" path="${d}" /></circle>`;
    }
    over.push(`<path class="w-arc" d="${d}" /><circle class="w-end" cx="${f(sx)}" cy="${f(sy)}" r="2.2" /><circle class="${o.hot ? 'w-end is-hot' : 'w-end'}" cx="${f(ex)}" cy="${f(ey)}" r="2.6" />${traveler}`);
  }

  /** A straight dashed guide between two points. */
  const guide = (a, b, o = {}) => over.push(`<path class="w-guide${o.flow ? ' is-flow' : ''}" d="${poly([a, b], false)}" />`);

  function svg() {
    // A floor of small dotted hexagons (side HR), laid out in world space so it lies flat in the
    // same projection as the objects. Each hexagon draws only its three far edges (the near three
    // belong to its neighbours), so every edge is drawn once and the dots stay even.
    const HR = hr;
    let hexes = '';
    for (let i = -80; hasFloor && i <= 80; i++) {
      for (let j = -80; j <= 80; j++) {
        const cx = i * 1.5 * HR;
        const cy = (j + (i & 1 ? 0.5 : 0)) * Math.sqrt(3) * HR;
        const [px, py] = P(cx, cy);
        if (px < -30 || px > W + 30 || py < -30 || py > H + 30) continue;
        hexes += poly(Array.from({ length: 4 }, (_, k) => [cx + HR * Math.cos((k * Math.PI) / 3), cy + HR * Math.sin((k * Math.PI) / 3), 0]), false);
      }
    }
    items.sort((p, q) => p.depth - q.depth);
    return [
      `<svg class="wire${cls ? ` ${cls}` : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`,
      ...(hasFloor
        ? [
          `<defs>${defs.join('')}<radialGradient id="${id}-g" cx="0.5" cy="0.56" r="0.62"><stop offset="0.45" stop-color="#fff" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></radialGradient>`,
          `<mask id="${id}-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${id}-g)" /></mask></defs>`,
          `<g mask="url(#${id}-fade)"><path class="w-grid is-hex" d="${hexes}" /></g>`,
        ]
        : [defs.length ? `<defs>${defs.join('')}</defs>` : '']),
      floor.join(''),
      items.map((i) => i.svg).join(''),
      over.join(''),
      `</svg>`,
    ].join('');
  }

  return {
    P, at, um, box, plate, laptop, monitor, checkout, shelf, store, truck, pallet, magnifier,
    coins, hex, outline, zone, cage, dot, route, walletPanel, arc, guide, svg,
    poly, add, under, overlay,
  };
}
