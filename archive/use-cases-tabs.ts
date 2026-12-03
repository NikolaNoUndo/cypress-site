/**
 * Use cases (#use-cases): opens a tab on click or with the arrow keys, and steps to the next one when
 * the open tab's timer line (.uc-bar, a CSS animation) fills. The timer holds while the section is
 * out of view or the pointer rests on it; with reduced motion the line doesn't run, so it never steps.
 */
export function startUseCases(root: HTMLElement | null) {
  if (!root) return;
  const items = [...root.querySelectorAll<HTMLElement>('.uc-item')];
  const tabs = items.map((item) => item.querySelector<HTMLButtonElement>('.uc-tab')!);
  const panes = [...root.querySelectorAll<HTMLElement>('.uc-pane')];
  let open = Math.max(0, items.findIndex((item) => item.classList.contains('is-active')));

  const select = (index: number, focus = false) => {
    open = (index + items.length) % items.length;
    items.forEach((item, i) => {
      const on = i === open;
      item.classList.toggle('is-active', on);
      tabs[i].setAttribute('aria-selected', String(on));
      tabs[i].tabIndex = on ? 0 : -1;
      panes[i]?.classList.toggle('is-active', on);
      if (panes[i]) panes[i].hidden = !on;
    });
    if (focus) tabs[open].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      select(open + step, true);
    });
  });

  root.addEventListener('animationend', (event) => {
    if ((event.target as Element).classList.contains('uc-bar')) select(open + 1);
  });

  root.classList.add('is-paused');
  new IntersectionObserver(([entry]) => root.classList.toggle('is-paused', !entry.isIntersecting), {
    threshold: 0.3,
  }).observe(root);
  root.addEventListener('pointerenter', () => root.classList.add('is-held'));
  root.addEventListener('pointerleave', () => root.classList.remove('is-held'));

  select(open);
}
