import logo from './assets/logo-footer.svg?raw';

/** Outline copies stacked behind the logo to give it depth. */
const LAYERS = 4;
/** Distance between two copies, in logo units (the logo is 1345 units wide). */
const STEP = 4.5;
/** How quickly the depth turns towards its target each frame (0–1). */
const EASE = 0.08;

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Draws the footer logo as an extruded wireframe: outline copies stack behind a solid
 * face, and the extrusion leans away from the pointer (or drifts slowly when idle).
 * The face outline draws itself on first view, and a click punches the depth out and lets it settle back.
 */
export function startFooterLogo(host: HTMLElement, markup = logo) {
  host.innerHTML = markup;
  const svg = host.querySelector('svg');
  if (!svg) throw new Error('Footer logo has no <svg>');
  svg.classList.add('footer-logo-art');
  svg.setAttribute('aria-hidden', 'true');

  // Everything except <defs> is the artwork that gets copied into each layer.
  const art = [...svg.children].filter((child) => child.tagName.toLowerCase() !== 'defs');
  const group = (className: string, pathLength?: number) => {
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', className);
    for (const child of art) g.append(child.cloneNode(true));
    if (pathLength) g.querySelectorAll('path').forEach((path) => path.setAttribute('pathLength', String(pathLength)));
    return g;
  };

  const layers: SVGGElement[] = [];
  for (let i = LAYERS; i >= 1; i--) {
    const layer = group('footer-logo-layer');
    layer.style.setProperty('--depth', String(1 - i / (LAYERS + 1)));
    layers[i - 1] = layer;
    svg.append(layer);
  }
  // The vermilion tracers (group('footer-logo-trace', 1000), styled in sections.css) are off for now.
  svg.append(group('footer-logo-face', 1000));
  art.forEach((child) => child.remove());

  let dx = 0;
  let dy = 0;
  const place = (x: number, y: number) => {
    layers.forEach((layer, i) => layer.setAttribute('transform', `translate(${x * (i + 1)} ${y * (i + 1)})`));
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    host.classList.add('is-drawn');
    place(STEP * Math.SQRT1_2, STEP * Math.SQRT1_2);
    return () => {};
  }

  let pointer: { x: number; y: number } | null = null;
  let introStart = -1;
  let punchStart = -1;
  let visible = false;
  let frame = 0;

  function tick(now: number) {
    frame = 0;

    // Lean away from the pointer; when idle, drift around a down-right angle.
    let angle = Math.PI / 4 + Math.sin(now / 2600) * 0.7;
    if (pointer) {
      const rect = host.getBoundingClientRect();
      angle = Math.atan2(rect.height / 2 - pointer.y, rect.width / 2 - pointer.x);
    }

    let depth = 1;
    if (introStart >= 0) {
      const t = Math.min((now - introStart) / 1400, 1);
      depth = 1 - (1 - t) ** 3;
    }
    if (punchStart >= 0) {
      const t = (now - punchStart) / 700;
      if (t >= 1) punchStart = -1;
      else depth *= 1 + Math.sin(t * Math.PI) * (1 - t) * 0.8;
    }

    dx += (Math.cos(angle) * STEP * depth - dx) * EASE;
    dy += (Math.sin(angle) * STEP * depth - dy) * EASE;
    place(dx, dy);

    if (visible) frame = requestAnimationFrame(tick);
  }

  const local = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  host.addEventListener('pointermove', (event) => {
    pointer = local(event);
  });
  host.addEventListener('pointerleave', () => {
    pointer = null;
  });
  host.addEventListener('pointerdown', () => {
    punchStart = performance.now();
  });

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible && introStart < 0) {
        introStart = performance.now();
        host.classList.add('is-drawn');
      }
      if (visible && !frame) frame = requestAnimationFrame(tick);
    },
    { threshold: 0.3 },
  );
  observer.observe(host);

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
