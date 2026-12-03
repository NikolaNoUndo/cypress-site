/**
 * The tall Industries card: a slowly turning lattice of deductions. Each dot links to its
 * neighbours in the lattice, and the web leans toward the pointer. Hovering a dot lights it
 * and its links in vermilion.
 */

const INK = '#141414';
const VERMILION = '#e2461f';
/** Dots per side of the lattice. */
const SIDE = 7;

interface Point {
  x: number;
  y: number;
  z: number;
  px: number;
  py: number;
  depth: number;
  links: number[];
}

/** A deterministic random source, so the lattice keeps its shape. */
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

function buildLattice() {
  const random = seeded(0xb3e7);
  const points: Point[] = [];
  const index = new Map<string, number>();
  const step = 2 / (SIDE - 1);
  const jitter = () => (random() - 0.5) * step * 0.22;
  for (let i = 0; i < SIDE; i++) {
    for (let j = 0; j < SIDE; j++) {
      for (let k = 0; k < SIDE; k++) {
        // Thin it out a little so it reads as a web, not a solid block.
        if (random() < 0.08) continue;
        index.set(`${i},${j},${k}`, points.length);
        points.push({
          x: (i * step - 1 + jitter()) * 0.8,
          y: (j * step - 1 + jitter()) * 1.05,
          z: (k * step - 1 + jitter()) * 0.8,
          px: 0,
          py: 0,
          depth: 0,
          links: [],
        });
      }
    }
  }
  const edges: [number, number][] = [];
  for (const [key, a] of index) {
    const [i, j, k] = key.split(',').map(Number);
    for (const next of [`${i + 1},${j},${k}`, `${i},${j + 1},${k}`, `${i},${j},${k + 1}`]) {
      const b = index.get(next);
      if (b === undefined || random() < 0.15) continue;
      edges.push([a, b]);
      points[a].links.push(b);
      points[b].links.push(a);
    }
  }
  return { points, edges };
}

export function startBentoGraph(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  const box = canvas.parentElement;
  if (!context || !box) return () => {};
  const ctx = context;
  const host = box;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const { points, edges } = buildLattice();
  const born = performance.now();

  let width = 0;
  let height = 0;
  let dpr = 1;
  let visible = false;
  let frame = 0;
  let pointer: { x: number; y: number } | null = null;
  let lean = 0;
  let aimLean = 0;
  let hovered = -1;

  function layout() {
    const rect = host.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  function draw(now: number) {
    if (!width || !height) return;
    const t = (now - born) / 1000;
    lean += (aimLean - lean) * 0.06;
    const yaw = 0.6 + (reducedMotion.matches ? 0 : t * 0.12) + lean;
    const pitch = 0.42;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const scale = Math.min(width * 0.36, height * 0.34);
    const cx = width / 2;
    const cy = height * 0.5;

    for (const p of points) {
      const x1 = p.x * cosY + p.z * sinY;
      const z1 = p.z * cosY - p.x * sinY;
      const y1 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;
      const persp = 1 / (1 - z2 * 0.12);
      p.px = cx + x1 * scale * persp;
      p.py = cy + y1 * scale * persp;
      p.depth = (z2 + 1.4) / 2.8;
    }

    hovered = -1;
    if (pointer) {
      let best = 14;
      points.forEach((p, i) => {
        const d = Math.hypot(p.px - pointer!.x, p.py - pointer!.y);
        if (d < best) {
          best = d;
          hovered = i;
        }
      });
    }
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.lineWidth = 0.6;
    ctx.strokeStyle = INK;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(points[a].px, points[a].py);
      ctx.lineTo(points[b].px, points[b].py);
    }
    ctx.stroke();

    ctx.fillStyle = INK;
    for (const p of points) {
      ctx.globalAlpha = 0.45 + p.depth * 0.55;
      const s = 1.6 + p.depth * 1.2;
      ctx.fillRect(p.px - s / 2, p.py - s / 2, s, s);
    }

    if (hovered >= 0) {
      const h = points[hovered];
      ctx.globalAlpha = 1;
      ctx.strokeStyle = VERMILION;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const n of h.links) {
        ctx.moveTo(h.px, h.py);
        ctx.lineTo(points[n].px, points[n].py);
      }
      ctx.stroke();
      ctx.fillStyle = VERMILION;
      for (const n of h.links) ctx.fillRect(points[n].px - 2, points[n].py - 2, 4, 4);
      ctx.fillRect(h.px - 3.5, h.py - 3.5, 7, 7);
    }
    ctx.globalAlpha = 1;
  }

  const animating = () => visible && !document.hidden && !reducedMotion.matches;

  function loop(now: number) {
    draw(now);
    frame = requestAnimationFrame(loop);
  }

  function sync() {
    if (animating()) {
      if (!frame) frame = requestAnimationFrame(loop);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    draw(performance.now());
  }

  const onMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    aimLean = (pointer.x / rect.width - 0.5) * 0.5;
    if (!animating()) draw(performance.now());
  };

  const onLeave = () => {
    pointer = null;
    aimLean = 0;
    if (!animating()) draw(performance.now());
  };

  const resizeObserver = new ResizeObserver(() => {
    layout();
    draw(performance.now());
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });

  layout();
  draw(born);
  resizeObserver.observe(host);
  visibilityObserver.observe(host);
  canvas.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);

  return () => {
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
    cancelAnimationFrame(frame);
  };
}
