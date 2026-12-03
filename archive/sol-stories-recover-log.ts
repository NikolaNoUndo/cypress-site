/**
 * The Solutions panels play out what each solution does, on a loop, once they scroll into view.
 *
 *  recover  The dispute log rolls up a row at a time. A case's tag follows its place in the log:
 *           new ones come in at the bottom as Filed, go In review, and turn into the amount paid.
 *  match    The promo agreement slides in beside the deduction, the promo number they share is
 *           underlined in both, and they're tagged Matched.
 *  cash     Cypress asks before moving the cash; the answer drops in tied to the question,
 *           Approved, and then the cash is sent.
 *
 * The markup is the finished state, so without JS, or with reduced motion, each panel shows how its
 * story ends. Amounts are illustrative. The isometric versions are in archive/sol-stories-iso*.ts.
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
}

const on = (el: Element, yes = true) => el.classList.toggle('is-on', yes);
const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const pop = (el: Element) =>
  el.animate([{ scale: 1.18 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)' });

// Cases that join the bottom of the log as it rolls; numbers keep counting up from the markup's.
const MORE_CASES: Array<[name: string, amount: string]> = [
  ['Albertsons · promo', '$1,780'],
  ['Publix · short ship', '$530'],
  ['KeHE · pricing', '$1,120'],
  ['Costco · short ship', '$3,240'],
  ['Target · late delivery', '$2,180'],
  ['Walmart · promo', '$860'],
  ['Kroger · pricing', '$1,460'],
  ['UNFI · unsaleables', '$640'],
];

/** The tag a case wears at row i of the log: the top three paid, the next two in review, the rest filed. */
function tagRow(row: HTMLElement, i: number) {
  const chip = row.querySelector('.sk-chip');
  if (!chip) return;
  const paid = i < 3;
  const text = paid ? `+${row.dataset.amount}` : i < 5 ? 'In review' : 'Filed';
  if (chip.textContent === text) return;
  chip.textContent = text;
  chip.classList.toggle('is-paid', paid);
  if (paid) pop(chip);
}

let nextCase = 0;
let nextNumber = 2041;

// The dispute log rolls up one row.
async function recover(s: Stage) {
  const list = s.root.querySelector<HTMLElement>('.sk-list');
  const first = list?.firstElementChild as HTMLElement | null;
  const second = first?.nextElementSibling as HTMLElement | null;
  if (!list || !first || !second) return s.wait(1000);
  await s.wait(1700);

  const step = second.offsetTop - first.offsetTop;
  await s.frames(900, (t) => {
    list.style.translate = `0 ${(-step * ease(t)).toFixed(1)}px`;
  });

  // The top row has rolled out of view: it comes back at the bottom as a new case.
  const [name, amount] = MORE_CASES[nextCase++ % MORE_CASES.length];
  const [id, label] = first.querySelectorAll('span, b');
  id.textContent = `#${nextNumber++}`;
  label.textContent = name;
  first.dataset.amount = amount;
  list.append(first);
  list.style.translate = '';
  [...list.children].forEach((row, i) => tagRow(row as HTMLElement, i));
}

// The agreement slides in, the shared promo number is underlined, and they're matched.
async function match(s: Stage) {
  const docs = s.root.querySelector('.sk-docs');
  const doc = s.part('doc');
  const chip = s.part('chip');
  docs?.classList.remove('is-matched');
  on(doc, false);
  on(chip, false);
  await s.wait(1200);

  on(doc);
  await s.wait(1000);
  docs?.classList.add('is-matched');
  await s.wait(500);
  on(chip);
  pop(chip);
  await s.wait(3400);
}

// Cypress asks; the answer drops in tied to the question; the cash is sent.
async function cash(s: Stage) {
  const tie = s.part('tie');
  const chip = s.part('chip');
  on(tie, false);
  on(chip, false);
  chip.textContent = 'Approved';
  await s.wait(1600);

  on(tie);
  await s.wait(400);
  on(chip);
  pop(chip);
  await s.wait(1800);
  chip.textContent = '$38,000 sent';
  pop(chip);
  await s.wait(3000);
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
