// The hero's hanging lamps rise faster than the page as it scrolls: each frame they get an extra lift of
// half the scroll distance, so they leave the top of the screen ahead of the copy and the street.
const EXTRA_LIFT = 0.5;

export function startHeroLamps(lamps: NodeListOf<HTMLElement>): void {
  if (!lamps.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let queued = false;
  const update = () => {
    queued = false;
    // Past the first screen the lamps are long gone, so stop moving them there.
    const lift = -Math.min(window.scrollY, window.innerHeight * 1.5) * EXTRA_LIFT;
    lamps.forEach((lamp) => lamp.style.setProperty('--lamp-lift', `${lift}px`));
  };

  addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  update();
}
