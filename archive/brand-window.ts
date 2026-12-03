/**
 * The brand window at the top of Solutions: plays the brand tabs in turn and lets the round button
 * pause them. Each tab's vermilion line is a CSS animation (sections.css, .show-progress); when it
 * finishes, the next tab opens. It only runs while the window is on screen, and starts paused for
 * people who ask for reduced motion.
 */
export function startShowcase(root: HTMLElement): void {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const pause = root.querySelector<HTMLButtonElement>('.show-pause');
  if (tabs.length === 0 || !pause) return;

  let current = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));

  function select(index: number, focus = false): void {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, k) => {
      const on = k === current;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !on;
    });
    if (focus) tabs[current].focus();
  }

  function setPaused(paused: boolean): void {
    root.classList.toggle('is-paused', paused);
    pause!.setAttribute('aria-label', paused ? 'Play' : 'Pause');
  }

  tabs.forEach((tab, k) => tab.addEventListener('click', () => select(k)));

  root.querySelector('[role="tablist"]')?.addEventListener('keydown', (event) => {
    const key = (event as KeyboardEvent).key;
    const to =
      key === 'ArrowRight' ? current + 1 :
      key === 'ArrowLeft' ? current - 1 :
      key === 'Home' ? 0 :
      key === 'End' ? tabs.length - 1 : null;
    if (to === null) return;
    event.preventDefault();
    select(to, true);
  });

  root.addEventListener('animationend', (event) => {
    if ((event.target as Element).classList.contains('show-progress')) select(current + 1);
  });

  pause.addEventListener('click', () => setPaused(!root.classList.contains('is-paused')));

  setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);

  root.classList.add('is-away');
  new IntersectionObserver(([entry]) => root.classList.toggle('is-away', !entry.isIntersecting), {
    threshold: 0.3,
  }).observe(root);
}
