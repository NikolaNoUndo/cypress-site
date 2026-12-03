/**
 * The dark hero's tile field: a 70px grid that shows around the pointer, vermilion
 * cells that breathe, a fading trail behind the pointer, and a ripple on click.
 */

const CELL = 70;
const TICK_MS = 50;
const IDLE_AFTER_MS = 1500;
const AUTO_RIPPLE_MS = 4200;
const RIPPLE_RADIUS = 7;
/** How many cells around the pointer light up while hovering. */
const HOVER_REACH = 1.9;
const RIPPLE_FRAMES: Keyframe[] = [
  { opacity: 0, transform: 'scale(1)' },
  { opacity: 0.48, transform: 'scale(1.018)' },
  { opacity: 0, transform: 'scale(1)' },
];

interface Ambient {
  phase: number;
  speed: number;
  intensity: number;
}

/** A deterministic random source, so the breathing cells hold still across resizes. */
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

function layer(className: string) {
  const element = document.createElement('div');
  element.className = className;
  return element;
}

export function startGridField(root: HTMLElement): () => void {
  const hero = root.parentElement;
  if (!hero) throw new Error('The tile field needs a parent to track the pointer in');

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const click = layer('tile-click');
  const cells = layer('tile-cells');
  const fill = layer('tile-fill');
  root.append(layer('tile-lines tile-lines-wide'), layer('tile-lines tile-lines-tight'), click, cells, fill);

  let columns = 0;
  let rows = 0;
  let ambient = new Map<number, Ambient>();
  let trail: Record<number, number> = {};
  const ripples = new Map<Element, Animation>();

  const born = performance.now();
  let lastPointer = -Infinity;
  let lastAuto = born;
  let autoIndex = 0;
  let hoverCol = -1;
  let hoverRow = -1;
  let clickGlow = 0;
  let visible = false;
  let timer = 0;
  let touchTimer = 0;

  const running = () => !reducedMotion.matches && visible && !document.hidden;

  function resize() {
    const box = root.getBoundingClientRect();
    const nextColumns = Math.max(1, Math.ceil(box.width / CELL));
    const nextRows = Math.max(1, Math.ceil(box.height / CELL));
    if (nextColumns === columns && nextRows === rows) return;
    columns = nextColumns;
    rows = nextRows;

    for (const grid of [cells, fill]) {
      grid.style.gridTemplateColumns = `repeat(${columns}, ${CELL}px)`;
      grid.style.gridTemplateRows = `repeat(${rows}, ${CELL}px)`;
      grid.replaceChildren(...Array.from({ length: columns * rows }, () => document.createElement('span')));
    }
    ripples.clear();
    trail = {};

    const random = seeded(0xc1a55);
    ambient = new Map();
    for (let index = 0; index < columns * rows; index++) {
      if (random() > 0.28) continue;
      ambient.set(index, {
        phase: random() * Math.PI * 2,
        speed: 0.68 + random() * 0.84,
        intensity: 0.22 + random() * 0.58,
      });
    }
  }

  const clampCol = (x: number) => Math.max(0, Math.min(columns - 1, Math.floor(x / CELL)));
  const clampRow = (y: number) => Math.max(0, Math.min(rows - 1, Math.floor(y / CELL)));

  /** Lights the cells around a point; they fade on the following ticks. */
  function stamp(x: number, y: number, radius: number, strength: number) {
    if (!columns || !rows) return;
    const col = clampCol(x);
    const row = clampRow(y);
    for (let r = row - radius; r <= row + radius; r++) {
      for (let c = col - radius; c <= col + radius; c++) {
        if (r < 0 || r >= rows || c < 0 || c >= columns) continue;
        const value = Math.max(0, 1 - Math.hypot(row - r, col - c) / (radius + 0.55)) * strength;
        const index = r * columns + c;
        if (value > (trail[index] ?? 0)) trail[index] = value;
      }
    }
  }

  /** Sends outlined squares rippling out from a cell, and flashes the grid there. */
  function ripple(row: number, col: number, x: number, y: number, strength: number) {
    if (!columns || !rows) return;
    root.style.setProperty('--tile-click-x', `${x}px`);
    root.style.setProperty('--tile-click-y', `${y}px`);
    clickGlow = strength;
    click.style.opacity = String(clickGlow);

    const spans = cells.children;
    for (let r = Math.max(0, row - RIPPLE_RADIUS); r <= Math.min(rows - 1, row + RIPPLE_RADIUS); r++) {
      for (let c = Math.max(0, col - RIPPLE_RADIUS); c <= Math.min(columns - 1, col + RIPPLE_RADIUS); c++) {
        const distance = Math.hypot(row - r, col - c);
        if (distance > RIPPLE_RADIUS) continue;
        const span = spans[r * columns + c];
        if (!span) continue;
        ripples.get(span)?.cancel();
        const animation = span.animate(RIPPLE_FRAMES, {
          delay: 18 * distance,
          duration: Math.min(135 + 80 * distance, 2000),
          easing: 'ease-out',
        });
        ripples.set(span, animation);
        animation.addEventListener(
          'finish',
          () => {
            animation.cancel();
            if (ripples.get(span) === animation) ripples.delete(span);
          },
          { once: true },
        );
      }
    }
  }

  function tick() {
    if (!columns || !rows) return;
    const now = performance.now();
    const active = now - lastPointer < IDLE_AFTER_MS;
    const seconds = (now - born) / 1000;

    // When nobody is pointing, a ripple runs from one of the breathing cells now and then.
    if (!active && now - lastAuto >= AUTO_RIPPLE_MS && ambient.size) {
      const seeds = [...ambient.keys()];
      const index = seeds[(autoIndex * 7) % seeds.length];
      autoIndex += 1;
      lastAuto = now;
      const row = Math.floor(index / columns);
      const col = index % columns;
      const x = col * CELL + CELL / 2;
      const y = row * CELL + CELL / 2;
      stamp(x, y, 3, 0.58);
      ripple(row, col, x, y, 0.46);
    }

    const faded: Record<number, number> = {};
    for (const key in trail) {
      const value = trail[key] * 0.76;
      if (value > 0.02) faded[Number(key)] = value;
    }
    trail = faded;

    const spans = fill.children;
    for (let index = 0; index < spans.length; index++) {
      const row = Math.floor(index / columns);
      const col = index % columns;
      const seed = ambient.get(index);
      const breathe = seed
        ? ((Math.sin(seconds * seed.speed * 1.42 + seed.phase) + 1) / 2) ** 2.15 * seed.intensity * 1.22
        : 0;
      const near = active ? Math.max(0, 1 - Math.hypot(hoverRow - row, hoverCol - col) / HOVER_REACH) : 0;
      const level = Math.max(breathe, near, (trail[index] ?? 0) * 0.48);
      const opacity = level === 0 ? '0' : String(0.01 + 0.1 * level);
      const span = spans[index] as HTMLElement;
      if (span.style.opacity !== opacity) span.style.opacity = opacity;
    }

    fill.style.opacity = active ? '1' : '0.72';
    clickGlow = clickGlow > 0.015 ? clickGlow * 0.78 : 0;
    click.style.opacity = String(clickGlow);
  }

  function animations() {
    return Array.from(cells.children).flatMap((span) => span.getAnimations());
  }

  function sync() {
    for (const animation of animations()) {
      if (running()) animation.play();
      else animation.pause();
    }
    if (!running()) {
      window.clearInterval(timer);
      timer = 0;
      return;
    }
    if (!timer) timer = window.setInterval(tick, TICK_MS);
  }

  function track(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    root.style.setProperty('--tile-x', `${x}px`);
    root.style.setProperty('--tile-y', `${y}px`);
    return { x, y };
  }

  const endTouch = () => {
    window.clearTimeout(touchTimer);
    root.removeAttribute('data-touch-active');
  };

  const onMove = (event: PointerEvent) => {
    if (!running() || event.pointerType === 'touch') return;
    const { x, y } = track(event);
    hoverCol = clampCol(x);
    hoverRow = clampRow(y);
    lastPointer = performance.now();
    stamp(x, y, 1, 1);
    root.setAttribute('data-pointer-active', '');
  };

  const onLeave = () => root.removeAttribute('data-pointer-active');

  const onDown = (event: PointerEvent) => {
    if (!running()) return;
    if (event.target instanceof Element && event.target.closest('a, button, input, select, textarea, [role="button"]')) return;
    const { x, y } = track(event);
    hoverCol = clampCol(x);
    hoverRow = clampRow(y);
    lastPointer = performance.now();
    stamp(x, y, 2, 1);
    ripple(hoverRow, hoverCol, x, y, 1);
    if (event.pointerType === 'touch') {
      root.setAttribute('data-touch-active', '');
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(endTouch, 650);
    }
  };

  const onVisibility = () => {
    if (document.hidden) {
      root.removeAttribute('data-pointer-active');
      endTouch();
    }
    sync();
  };

  const onMotionChange = () => {
    if (reducedMotion.matches) {
      animations().forEach((animation) => animation.cancel());
      root.removeAttribute('data-pointer-active');
      endTouch();
    }
    sync();
  };

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      sync();
    },
    { rootMargin: '100px' },
  );

  resize();
  // A first ripple shortly after load, just right of centre.
  const intro = window.setTimeout(() => {
    if (!running() || performance.now() - lastPointer < IDLE_AFTER_MS) return;
    const box = root.getBoundingClientRect();
    const x = box.width * 0.58;
    const y = box.height * 0.46;
    stamp(x, y, 2, 0.5);
    ripple(clampRow(y), clampCol(x), x, y, 0.42);
  }, 900);

  resizeObserver.observe(root);
  visibilityObserver.observe(root);
  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerleave', onLeave);
  hero.addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  reducedMotion.addEventListener('change', onMotionChange);

  return () => {
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
    hero.removeEventListener('pointerdown', onDown);
    document.removeEventListener('visibilitychange', onVisibility);
    reducedMotion.removeEventListener('change', onMotionChange);
    window.clearInterval(timer);
    window.clearTimeout(intro);
    endTouch();
    animations().forEach((animation) => animation.cancel());
  };
}
