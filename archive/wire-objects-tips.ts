// Archived: hover notes on the Solutions objects (a label over each object). The generator wrote a
// <span class="wire-tip" data-obj data-x data-y><b>title</b><small>detail</small></span> per object
// after the svg; .wire-tip styles were ink with a paper 16% border, Geist 12px. Notes were:
// crates "Short shipment / PO 48213 · 24 cases short", printer "Dispute filed / Proof of delivery
// attached", cash "$12,480 recovered / Paid back this month", queue "3 more in review / Each one
// followed until paid", docs "Matched on line 3 / Promo PR-2207 · $3,140", stamp "Approved by you /
// Credit memo sent", open "2 still open / Waiting on retailer backup", safe "Held for you / Moves only
// when you approve", stacks "Operating cash / $3,200 · ready to use", "Money market / $6,400 · 4.1%
// yield", "Treasury bills / $10,800 · 4.3% yield".

export function startWireObjects(arts: NodeListOf<HTMLElement>) {
  arts.forEach((art) => {
    const svg = art.querySelector<SVGSVGElement>('svg.wire');
    if (!svg) return;
    const tips = new Map<string, HTMLElement>();
    art.querySelectorAll<HTMLElement>('.wire-tip').forEach((tip) => tips.set(tip.dataset.obj ?? '', tip));
    let on = '';
    const hide = () => {
      if (!on) return;
      svg.querySelectorAll(`[data-obj="${on}"]`).forEach((piece) => piece.classList.remove('is-hover'));
      tips.get(on)?.classList.remove('is-on');
      on = '';
    };
    const show = (obj: string) => {
      if (obj === on) return;
      hide();
      on = obj;
      svg.querySelectorAll(`[data-obj="${obj}"]`).forEach((piece) => piece.classList.add('is-hover'));
      const tip = tips.get(obj);
      const ctm = svg.getScreenCTM();
      if (!tip || !ctm) return;
      const box = art.getBoundingClientRect();
      const p = new DOMPoint(Number(tip.dataset.x), Number(tip.dataset.y)).matrixTransform(ctm);
      const half = tip.offsetWidth / 2 + 8;
      tip.style.left = `${Math.min(Math.max(p.x - box.left, half), box.width - half)}px`;
      tip.style.top = `${p.y - box.top}px`;
      tip.classList.add('is-on');
    };
    svg.addEventListener('pointerover', (event) => {
      const piece = (event.target as Element).closest<SVGElement>('[data-obj]');
      if (piece?.dataset.obj) show(piece.dataset.obj);
      else hide();
    });
    svg.addEventListener('pointerleave', hide);
  });
}
