// Generates the three isometric How it works figures (Connect, Recover, Grow) for dark-grid.html,
// in the light style of the Industries cards: hex prisms on the faint hex floor, icons laid flat on
// their tops. Run `node scripts/gen-steps-figures.mjs` and paste each <svg class="st-iso"> over the
// one in its step. The photo version is in archive/how-it-works-photos.*. Amounts are illustrative.
const ISO = 'matrix(0.894 -0.447 0.894 0.447 0 0)';
const f = (n) => (Math.round(n * 10) / 10).toString();
const W = 400;
const H = 480;

function scene(ox, oy) {
  const P = (u, v) => ({ x: ox + 0.894 * (u + v), y: oy + 0.447 * (v - u) });
  const pt = (p) => `${f(p.x)} ${f(p.y)}`;
  const line = (...ps) => ps.map((p, i) => (i ? 'L' : 'M') + pt(P(...p))).join('');
  function corners(c, w) {
    return [
      { x: c.x - w / 2, y: c.y }, { x: c.x - w / 4, y: c.y - w / 4 }, { x: c.x + w / 4, y: c.y - w / 4 },
      { x: c.x + w / 2, y: c.y }, { x: c.x + w / 4, y: c.y + w / 4 }, { x: c.x - w / 4, y: c.y + w / 4 },
    ];
  }
  const wall = (a, b, d) => `M${pt(a)}L${pt(b)}V${f(b.y + d)}L${f(a.x)} ${f(a.y + d)}Z`;
  /** A hex prism standing on floor point (u,v), h tall, its icon laid flat on the top face. */
  function prism(u, v, { w = 64, h = 16, hot = false, icon = '', cls = '' } = {}) {
    const base = P(u, v);
    const top = { x: base.x, y: base.y - h };
    const c = corners(top, w);
    let lines = '';
    for (let dy = 10; dy < h - 3; dy += 10) {
      lines += `M${f(c[0].x)} ${f(c[0].y + dy)}L${f(c[5].x)} ${f(c[5].y + dy)}H${f(c[4].x)}L${f(c[3].x)} ${f(c[3].y + dy)}`;
    }
    const s = Math.min(1.5, w / 46);
    return [
      `<g${cls ? ` class="${cls}"` : ''}>`,
      `<path class="hive-wall" d="${wall(c[0], c[5], h)}${wall(c[5], c[4], h)}${wall(c[4], c[3], h)}" />`,
      `<path class="hex-shade" d="${wall(c[4], c[3], h)}" />`,
      lines ? `<path class="hive-line" d="${lines}" />` : '',
      `<polygon class="${hot ? 'hive-top is-flag' : 'hive-top'}" points="${c.map((p) => `${f(p.x)},${f(p.y)}`).join(' ')}" />`,
      icon ? `<g class="st-icon${hot ? ' st-icon-on' : ''}" transform="translate(${f(top.x)} ${f(top.y)}) ${ISO} scale(${f(s)}) translate(-12 -12)">${icon}</g>` : '',
      `</g>`,
    ].join('');
  }
  /** Text laid flat on the floor, starting at (u,v) and running along u. */
  const label = (u, v, text, cls = 'iso-label') => {
    const p = P(u, v);
    return `<text class="${cls}" transform="translate(${f(p.x)} ${f(p.y)}) ${ISO}">${text}</text>`;
  };
  /** A plain label under (or over) a token, reading straight across. */
  const tag = (x, y, text, cls = 'iso-text') => `<text class="${cls}" x="${f(x)}" y="${f(y)}" text-anchor="middle">${text}</text>`;
  /** Floor (u,v) of a screen offset from the scene origin. */
  const uv = (x, y) => [(x / 0.894 - y / 0.447) / 2, (x / 0.894 + y / 0.447) / 2];
  return { P, pt, line, prism, label, tag, uv };
}

const ICON = {
  spark: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />',
  erp: '<ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />',
  edi: '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5" />',
  portal: '<path d="M3 10l2-5h14l2 5zM5 10v10h14V10M10 20v-5h4v5" />',
  inbox: '<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1.5 3h5l1.5-3h5" />',
  search: '<circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" />',
  doc: '<path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6" />',
  send: '<path d="M21 3L3 10.5l7 3 3 7.5zM10 13.5L21 3" />',
  box: '<path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7zM4.5 7.7L12 12l7.5-4.3M12 12v8.5" />',
  megaphone: '<path d="M4 10v4h3l8 4V6l-8 4zM18.5 9a4 4 0 0 1 0 6" />',
  rocket: '<path d="M12 3c3 2.2 5 5.6 5 9.2L15.2 16H8.8L7 12.2C7 8.6 9 5.2 12 3zM9.5 16l-2.5 4.5M14.5 16l2.5 4.5" /><circle cx="12" cy="10" r="1.8" />',
};

const svg = (name, body) => `<!-- ${name} -->
<svg class="b-iso st-iso" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
  <rect width="${W}" height="${H}" fill="url(#step-floor)" mask="url(#step-fade)" />
  ${body}
</svg>`;

// 1. Connect: the ERP, EDI and retailer portals wired into Cypress; the inbox still connecting.
{
  const ox = 200;
  const oy = 262;
  const s = scene(ox, oy);
  const w = 80;
  const src = [
    { x: 0, y: -150, name: 'ERP', icon: ICON.erp, over: true },
    { x: -138, y: 0, name: 'Portals', icon: ICON.portal },
    { x: 138, y: 0, name: 'EDI', icon: ICON.edi },
    { x: 0, y: 132, name: 'Inbox', icon: ICON.inbox, pending: true },
  ];
  const wire = (x) => s.line(s.uv(x.x, x.y), [0, 0]);
  const token = (x) => {
    const [u, v] = s.uv(x.x, x.y);
    const y = x.over ? oy + x.y - 18 - w / 4 - 12 : oy + x.y + w / 4 + 22;
    return s.prism(u, v, { w, h: 18, icon: x.icon, cls: x.pending ? 'st-pending' : '' }) +
      s.tag(ox + x.x, y, x.name, x.pending ? 'iso-label' : 'iso-text') +
      (x.pending ? s.tag(ox + x.x, y + 16, 'Connecting…', 'iso-label') : '');
  };
  console.log(svg('Connect', `<path class="st-wire" d="${src.filter((x) => !x.pending).map(wire).join('')}" />
  <path class="st-wire st-wire-off" d="${src.filter((x) => x.pending).map(wire).join('')}" />
  ${src.filter((x) => x.y < 0).map(token).join('')}
  ${s.prism(0, 0, { w: 108, h: 70, icon: ICON.spark })}
  ${src.filter((x) => x.y >= 0).map(token).join('')}`));
}

// 2. Recover: the deduction found, its backup pulled, the dispute filed, each step taller than the last.
{
  const ox = 120;
  const oy = 300;
  const s = scene(ox, oy);
  const w = 82;
  const stepsAt = [
    { x: 0, y: 0, h: 20, name: 'Found', icon: ICON.search },
    { x: 92, y: -46, h: 56, name: 'Backup', icon: ICON.doc },
    { x: 184, y: -92, h: 100, name: 'Disputed', icon: ICON.send, hot: true },
  ];
  const path = s.line(...stepsAt.map((x) => s.uv(x.x, x.y)));
  const sheet = s.P(...s.uv(-74, 106));
  console.log(svg('Recover', `<path class="st-wire" d="${path}" />
  ${[...stepsAt].reverse().map((x) => s.prism(...s.uv(x.x, x.y), { w, h: x.h, hot: x.hot, icon: x.icon })).join('')}
  ${stepsAt.map((x) => s.tag(ox + x.x, oy + x.y + w / 4 + 20, x.name, x.hot ? 'iso-text iso-text-hot' : 'iso-text')).join('')}
  <g transform="translate(${f(sheet.x)} ${f(sheet.y)}) ${ISO}">
    <rect class="iso-sheet" width="190" height="92" />
    <text class="iso-label" x="12" y="20">Case 4821 · Retailer</text>
    <text class="iso-text st-figure" x="12" y="47">$3,240 shortage</text>
    <path class="st-rule" d="M12 62H178" />
    <text class="iso-label" x="12" y="80">Awaiting your approval</text>
  </g>`));
}

// 3. Grow: this quarter's recovered cash, a tall column, and what it goes to next.
{
  const ox = 200;
  const oy = 262;
  const s = scene(ox, oy);
  const w = 92;
  const H = 150;
  const uses = [
    { x: -128, y: 96, name: 'Inventory', icon: ICON.box },
    { x: 0, y: 136, name: 'Marketing', icon: ICON.megaphone },
    { x: 128, y: 96, name: 'Next launch', icon: ICON.rocket },
  ];
  const wires = uses.map((x) => s.line([0, 0], s.uv(x.x, x.y))).join('');
  const topY = oy - H;
  console.log(svg('Grow', `<path class="st-wire" d="${wires}" />
  ${s.prism(0, 0, { w, h: H, hot: true })}
  ${uses.map((x) => s.prism(...s.uv(x.x, x.y), { w: 72, h: 18, icon: x.icon }) + s.tag(ox + x.x, oy + x.y + 18 + 22, x.name)).join('')}
  <path class="hex-guide" d="M${f(ox + w / 2 + 6)} ${f(topY)}H${f(ox + w / 2 + 30)}" />
  <text class="chart-figure st-big" x="${f(ox + w / 2 + 36)}" y="${f(topY + 9)}">$184K</text>
  <text class="iso-label" x="${f(ox + w / 2 + 36)}" y="${f(topY + 28)}">this quarter</text>`));
}