/**
 * The tall Industries card, drawn flat like the Solutions figures: deductions as small ink
 * dots on the left, wired to the documents that back them (invoice, PO, POD, BOL, promo
 * agreement) in a column of boxes on the right. Every so often one deduction lights up in
 * vermilion and sends pulses to its documents; hovering a dot lights that one instead.
 */

const INK = '#141414';
const VERMILION = '#e2461f';
/** How many deductions sit in the field. */
const DOTS = 46;
/** How long each deduction stays lit before the next one takes over. */
const CYCLE_MS = 1800;
const BOX = 32;

/** The documents, top to bottom, with 24px line icons in the same set as the Solutions figures. */
const DOCS = [
  { label: 'Invoice', icon: 'M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6' },
  { label: 'PO', icon: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6' },
  { label: 'POD', icon: 'M6 3h8l4 4v14H6zM14 3v4h4M9 14l2 2 4-4.5' },
  {
    label: 'BOL',
    icon: 'M2 6h12v10H2zM14 9h4l3 3.5V16h-7M5 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  },
  { label: 'Promo', icon: 'M3 12V3h9l9 9-9 9zM7 7.5a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0' },
];

interface Dot {
  /** Position in the dot field, 0 to 1 on each axis. */
  u: number;
  v: number;
  phase: number;
  docs: number[];
  x: number;
  y: number;
}

/** A deterministic random source, so the field keeps its shape. */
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

function buildDots(): Dot[] {
  const random = seeded(0xc1d4);
  const dots: Dot[] = [];
  for (let i = 0; i < DOTS; i++) {
    const v = random();
    // Most deductions tie to the document nearest them, some to one or two more.
    const near = Math.min(DOCS.length - 1, Math.floor(v * DOCS.length));
    const docs = new Set([near]);
    if (random() < 0.55) docs.add(Math.floor(random() * DOCS.length));
    if (random() < 0.2) docs.add(Math.floor(random() * DOCS.length));
    dots.push({ u: random(), v, phase: random() * Math.PI * 2, docs: [...docs], x: 0, y: 0 });
  }
  return dots;
}

/** A point along the wire from a dot to its document: a curve with flat ends, like the figures. */
function along(x0: number, y0: number, x1: number, y1: number, t: number) {
  const mx = (x0 + x1) / 2;
  const s = 1 - t;
  return {
    x: s * s * s * x0 + 3 * s * s * t * mx + 3 * s * t * t * mx + t * t * t * x1,
    y: s * s * s * y0 + 3 * s * s * t * y0 + 3 * s * t * t * y1 + t * t * t * y1,
  };
}

export function startBentoGraph(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  const box = canvas.parentElement;
  if (!context || !box) return () => {};
  const ctx = context;
  const host = box;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const dots = buildDots();
  const icons = DOCS.map((doc) => new Path2D(doc.icon));
  const born = performance.now();
  const font = getComputedStyle(canvas).fontFamily || 'sans-serif';

  let width = 0;
  let height = 0;
  let dpr = 1;
  let visible = false;
  let frame = 0;
  let pointer: { x: number; y: number } | null = null;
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
    const still = reducedMotion.matches;
    const t = (now - born) / 1000;

    // The document column on the right, the dot field on the left.
    const docX = width - 24 - BOX;
    const top = height * 0.12;
    const gap = (height * 0.76 - BOX) / (DOCS.length - 1);
    const docY = DOCS.map((_, i) => top + i * gap + BOX / 2);
    const left = 24;
    const right = Math.max(left + 40, docX - Math.max(72, width * 0.3));

    for (const dot of dots) {
      const drift = still ? 0 : 2;
      dot.x = left + dot.u * (right - left) + Math.sin(t * 0.6 + dot.phase) * drift;
      dot.y = height * 0.06 + dot.v * height * 0.88 + Math.cos(t * 0.5 + dot.phase) * drift;
    }

    hovered = -1;
    if (pointer) {
      let best = 16;
      dots.forEach((dot, i) => {
        const d = Math.hypot(dot.x - pointer!.x, dot.y - pointer!.y);
        if (d < best) {
          best = d;
          hovered = i;
        }
      });
    }
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';

    // Without a hover, the lit deduction moves on every cycle (or stays put when motion is reduced).
    const cycle = still ? 0 : Math.floor((now - born) / CYCLE_MS);
    const lit = hovered >= 0 ? hovered : (cycle * 17 + 5) % DOTS;
    const progress = still ? 0 : ((now - born) % CYCLE_MS) / CYCLE_MS;
    const litDocs = new Set(dots[lit].docs);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const wire = (dot: Dot, doc: number) => {
      const x1 = docX;
      const y1 = docY[doc];
      const mx = (dot.x + x1) / 2;
      ctx.moveTo(dot.x, dot.y);
      ctx.bezierCurveTo(mx, dot.y, mx, y1, x1, y1);
    };

    ctx.lineWidth = 1;
    ctx.strokeStyle = INK;
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    for (const dot of dots) for (const doc of dot.docs) wire(dot, doc);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = VERMILION;
    ctx.beginPath();
    for (const doc of dots[lit].docs) wire(dots[lit], doc);
    ctx.stroke();

    ctx.fillStyle = INK;
    dots.forEach((dot, i) => {
      if (i === lit) return;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(dot.x - 2, dot.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = VERMILION;
    ctx.fillRect(dots[lit].x - 3.5, dots[lit].y - 3.5, 7, 7);

    // Pulses run from the lit deduction to each of its documents.
    if (!still) {
      const eased = Math.min(1, progress / 0.7);
      for (const doc of dots[lit].docs) {
        const p = along(dots[lit].x, dots[lit].y, docX, docY[doc], eased);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.font = `500 12px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    DOCS.forEach((doc, i) => {
      const hot = litDocs.has(i);
      const y = docY[i] - BOX / 2;
      ctx.beginPath();
      ctx.roundRect(docX + 0.5, y + 0.5, BOX - 1, BOX - 1, 4);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = hot ? VERMILION : 'rgb(20 20 20 / 22%)';
      ctx.stroke();

      ctx.save();
      ctx.translate(docX + 4, y + 4);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = hot ? VERMILION : 'rgb(20 20 20 / 70%)';
      ctx.stroke(icons[i]);
      ctx.restore();

      ctx.fillStyle = hot ? VERMILION : 'rgb(20 20 20 / 64%)';
      ctx.fillText(doc.label, docX + BOX / 2, y + BOX + 6);
    });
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
    if (!animating()) draw(performance.now());
  };

  const onLeave = () => {
    pointer = null;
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
