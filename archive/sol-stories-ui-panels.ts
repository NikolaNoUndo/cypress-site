/**
 * The Solutions panels play out what each solution does, on a loop, once they scroll into view.
 *
 *  recover  Of the week's deductions, the two invalid ones are disputed one after the other; the total
 *           counts up, the backup bar fills, then the paid bar, and both lines turn from Disputed to Paid.
 *  match    A remittance is matched to its invoices one line at a time; the short one is flagged.
 *  cash     The recovered cash is lined up for inventory, waits for your approval, and is sent.
 *
 * The panels mark the parts that change with data-part (see dark-grid.html). The markup is the
 * finished state, so without JS, or with reduced motion, each panel shows how its story ends.
 * Amounts are illustrative.
 */

class Stage {
  private running = false;
  private waiting: Array<() => void> = [];

  constructor(readonly root: HTMLElement) {}

  setRunning(on: boolean) {
    this.running = on;
    if (!on) return;
    const resume = this.waiting;
    this.waiting = [];
    resume.forEach((go) => go());
  }

  part(name: string): HTMLElement {
    const found = this.root.querySelector<HTMLElement>(`[data-part="${name}"]`);
    if (!found) throw new Error(`Missing data-part="${name}"`);
    return found;
  }

  parts(name: string): HTMLElement[] {
    return [...this.root.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)];
  }

  /** Runs fn(t) for t from 0 to 1 over ms, counting only time the panel is on screen. */
  frames(ms: number, fn: (t: number) => void) {
    return new Promise<void>((resolve) => {
      let elapsed = 0;
      let last: number | null = null;
      const step = (now: number) => {
        if (!this.running) {
          last = null;
          this.waiting.push(() => requestAnimationFrame(step));
          return;
        }
        if (last !== null) elapsed += Math.min(now - last, 64);
        last = now;
        const t = Math.min(1, elapsed / ms);
        fn(t);
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  wait(ms: number) {
    return this.frames(ms, () => {});
  }

  /** Counts a dollar amount in el from one value to another. */
  count(el: HTMLElement, from: number, to: number, ms: number) {
    const easeOut = (t: number) => 1 - (1 - t) ** 3;
    return this.frames(ms, (t) => {
      el.textContent = `$${Math.round(from + (to - from) * easeOut(t)).toLocaleString('en-US')}`;
    });
  }
}

const on = (el: Element, yes = true) => el.classList.toggle('is-on', yes);

// Two invalid deductions disputed, backed up, and paid.
async function recover(s: Stage) {
  const total = s.part('total');
  const status = s.part('status');
  const agent = status.closest('.sx-agent');
  const rows = s.parts('row');
  const bars = s.parts('bar');
  const amounts = [412, 828];
  const chip = (row: HTMLElement, paid: boolean) => {
    const c = row.querySelector('.sx-chip');
    if (!c) return;
    c.textContent = paid ? 'Paid' : 'Disputed';
    c.classList.toggle('is-hot', !paid);
  };

  rows.forEach((row) => (on(row, false), chip(row, false)));
  bars.forEach((bar) => on(bar, false));
  total.textContent = '$0';
  status.textContent = 'Reading remittances';
  agent?.classList.add('is-working');
  await s.wait(1000);

  let sum = 0;
  for (const [i, row] of rows.entries()) {
    status.textContent = i === 0 ? 'Disputing a short pay' : 'Disputing a promo';
    on(row);
    await s.count(total, sum, sum + amounts[i], 700);
    sum += amounts[i];
    await s.wait(700);
  }

  status.textContent = 'Attaching backup';
  on(bars[0]);
  await s.wait(1200);
  status.textContent = 'Following up';
  on(bars[1]);
  await s.wait(1300);

  rows.forEach((row) => chip(row, true));
  status.textContent = 'Recovered';
  agent?.classList.remove('is-working');
  await s.wait(3600);
}

// A remittance matched line by line; the short line flagged.
async function match(s: Stage) {
  const lines = s.parts('line');
  const count = s.part('count');
  lines.forEach((line) => on(line, false));
  count.textContent = 'Matching 4 lines';
  await s.wait(1000);

  let matched = 0;
  let short = 0;
  for (const line of lines) {
    on(line);
    if (line.classList.contains('is-short')) short++;
    else matched++;
    count.textContent = `${matched} matched${short ? ` · ${short} short` : ''}`;
    await s.wait(800);
  }
  await s.wait(3200);
}

// Recovered cash lined up for inventory, approved, and sent.
async function cash(s: Stage) {
  const pick = s.part('pick');
  const approve = s.part('approve');
  const button = approve.querySelector('b');
  on(pick, false);
  approve.classList.remove('is-done');
  await s.wait(1200);

  on(pick);
  await s.wait(1600);

  button?.animate([{ scale: 1 }, { scale: 0.94 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
  await s.wait(200);
  approve.classList.add('is-done');
  await s.wait(3800);
}

const STORIES: Record<string, (s: Stage) => Promise<void>> = { recover, match, cash };

/** Starts each panel's story once it is on screen, and pauses it while it is off screen. */
export function startSolutionStories(panels: Iterable<HTMLElement>) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const stages = new Map<Element, Stage>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) stages.get(entry.target)?.setRunning(entry.isIntersecting);
    },
    { threshold: 0.25 },
  );

  for (const panel of panels) {
    const story = STORIES[panel.dataset.story ?? ''];
    if (!story) continue;
    const stage = new Stage(panel);
    stages.set(panel, stage);
    panel.classList.add('is-staged');
    observer.observe(panel);
    void (async () => {
      for (;;) await story(stage);
    })();
  }
  return () => observer.disconnect();
}
