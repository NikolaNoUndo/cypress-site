// Archived: lit the Solutions floor hexagon under the pointer. Needs the svg's data-ox/oy/s/hr and a
// <g class="w-cells"> layer after the floor in the generator, and .w-cell styles: fill paper 6%,
// stroke paper 45%, fading to opacity 0 over 1.2s unless .is-on.
// The hexagon floor in each Solutions panel (scripts/gen-solutions-wire.mjs) answers the pointer: the
// cell under it lights up, and the cells it leaves fade out behind it (.w-cell in sections.css).
// The panel's projection comes from the svg's data attributes, so a cell lands exactly on the floor.

const C30 = Math.cos(Math.PI / 6);
const SQ3 = Math.sqrt(3);
const SVG_NS = 'http://www.w3.org/2000/svg';

export function startWireFloors(panels: NodeListOf<SVGSVGElement>) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  panels.forEach((svg) => {
    const ox = Number(svg.dataset.ox);
    const oy = Number(svg.dataset.oy);
    const s = Number(svg.dataset.s);
    const hr = Number(svg.dataset.hr);
    const layer = svg.querySelector<SVGGElement>('.w-cells');
    if (!layer || !s || !hr) return;

    /** The floor (z = 0) to the panel, the same projection the generator draws with. */
    const P = (x: number, y: number) => [ox + (x - y) * C30 * s, oy + (x + y) * 0.5 * s];

    let current: SVGPathElement | null = null;
    let key = '';

    const release = () => {
      const cell = current;
      current = null;
      key = '';
      if (!cell) return;
      if (still.matches) {
        cell.remove();
        return;
      }
      cell.classList.remove('is-on');
      cell.addEventListener('animationend', () => cell.remove(), { once: true });
    };

    svg.addEventListener('pointermove', (event) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
      // Back from the panel to the floor.
      const a = (p.x - ox) / (C30 * s);
      const b = (p.y - oy) / (0.5 * s);
      const x = (a + b) / 2;
      const y = (b - a) / 2;

      // The nearest centre on the flat-topped tiling the floor is drawn with.
      let best = { i: 0, j: 0, cx: 0, cy: 0, d: Infinity };
      const i0 = Math.round(x / (1.5 * hr));
      for (let i = i0 - 1; i <= i0 + 1; i++) {
        const shift = i & 1 ? 0.5 : 0;
        const j0 = Math.round(y / (SQ3 * hr) - shift);
        for (let j = j0 - 1; j <= j0 + 1; j++) {
          const cx = i * 1.5 * hr;
          const cy = (j + shift) * SQ3 * hr;
          const d = (cx - x) ** 2 + (cy - y) ** 2;
          if (d < best.d) best = { i, j, cx, cy, d };
        }
      }

      const next = `${best.i},${best.j}`;
      if (next === key) return;
      release();
      key = next;
      const corners = Array.from({ length: 6 }, (_, k) =>
        P(best.cx + hr * Math.cos((k * Math.PI) / 3), best.cy + hr * Math.sin((k * Math.PI) / 3))
          .map((v) => v.toFixed(1))
          .join(' '),
      );
      const cell = document.createElementNS(SVG_NS, 'path');
      cell.setAttribute('class', 'w-cell is-on');
      cell.setAttribute('d', `M${corners.join('L')}Z`);
      layer.append(cell);
      current = cell;
    });

    svg.addEventListener('pointerleave', release);
  });
}
