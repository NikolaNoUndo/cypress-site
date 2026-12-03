/**
 * The dark hero's background: a slowly turning web of the places deductions come from
 * (invoices, proofs of delivery, retailer portals, remittances, promos). Nodes nearer the
 * camera grow and blur, some icons sit on a soft glow of their own colour, a few loose glows
 * float out of focus, vermilion nodes send pulses along their links, the web leans toward the
 * pointer, and the middle fades out so the headline stays clear.
 */

/** 24px stroke glyphs, drawn small as the web's nodes. */
const GLYPHS = {
  invoice: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h4',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
  truck: 'M2 6h12v10H2z M14 9h4l3 3.5V16h-7 M5 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  box: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z M3 7.5l9 4.5 9-4.5 M12 12v9',
  store: 'M4 9 5.5 4h13L20 9 M5 9v11h14V9 M3 9h18 M10 20v-5h4v5',
  dollar: 'M12 3v18 M16.5 7.5c0-1.8-2-3-4.5-3s-4.5 1.2-4.5 3.2c0 4.3 9 2.3 9 6.6 0 2-2 3.2-4.5 3.2s-4.5-1.2-4.5-3',
  percent: 'M19 5 5 19 M5 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M15 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  tag: 'M3 12V3h9l9 9-9 9z M7 7.5a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0',
  check: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M8.5 12l2.5 2.5 4.5-5',
  flag: 'M5 21V4 M5 4h12l-2.5 4L17 12H5',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',
  bank: 'M3 10 12 4l9 6 M5 10v8 M9.5 10v8 M14.5 10v8 M19 10v8 M3 20h18',
  mail: 'M3 6h18v12H3z M3 6l9 7 9-7',
  barcode: 'M4 5v14 M7 5v14 M9.5 5v14 M13 5v14 M16 5v14 M18.5 5v14 M20.5 5v14',
  chart: 'M4 20V4 M4 20h16 M8 16v-4 M12 16V8 M16 16v-6',
} as const;

type Glyph = keyof typeof GLYPHS;
const GLYPH_NAMES = Object.keys(GLYPHS) as Glyph[];

// A few colours from the brand palette (Colour Palette board, page 05), not all of them:
// Offwhite carries the web, Stone sits behind it, and Vermilion stays the one thing to notice.
const OFFWHITE = '#f8f7f4';
const STONE = '#bab9b5';
const VERMILION = '#e2461f';
const INK = '#141414';
/** Hairline is the board's rule colour: the web's links. */
const HAIRLINE = '#e7e7e7';

/** Colours for the quiet (non-vermilion) nodes, with how often each is picked. */
const QUIET: [string, number][] = [
  [OFFWHITE, 0.7],
  [STONE, 0.3],
];

function pick(roll: number) {
  let total = 0;
  for (const [color, share] of QUIET) {
    total += share;
    if (roll < total) return color;
  }
  return QUIET[0][0];
}

/** Sprites hold a 48px glyph in a 96px canvas, leaving room for the blur. */
const SPRITE = 96;
const GLYPH = 48;
/** Blur per depth step, in sprite pixels: in focus, then three steps out of focus. */
const BLURS = [0, 1.5, 3, 5];
/** Projected scale at the far and near ends of the web, for the depth of field. */
const FAR = 0.78;
const NEAR = 1.39;
/** Halo sprites are drawn once at this size and scaled. */
const HALO = 64;

interface Node {
  x: number;
  y: number;
  z: number;
  /** Null for a plain dot, or for a loose glow. */
  glyph: Glyph | null;
  /** A loose, out-of-focus glow with no icon: size is its radius. */
  glow: boolean;
  /** Icons only: a soft glow of the icon's colour behind it. */
  halo: boolean;
  /** Icons only: extra blur steps, so some read soft even in the focal plane. */
  soft: number;
  color: string;
  /** Drawn as a filled rounded tile with the glyph knocked out, like an app icon. */
  tile: boolean;
  size: number;
  alpha: number;
  hot: boolean;
  phase: number;
  drift: number;
  px: number;
  py: number;
  s: number;
}

interface Link {
  a: number;
  b: number;
  alpha: number;
  dashed: boolean;
}

interface Pulse {
  from: number;
  to: number;
  born: number;
  duration: number;
}

/** A deterministic random source, so the web keeps its shape across resizes. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function startHeroNetwork(canvas: HTMLCanvasElement, copy: HTMLElement): () => void {
  const parent = canvas.parentElement;
  const context = canvas.getContext('2d');
  if (!parent || !context) return () => {};
  const hero = parent;
  const ctx = context;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  ctx.filter = 'blur(1px)';
  const canBlur = ctx.filter === 'blur(1px)';
  ctx.filter = 'none';

  const sprites = new Map<string, HTMLCanvasElement>();
  const paths = new Map<Glyph, Path2D>();

  let width = 0;
  let height = 0;
  let dpr = 1;
  let camera = 1;
  let nodes: Node[] = [];
  let order: Node[] = [];
  let links: Link[] = [];
  let hotLinks: Link[] = [];
  let pulses: Pulse[] = [];
  let centre = { x: 0, y: 0, rx: 1, ry: 1 };
  let centreFade: CanvasGradient | null = null;
  let bottomFade: CanvasGradient | null = null;
  let topFade: CanvasGradient | null = null;

  const born = performance.now();
  let yaw = 0;
  let pitch = 0;
  let aimYaw = 0;
  let aimPitch = 0;
  let visible = false;
  let frame = 0;
  let lastPulse = 0;

  /** A soft radial glow in one colour, fading to nothing at the edge. */
  function halo(color: string) {
    const key = `halo|${color}`;
    const cached = sprites.get(key);
    if (cached) return cached;
    const image = document.createElement('canvas');
    image.width = HALO;
    image.height = HALO;
    const g = image.getContext('2d');
    if (!g) return image;
    const r = parseInt(color.slice(1, 3), 16);
    const gr = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    const fill = g.createRadialGradient(HALO / 2, HALO / 2, 0, HALO / 2, HALO / 2, HALO / 2);
    fill.addColorStop(0, `rgba(${r}, ${gr}, ${b}, 1)`);
    fill.addColorStop(0.35, `rgba(${r}, ${gr}, ${b}, 0.5)`);
    fill.addColorStop(1, `rgba(${r}, ${gr}, ${b}, 0)`);
    g.fillStyle = fill;
    g.fillRect(0, 0, HALO, HALO);
    sprites.set(key, image);
    return image;
  }

  function sprite(glyph: Glyph, color: string, tile: boolean, level: number) {
    const key = `${glyph}|${color}|${tile}|${level}`;
    const cached = sprites.get(key);
    if (cached) return cached;

    const image = document.createElement('canvas');
    image.width = SPRITE;
    image.height = SPRITE;
    const g = image.getContext('2d');
    if (!g) return image;
    if (level && canBlur) g.filter = `blur(${BLURS[level]}px)`;
    const inset = (SPRITE - GLYPH) / 2;
    g.translate(inset, inset);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (tile) {
      g.fillStyle = color;
      g.beginPath();
      g.roundRect(0, 0, GLYPH, GLYPH, GLYPH * 0.24);
      g.fill();
      g.translate(GLYPH * 0.2, GLYPH * 0.2);
      g.scale((GLYPH * 0.6) / 24, (GLYPH * 0.6) / 24);
      g.strokeStyle = INK;
      g.lineWidth = 2.2;
    } else {
      g.scale(GLYPH / 24, GLYPH / 24);
      g.strokeStyle = color;
      g.lineWidth = 1.8;
    }
    let path = paths.get(glyph);
    if (!path) {
      path = new Path2D(GLYPHS[glyph]);
      paths.set(glyph, path);
    }
    g.stroke(path);
    sprites.set(key, image);
    return image;
  }

  /** Scatters the web: clustered toward the sides, thin behind the headline. */
  function build() {
    const random = seeded(0x5eed);
    const spread = () => random() + random() - 1;
    const small = width < 640;
    const count = Math.round(Math.min(240, Math.max(80, (width * height) / 6500)));
    const spanX = width * 0.64;
    const spanY = height * 0.6;
    const spanZ = width * 0.45;
    const clusters = Array.from({ length: 8 }, () => ({ x: spread() * 1.1, y: spread() * 1.1 }));

    nodes = [];
    while (nodes.length < count) {
      const cluster = random() < 0.55 ? clusters[Math.floor(random() * clusters.length)] : null;
      const x = cluster ? cluster.x + spread() * 0.2 : random() * 2 - 1;
      const y = cluster ? cluster.y + spread() * 0.28 : random() * 2 - 1;
      if (Math.abs(x) > 1.05 || Math.abs(y) > 1.05) continue;
      if (Math.hypot(x / 0.5, y / 0.6) < 1 && random() > 0.22) continue;

      const icon = random() < 0.5;
      const roll = random();
      const hot = icon && roll < 0.24;
      nodes.push({
        x: x * spanX,
        y: y * spanY,
        z: (random() * 2 - 1) * spanZ,
        glyph: icon ? GLYPH_NAMES[Math.floor(random() * GLYPH_NAMES.length)] : null,
        glow: false,
        // Every vermilion icon glows; a few paper ones do too.
        halo: icon && (hot || random() < 0.15),
        soft: icon && random() < 0.12 ? 1 : 0,
        color: hot ? VERMILION : pick(random()),
        tile: icon && random() < 0.26,
        size: icon ? (15 + random() * 10) * (small ? 0.8 : 1) : 0.8 + random() * 1,
        alpha: icon ? 0.78 + random() * 0.22 : 0.35 + random() * 0.45,
        hot,
        phase: random() * Math.PI * 2,
        drift: 3 + random() * 8,
        px: 0,
        py: 0,
        s: 1,
      });
    }

    // Each node links to its two or three nearest neighbours, plus a few long threads across.
    const seen = new Set<number>();
    links = [];
    const link = (a: number, b: number, alpha: number) => {
      const key = a < b ? a * 4096 + b : b * 4096 + a;
      if (a === b || seen.has(key)) return;
      seen.add(key);
      links.push({ a, b, alpha, dashed: random() < 0.3 });
    };
    const reach = width * 0.2;
    nodes.forEach((node, i) => {
      nodes
        .map((other, j) => ({ j, d: Math.hypot(node.x - other.x, node.y - other.y, node.z - other.z) }))
        .filter((near) => near.j !== i && near.d < reach)
        .sort((p, q) => p.d - q.d)
        .slice(0, 2 + Math.floor(random() * 2))
        .forEach((near) => link(i, near.j, 0.16));
    });
    for (let k = 0; k < count * 0.15; k++) {
      link(Math.floor(random() * count), Math.floor(random() * count), 0.07);
    }
    hotLinks = links.filter((l) => nodes[l.a].hot || nodes[l.b].hot);
    pulses = [];

    // A handful of loose glows, out of focus and linked to nothing. Added after the links so they stay unattached.
    const glows = Math.round(count * 0.03);
    for (let k = 0; k < glows; ) {
      const x = random() * 2 - 1;
      const y = random() * 2 - 1;
      if (Math.hypot(x / 0.55, y / 0.65) < 1) continue;
      const warm = random() < 0.35;
      nodes.push({
        x: x * spanX,
        y: y * spanY,
        z: (random() * 2 - 1) * spanZ,
        glyph: null,
        glow: true,
        halo: false,
        soft: 0,
        color: warm ? VERMILION : OFFWHITE,
        tile: false,
        size: (10 + random() * 18) * (small ? 0.8 : 1),
        alpha: warm ? 0.12 + random() * 0.08 : 0.04 + random() * 0.05,
        hot: false,
        phase: random() * Math.PI * 2,
        drift: 6 + random() * 10,
        px: 0,
        py: 0,
        s: 1,
      });
      k++;
    }
    order = nodes.slice();
  }

  function layout(force = false) {
    const box = hero.getBoundingClientRect();
    if (!force && Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return;
    width = box.width;
    height = box.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    camera = width * 1.6;

    const text = copy.getBoundingClientRect();
    centre = {
      x: text.left - box.left + text.width / 2,
      y: text.top - box.top + text.height / 2,
      rx: text.width * 0.72 + 80,
      ry: text.height * 0.78 + 80,
    };
    centreFade = ctx.createRadialGradient(0, 0, 0, 0, 0, centre.ry);
    centreFade.addColorStop(0, 'rgba(0, 0, 0, 1)');
    centreFade.addColorStop(0.6, 'rgba(0, 0, 0, 0.94)');
    centreFade.addColorStop(0.82, 'rgba(0, 0, 0, 0.6)');
    centreFade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    bottomFade = ctx.createLinearGradient(0, height - 160, 0, height);
    bottomFade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    bottomFade.addColorStop(1, 'rgba(0, 0, 0, 1)');
    // Dimmer along the top, where the nav sits.
    topFade = ctx.createLinearGradient(0, 0, 0, 180);
    topFade.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
    topFade.addColorStop(0.5, 'rgba(0, 0, 0, 0.4)');
    topFade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    build();
  }

  function draw(now: number) {
    if (!width || !height) return;
    const motion = !reducedMotion.matches;
    const t = (now - born) / 1000;

    yaw += (aimYaw - yaw) * 0.04;
    pitch += (aimPitch - pitch) * 0.04;
    const turnY = (motion ? 0.2 * Math.sin(t * 0.05) : 0) + yaw;
    const turnX = (motion ? 0.07 * Math.sin(t * 0.037 + 1) : 0) + pitch;
    const cosY = Math.cos(turnY);
    const sinY = Math.sin(turnY);
    const cosX = Math.cos(turnX);
    const sinX = Math.sin(turnX);

    for (const node of nodes) {
      const x = node.x + (motion ? Math.sin(t * 0.4 + node.phase) * node.drift : 0);
      const y = node.y + (motion ? Math.cos(t * 0.33 + node.phase) * node.drift : 0);
      const x1 = x * cosY + node.z * sinY;
      const z1 = node.z * cosY - x * sinY;
      const y1 = y * cosX - z1 * sinX;
      const z2 = z1 * cosX + y * sinX;
      node.s = camera / (camera - z2);
      node.px = width / 2 + x1 * node.s;
      node.py = height / 2 + y1 * node.s;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);

    ctx.lineWidth = 0.7;
    ctx.strokeStyle = HAIRLINE;
    // About a third of the links are dashed, drafting-style; they get a little more alpha to read as lines.
    for (const l of links) {
      const a = nodes[l.a];
      const b = nodes[l.b];
      ctx.globalAlpha = l.alpha * (l.dashed ? 1.5 : 1) * Math.min(1, (a.s + b.s) / 2);
      ctx.setLineDash(l.dashed ? [3, 4] : []);
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Vermilion pulses run out from the hot nodes along their links.
    if (motion && hotLinks.length && now - lastPulse > 650 && pulses.length < 6) {
      lastPulse = now;
      const l = hotLinks[Math.floor(Math.random() * hotLinks.length)];
      const outward = nodes[l.a].hot;
      pulses.push({ from: outward ? l.a : l.b, to: outward ? l.b : l.a, born: now, duration: 1400 + Math.random() * 900 });
    }
    pulses = pulses.filter((p) => now - p.born < p.duration);
    ctx.fillStyle = VERMILION;
    ctx.strokeStyle = VERMILION;
    ctx.lineWidth = 1;
    for (const p of pulses) {
      const k = (now - p.born) / p.duration;
      const eased = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const glow = Math.sin(Math.PI * k);
      const from = nodes[p.from];
      const to = nodes[p.to];
      const x = from.px + (to.px - from.px) * eased;
      const y = from.py + (to.py - from.py) * eased;
      const s = from.s + (to.s - from.s) * eased;
      ctx.globalAlpha = 0.5 * glow;
      ctx.beginPath();
      ctx.moveTo(from.px, from.py);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalAlpha = 0.22 * glow;
      ctx.beginPath();
      ctx.arc(x, y, 5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(x, y, 1.8 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far nodes first. Out of the focal plane they blur: a little far back, a lot up close.
    order.sort((a, b) => a.s - b.s);
    for (const node of order) {
      const depth = node.s > 1 ? (node.s - 1) / (NEAR - 1) : ((1 - node.s) / (1 - FAR)) * 0.35;
      const level = canBlur ? Math.min(3, Math.round(depth * 3) + node.soft) : 0;
      const dim = Math.min(1, 0.5 + (node.s - FAR) * 1.3) * (level === 3 ? 0.75 : 1);
      const alpha = node.alpha * Math.max(0.45, dim);
      if (node.glow) {
        const r = node.size * node.s;
        ctx.globalAlpha = node.alpha;
        ctx.drawImage(halo(node.color), node.px - r, node.py - r, r * 2, r * 2);
        continue;
      }
      if (node.glyph && node.halo) {
        // A tight glow that only just clears the icon's edge, not a wide cloud around it.
        const r = node.size * node.s * 1.05;
        ctx.globalAlpha = alpha * (node.hot ? 0.34 : 0.12);
        ctx.drawImage(halo(node.color), node.px - r, node.py - r, r * 2, r * 2);
      }
      ctx.globalAlpha = alpha;
      if (node.glyph) {
        const d = node.size * node.s * (SPRITE / GLYPH);
        ctx.drawImage(sprite(node.glyph, node.color, node.tile, level), node.px - d / 2, node.py - d / 2, d, d);
      } else {
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(node.px, node.py, node.size * node.s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Clear the web out from behind the headline, and let it sink into the strip below.
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    if (centreFade) {
      ctx.save();
      ctx.translate(centre.x, centre.y);
      ctx.scale(centre.rx / centre.ry, 1);
      ctx.fillStyle = centreFade;
      ctx.fillRect(-centre.ry, -centre.ry, centre.ry * 2, centre.ry * 2);
      ctx.restore();
    }
    if (bottomFade) {
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, height - 160, width, 160);
    }
    if (topFade) {
      ctx.fillStyle = topFade;
      ctx.fillRect(0, 0, width, 180);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  const running = () => visible && !document.hidden && !reducedMotion.matches;

  function loop(now: number) {
    draw(now);
    frame = requestAnimationFrame(loop);
  }

  function sync() {
    if (running()) {
      if (!frame) frame = requestAnimationFrame(loop);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    if (reducedMotion.matches) draw(born);
  }

  const onResize = (force = false) => {
    layout(force);
    if (!running()) draw(born);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const box = hero.getBoundingClientRect();
    aimYaw = ((event.clientX - box.left) / box.width - 0.5) * 0.24;
    aimPitch = -((event.clientY - box.top) / box.height - 0.5) * 0.16;
  };

  const onLeave = () => {
    aimYaw = 0;
    aimPitch = 0;
  };

  const resizeObserver = new ResizeObserver(() => onResize());
  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      sync();
    },
    { rootMargin: '100px' },
  );

  layout();
  draw(born);
  requestAnimationFrame(() => canvas.setAttribute('data-ready', ''));
  // The headline moves once the display font loads; re-measure the clearing behind it.
  void document.fonts.ready.then(() => onResize(true));

  resizeObserver.observe(hero);
  visibilityObserver.observe(hero);
  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);

  return () => {
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
    cancelAnimationFrame(frame);
  };
}
