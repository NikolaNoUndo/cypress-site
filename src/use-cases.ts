/**
 * Use cases (#use-cases): opens a case from the list on click or with the arrow keys, and steps to
 * the next one when the open step bar (.uc-bar, a CSS animation) fills. The timer holds while the
 * section is out of view or the pointer rests on it; with reduced motion the bar doesn't run, so it
 * never steps. Each case's title and copy, step bar, list row and screen share its index.
 */
export function startUseCases(root: HTMLElement | null) {
  if (!root) return;
  const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
  const items = all('.uc-item');
  const tabs = items.map((item) => item.querySelector<HTMLButtonElement>('.uc-tab')!);
  const parts = [items, all('.uc-copy'), all('.uc-steps i'), all('.uc-pane')];
  const panes = parts[3];
  let open = Math.max(0, items.findIndex((item) => item.classList.contains('is-active')));

  const select = (index: number, focus = false) => {
    open = (index + items.length) % items.length;
    for (const group of parts) group.forEach((el, i) => el.classList.toggle('is-active', i === open));
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === open));
      tab.tabIndex = i === open ? 0 : -1;
    });
    panes.forEach((pane, i) => (pane.hidden = i !== open));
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
