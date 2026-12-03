/**
 * The Cypress tab in the Learns title bar can be slid left and right along the bar, like a browser
 * tab, kept inside the bar. Let go, and it slides back to its place after the dots; it is
 * decoration, so nothing else moves.
 */
export function startWinTab(tab: HTMLElement) {
  const strip = tab.parentElement;
  if (!strip) return;
  tab.classList.add('is-draggable');

  let x = 0;
  let startX = 0;
  let startPointer = 0;

  // Rounded down, so the tab's right border never slips under the bar's clipped edge.
  const max = () =>
    Math.max(0, Math.floor(strip.getBoundingClientRect().width - tab.getBoundingClientRect().width));
  const place = (next: number) => {
    x = Math.min(max(), Math.max(0, next));
    tab.style.transform = `translateX(${x}px)`;
  };

  tab.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    tab.setPointerCapture(event.pointerId);
    tab.classList.remove('is-settling');
    tab.classList.add('is-dragging');
    startX = x;
    startPointer = event.clientX;
  });

  tab.addEventListener('pointermove', (event) => {
    if (!tab.hasPointerCapture(event.pointerId)) return;
    place(startX + event.clientX - startPointer);
  });

  const release = (event: PointerEvent) => {
    if (!tab.hasPointerCapture(event.pointerId)) return;
    tab.releasePointerCapture(event.pointerId);
    tab.classList.remove('is-dragging');
    // Let go, and it slides back to where it started.
    tab.classList.add('is-settling');
    place(0);
  };
  tab.addEventListener('pointerup', release);
  tab.addEventListener('pointercancel', release);

  // Keep it inside the bar when the window narrows.
  addEventListener('resize', () => place(x));
}
