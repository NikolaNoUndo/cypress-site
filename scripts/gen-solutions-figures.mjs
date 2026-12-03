// Generates the three isometric Solutions figures in dark-grid.html (the <svg class="sol-iso"> blocks).
// Run: node scripts/gen-solutions-figures.mjs, then paste each <svg> over its counterpart.
const ISO = 'matrix(0.894 -0.447 0.894 0.447 0 0)';
const f = (n) => (Math.round(n * 10) / 10).toString();

function scene(ox, oy) {
  const P = (u, v) => ({ x: ox + 0.894 * (u + v), y: oy + 0.447 * (v - u) });
  const pt = (p) => `${f(p.x)} ${f(p.y)}`;
  /** A path through floor points: ['M',[u,v]], ['L',[u,v]], ['C',[u,v],[u,v],[u,v]] */
  const path = (...segs) => segs.map(([cmd, ...ps]) => cmd + ps.map((p) => pt(P(...p))).join(' ')).join('');
  function corners(c, w) {
    const h = w / 2;
    return [
      { x: c.x - w / 2, y: c.y }, { x: c.x - w / 4, y: c.y - h / 2 }, { x: c.x + w / 4, y: c.y - h / 2 },
      { x: c.x + w / 2, y: c.y }, { x: c.x + w / 4, y: c.y + h / 2 }, { x: c.x - w / 4, y: c.y + h / 2 },
    ];
  }
  const wall = (a, b, d) => `M${pt(a)}L${pt(b)}V${f(b.y + d)}L${f(a.x)} ${f(a.y + d)}Z`;
  /** A hex prism standing on floor point (u,v), its icon laid flat on the top face. */
  function prism(u, v, { w = 48, h = 14, hot = false, icon = '', iconCls = 'f-icon', layers = 0, part = '' } = {}) {
    const base = P(u, v);
    const c = corners({ x: base.x, y: base.y - h }, w);
    let lines = '';
    for (let i = 1; i <= layers; i++) {
      const dy = (h * i) / (layers + 1);
      lines += `M${f(c[0].x)} ${f(c[0].y + dy)}L${f(c[5].x)} ${f(c[5].y + dy)}H${f(c[4].x)}L${f(c[3].x)} ${f(c[3].y + dy)}`;
    }
    const top = { x: base.x, y: base.y - h };
    return [
      `<g class="sx-prism${hot ? ' is-hot' : ''}"${part ? ` data-part="${part}"` : ''}>`,
      `<path class="sx-wall" d="${wall(c[0], c[5], h)}${wall(c[5], c[4], h)}${wall(c[4], c[3], h)}" />`,
      `<path class="sx-shade" d="${wall(c[4], c[3], h)}" />`,
      lines ? `<path class="sx-layer" d="${lines}" />` : '',
      `<polygon class="sx-top" points="${c.map((p) => `${f(p.x)},${f(p.y)}`).join(' ')}" />`,
      icon ? `<g class="${iconCls} sx-icon" transform="translate(${f(top.x)} ${f(top.y - 8 * 1.35 * Math.min(1.25, w / 50))}) scale(${f(1.35 * Math.min(1.25, w / 50))}) translate(-12 -12)">${icon}</g>` : '',
      `</g>`,
    ].join('');
  }
  /** A small contact laid on the floor: a circle seen in isometric. */
  const contact = (u, v, r = 4) => {
    const p = P(u, v);
    return `<ellipse class="f-box" cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(r * 1.265)}" ry="${f(r * 0.632)}" />`;
  };
  return { P, pt, path, prism, contact };
}

const floor = (w, h, m) => `<rect width="${w}" height="${h}" fill="url(#sol-floor)" mask="url(#${m})" />`;

const ICON = {
  spark: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />',
  check: '<path d="M6.5 12.5l3.5 3.5L17.5 8.5" />',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" />',
  invoice: '<path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6" />',
  cross: '<path d="M12 6v12M6 12h12" />',
  person: '<circle cx="9" cy="8" r="3.5" /><path d="M3 19a6 6 0 0 1 11-3.3M15.5 17.5l2 2 4-4" />',
  box: '<path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7zM4.5 7.7L12 12l7.5-4.3M12 12v8.5" />',
};

// 1. Deductions run into the AI agent, and the invalid one comes out paid.
{
  const s = scene(330, 196);
  const fan = (v) => s.path(['M', [-480, v]], ['L', [-210, v]], ['C', [-110, v], [-120, 0], [-40, 0]], ['L', [0, 0]]);
  const vs = [-110, -55, 0, 55, 110];
  const route = (cls, name) => (d) => `<path class="${cls}" data-route="${name}" d="${d}" />`;
  const wires = vs.filter((_, i) => i !== 2 && i !== 3).map(fan).map(route('f-wire', 'valid')).join('');
  const hot = [fan(0), fan(55)].map(route('f-hot', 'invalid')).join('');
  const out = s.path(['M', [0, 0]], ['L', [200, 0]]);
  console.log(`<!-- 1 -->
<svg class="sol-iso" data-story="recover" viewBox="0 0 640 352" preserveAspectRatio="xMidYMid meet">
  ${floor(640, 352, 'sol-fade-w')}
  <g class="f-step" style="--d: 0ms" mask="url(#sol-fade-w)">
    ${wires}
    ${hot}
  </g>
  <g class="f-step" style="--d: 500ms"><path class="f-hot" data-route="out" d="${out}" /></g>
  <g class="f-motion"></g>
  <g class="f-step" style="--d: 250ms">${s.prism(0, 0, { w: 84, h: 40, layers: 4, icon: ICON.spark, iconCls: 'f-icon f-icon-paper', part: 'agent' })}</g>
  <g class="f-step" style="--d: 500ms">${s.prism(200, 0, { w: 66, h: 18, hot: true, icon: ICON.check, iconCls: 'f-icon f-icon-paper', part: 'paid' })}</g>
</svg>`);
}

// 2. Payments matched to invoices; the short one stops at the flag.
{
  const s = scene(46, 190);
  const U = 140;
  const V = 62;
  const cross = `<path class="f-wire" data-route="match" data-to="doc-2" d="${s.path(['M', [0, 0]], ['C', [U / 2, 0], [U / 2, V], [U, V]])}" />
    <path class="f-wire" data-route="match" data-to="doc-1" d="${s.path(['M', [0, V]], ['C', [U / 2, V], [U / 2, 0], [U, 0]])}" />`;
  const prisms = [0, V, 2 * V].map((v) => s.prism(0, v, { w: 52, h: 14, icon: ICON.cash })).join('') +
    [0, V].map((v, i) => s.prism(U, v, { w: 52, h: 14, icon: ICON.invoice, part: `doc-${i + 1}` })).join('');
  console.log(`<!-- 2 -->
<svg class="sol-iso" data-story="match" viewBox="0 0 320 352" preserveAspectRatio="xMidYMid meet">
  ${floor(320, 352, 'sol-fade-s')}
  <g class="f-step" style="--d: 300ms">
    ${cross}
  </g>
  <g class="f-step" style="--d: 600ms">
    <path class="f-hot" data-route="short" d="${s.path(['M', [0, 2 * V]], ['L', [U / 2, 2 * V]])}" />
    <path class="f-hot f-dashed f-live" data-route="flag" d="${s.path(['M', [U / 2, 2 * V]], ['L', [U, 2 * V]])}" />
  </g>
  <g class="f-motion"></g>
  <g class="f-step" style="--d: 0ms">
    ${prisms}
    <g class="sx-flagged">${s.prism(U, 2 * V, { w: 52, h: 14, icon: ICON.invoice, iconCls: 'f-icon f-icon-hot', part: 'flag' })}</g>
  </g>
  <g class="f-step" style="--d: 600ms">
    ${s.prism(U / 2, 2 * V, { w: 46, h: 14, hot: true, icon: ICON.cross, iconCls: 'f-icon f-icon-paper', part: 'check' })}
  </g>
</svg>`);
}

// 3. Recovered cash waits behind your approval, then goes to inventory.
{
  const s = scene(50, 240);
  const A = 92;
  const B = 146;
  const hinge = s.P(A, 0);
  const tip = s.P(B - 4, 0);
  console.log(`<!-- 3 -->
<svg class="sol-iso" data-story="cash" viewBox="0 0 320 352" preserveAspectRatio="xMidYMid meet">
  ${floor(320, 352, 'sol-fade-s')}
  <g class="f-step" style="--d: 0ms">
    <path class="f-line f-dashed" data-route="approve" d="${s.path(['M', [(A + B) / 2, -110]], ['L', [(A + B) / 2, 0]])}" />
    <path class="f-line" data-route="cash-in" d="${s.path(['M', [0, 0]], ['L', [A, 0]])}" />
    ${s.contact(A, 0).replace('class="f-box" ', 'class="f-box" data-part="hinge" ')}${s.contact(B, 0)}
    <path class="f-lever" style="transform-origin: ${f(hinge.x)}px ${f(hinge.y)}px" d="M${s.pt(s.P(A + 4, 0))}L${s.pt(tip)}" />
    <g class="f-motion"></g>
    ${s.prism((A + B) / 2, -110, { w: 58, h: 14, icon: ICON.person, part: 'person' })}
    ${s.prism(0, 0, { w: 56, h: 16, icon: ICON.cash, iconCls: 'f-icon f-icon-paper' })}
  </g>
  <g class="f-step" style="--d: 1200ms">
    <path class="f-hot f-live" data-route="cash-out" d="${s.path(['M', [B + 4, 0]], ['L', [236, 0]])}" />
    ${s.prism(236, 0, { w: 64, h: 18, hot: true, icon: ICON.box, iconCls: 'f-icon f-icon-paper', part: 'box' })}
  </g>
</svg>`);
}
