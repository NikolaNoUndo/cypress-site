/**
 * The Solutions panels play out what each solution does, on a loop, once they scroll into view.
 *
 *  recover  Cypress's machine prints a receipt for each deduction it recovers. The roll feeds up,
 *           pushing the printed receipt up and out as the next one comes out of the slot; once it's
 *           out, its orange line is drawn and the sign beside the machine writes out the amount.
 *  match    The promo agreement slides in beside the deduction, the promo number they share is
 *           underlined in both, and they're tagged Matched.
 *  cash     Cypress asks before moving the cash; the answer drops in tied to the question,
 *           Approved, and then the cash is sent.
 *
 * The markup is the finished state, so without JS, or with reduced motion, each panel shows how its
 * story ends. Amounts are illustrative. Earlier versions are in archive/sol-stories-*.ts.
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

// What each receipt recovered, in turn.
const RECOVERED = ['+$1,120', '+$3,240', '+$2,180', '+$860', '+$1,460', '+$640', '+$920'];
let nextAmount = 1;

/** Sizes the sign to its amount, so it stays centred on its post. */
function fitSign(s: Stage, text: string) {
  const amount = s.part('amount') as unknown as SVGTextElement;
  amount.textContent = text;
  const width = Math.ceil(amount.getComputedTextLength()) + 22;
  amount.textContent = '';
  const centre = 277.6;
  const edge = s.part('tag-edge');
  const face = s.part('tag-face');
  edge.setAttribute('x', String(centre - width / 2));
  edge.setAttribute('width', String(width));
  face.setAttribute('x', String(centre - width / 2 + 2.66));
  face.setAttribute('width', String(width - 5.32));
  // Written left to right from the sign's left edge, so it doesn't shift as it's written.
  amount.setAttribute('x', String(centre - width / 2 + 11));
}

/** Shows or hides a receipt's orange line, drawn across, or at once when instant. */
function stamp(el: Element, show: boolean, instant = false) {
  el.classList.toggle('is-instant', instant);
  el.classList.toggle('is-off', !show);
  if (instant) {
    void (el as HTMLElement).getBoundingClientRect();
    el.classList.remove('is-instant');
  }
}

// The paper is a roll. The sign clears, the roll feeds up one receipt (the printed one rising out of
// the machine and fading, the next coming up out of the slot), and once the new receipt is fully out
// its orange line is drawn and the sign writes out what it recovered. The roll then quietly resets
// to where it started, which looks the same, so the loop has no seam.
async function recover(s: Stage) {
  const paper = s.part('paper');
  const [printed, next] = [...paper.querySelectorAll('.mc-receipt')] as HTMLElement[];
  const [printedStamp, nextStamp] = [...paper.querySelectorAll('.mc-stamp')];
  const amount = s.part('amount');
  if (!printed || !next || !printedStamp || !nextStamp) return s.wait(1000);
  await s.wait(2200);

  // The sign clears.
  amount.classList.add('is-out');
  await s.wait(350);
  amount.textContent = '';
  amount.classList.remove('is-out');
  const text = RECOVERED[nextAmount++ % RECOVERED.length];
  fitSign(s, text);

  // Feed one receipt's length.
  await s.frames(2000, (t) => {
    paper.style.translate = `0 ${(-41 * ease(t)).toFixed(2)}px`;
    printed.style.opacity = String(Math.max(0, 1 - t * 1.3));
  });

  // Reset the roll: the receipt now showing is drawn in the first place again, without its line.
  stamp(printedStamp, false, true);
  paper.style.translate = '';
  printed.style.opacity = '';
  await s.wait(300);

  // Printed: the orange line, then the amount, written out a character at a time.
  stamp(printedStamp, true);
  await s.wait(450);
  for (let i = 1; i <= text.length; i++) {
    amount.textContent = text.slice(0, i);
    await s.wait(70);
  }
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
