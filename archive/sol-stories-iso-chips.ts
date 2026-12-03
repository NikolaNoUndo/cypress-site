/**
 * The Solutions figures play out what each solution does, on a loop, once they scroll into view.
 * A dot is a piece of money or paperwork moving along a line; when it arrives, the token it lands
 * on reacts (it dips, a ring spreads on the floor, a small chip says what happened).
 *
 *  recover  Deductions run into the agent. Valid ones (grey) are only checked. An invalid one
 *           (vermilion) makes the agent work, then leaves for the check token: recovered.
 *  match    Two payments run to their invoices and match. The third comes up short at the check,
 *           and the dashed line carries it to the invoice, which is flagged with the gap.
 *  cash     Recovered cash runs up to the open switch and waits. Your approval runs down from the
 *           person, the switch closes, and the cash goes on to inventory.
 *
 * The figures mark their lines with data-route and their tokens with data-part (see dark-grid.html).
 * Without JS, or with reduced motion, the figures stay as drawn: every line lit, the switch closed.
 * Amounts are illustrative.
 */

const SVG = 'http://www.w3.org/2000/svg';

type Part = SVGGraphicsElement;
type Piece = [text: string, cls?: string];

const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const easeOut = (t: number) => 1 - (1 - t) ** 2;

class Stage {
  private running = false;
  private waiting: Array<() => void> = [];
  private tags: SVGGElement[] = [];
  readonly layer: SVGGElement;

  constructor(readonly svg: SVGSVGElement) {
    const layer = svg.querySelector<SVGGElement>('.f-motion');
    if (!layer) throw new Error('Missing .f-motion in a Solutions figure');
    this.layer = layer;
  }

  setRunning(on: boolean) {
    this.running = on;
    if (!on) return;
    const resume = this.waiting;
    this.waiting = [];
    resume.forEach((go) => go());
  }

  part(name: string): Part {
    const found = this.svg.querySelector<Part>(`[data-part="${name}"]`);
    if (!found) throw new Error(`Missing data-part="${name}"`);
    return found;
  }

  routes(name: string): SVGPathElement[] {
    const found = [...this.svg.querySelectorAll<SVGPathElement>(`[data-route="${name}"]`)];
    if (!found.length) throw new Error(`Missing data-route="${name}"`);
    return found;
  }

  route(name: string) {
    return this.routes(name)[0];
  }

  /** Runs fn(t) for t from 0 to 1 over ms, counting only time the figure is on screen. */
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

  dot(tone = '', r = 3) {
    const c = document.createElementNS(SVG, 'circle');
    c.setAttribute('class', `f-pulse ${tone}`.trim());
    c.setAttribute('r', String(r));
    c.style.opacity = '0';
    this.layer.append(c);
    return c;
  }

  /** A path that is only followed, never drawn: for a run across two lines. */
  path(d: string) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', 'f-route');
    this.layer.append(p);
    return p;
  }

  /** Moves the dot along the path from share `from` to 1. `fade` fades it in over the first quarter. */
  travel(dot: SVGCircleElement, path: SVGPathElement, ms: number, { from = 0, fade = false, curve = ease } = {}) {
    const length = path.getTotalLength();
    return this.frames(ms, (t) => {
      const p = path.getPointAtLength(length * (from + (1 - from) * curve(t)));
      dot.setAttribute('cx', p.x.toFixed(1));
      dot.setAttribute('cy', p.y.toFixed(1));
      dot.style.opacity = fade ? String(Math.min(1, t / 0.25)) : '1';
    });
  }

  /** The token dips as something lands on it. */
  hit(part: Part) {
    part.animate(
      [{ transform: 'none' }, { transform: 'translateY(3px)', offset: 0.3 }, { transform: 'none' }],
      { duration: 460, easing: 'ease-out' },
    );
  }

  /** A ring spreads on the floor around the token's foot. */
  ring(part: Part) {
    const box = part.getBBox();
    const rx = box.width * 0.55;
    const ring = document.createElementNS(SVG, 'ellipse');
    ring.setAttribute('class', 'f-ring');
    ring.setAttribute('cx', (box.x + box.width / 2).toFixed(1));
    ring.setAttribute('cy', (box.y + box.height - box.width / 4).toFixed(1));
    ring.setAttribute('rx', rx.toFixed(1));
    ring.setAttribute('ry', (rx / 2).toFixed(1));
    this.layer.append(ring);
    ring
      .animate([{ opacity: 0.9, transform: 'scale(0.7)' }, { opacity: 0, transform: 'scale(1.6)' }], {
        duration: 1100,
        easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)',
      })
      .finished.then(() => ring.remove(), () => ring.remove());
  }

  /** A small chip above the token (or offset from it), faded in. */
  tag(part: Part, pieces: Piece[], { dx = 0, dy = -16, align = 'middle' } = {}) {
    const box = part.getBBox();
    const chip = document.createElementNS(SVG, 'g');
    chip.setAttribute('class', 'f-chip');
    const rect = document.createElementNS(SVG, 'rect');
    const text = document.createElementNS(SVG, 'text');
    text.setAttribute('x', (box.x + box.width / 2 + dx).toFixed(1));
    text.setAttribute('y', (box.y + dy).toFixed(1));
    text.setAttribute('text-anchor', align);
    for (const [words, cls] of pieces) {
      const span = document.createElementNS(SVG, 'tspan');
      if (cls) span.setAttribute('class', cls);
      span.textContent = words.toUpperCase();
      text.append(span);
    }
    if (pieces.some(([, cls]) => cls === 'is-hot')) chip.classList.add('is-hot');
    chip.append(rect, text);
    this.svg.append(chip);
    // Keep the chip inside the figure: near an edge it slides in rather than being cut off.
    let t = text.getBBox();
    const view = this.svg.viewBox.baseVal;
    const shift = Math.min(0, view.width - 10 - (t.x + t.width + 7)) + Math.max(0, 10 - (t.x - 7));
    if (shift) {
      text.setAttribute('x', (Number(text.getAttribute('x')) + shift).toFixed(1));
      t = text.getBBox();
    }
    rect.setAttribute('x', (t.x - 7).toFixed(1));
    rect.setAttribute('y', (t.y - 4).toFixed(1));
    rect.setAttribute('width', (t.width + 14).toFixed(1));
    rect.setAttribute('height', (t.height + 8).toFixed(1));
    chip.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], {
      duration: 360,
      easing: 'ease-out',
      fill: 'forwards',
    });
    this.tags.push(chip);
    return chip;
  }

  untag(text: SVGGElement) {
    this.tags = this.tags.filter((t) => t !== text);
    text
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
      .finished.then(() => text.remove(), () => text.remove());
  }

  async clearTags() {
    [...this.tags].forEach((t) => this.untag(t));
    await this.wait(320);
  }
}

const endOf = (path: SVGPathElement) => path.getPointAtLength(path.getTotalLength());
const startOf = (path: SVGPathElement) => path.getPointAtLength(0);

// Deductions in, the invalid one disputed and paid.
async function recover(s: Stage, round: number) {
  const valid = s.routes('valid');
  const invalid = s.routes('invalid');
  const agent = s.part('agent');
  const paid = s.part('paid');
  const spark = agent.querySelector('.sx-icon > *');
  const amounts = ['$1,240', '$3,240', '$860', '$2,115'];

  // Valid deductions: the agent looks and lets them be.
  const checkValid = async (path: SVGPathElement) => {
    const dot = s.dot('is-dim', 2.5);
    await s.travel(dot, path, 1800, { from: 0.4, fade: true, curve: easeOut });
    dot.remove();
    agent.classList.add('is-seen');
    await s.wait(260);
    agent.classList.remove('is-seen');
  };
  void checkValid(valid[round % 3]);
  await s.wait(400);

  // The invalid one: the agent works it up, then it goes out and comes back paid.
  const dot = s.dot();
  const arrived = s.travel(dot, invalid[round % 2], 1800, { from: 0.4, fade: true, curve: easeOut });
  await s.wait(500);
  void checkValid(valid[(round + 1) % 3]);
  await arrived;
  dot.style.opacity = '0';
  agent.classList.add('is-working');
  s.hit(agent);
  spark?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], {
    duration: 1000,
    easing: 'cubic-bezier(0.6, 0, 0.3, 1)',
  });
  await s.wait(1000);
  agent.classList.remove('is-working');
  await s.travel(dot, s.route('out'), 1000);
  dot.remove();
  s.hit(paid);
  s.ring(paid);
  s.tag(paid, [[amounts[round % amounts.length], 'is-strong'], [' recovered']]);
  await s.wait(2400);
  await s.clearTags();
  await s.wait(500);
}

// Payments matched to invoices; the short one flagged with the gap.
async function match(s: Stage, round: number) {
  const flag = s.part('flag');
  const check = s.part('check');
  const flagLine = s.route('flag');
  const shorts = ['$412', '$1,080', '$265'];
  const docs: Part[] = [];

  const pay = async (path: SVGPathElement) => {
    const doc = s.part(path.dataset.to ?? '');
    const dot = s.dot('is-dim', 2.5);
    await s.travel(dot, path, 1400);
    dot.remove();
    doc.classList.add('is-matched');
    s.hit(doc);
    s.tag(doc, [['Matched']]);
    docs.push(doc);
  };
  const [first, second] = s.routes('match');
  void pay(first);
  await s.wait(550);
  await pay(second);
  await s.wait(400);

  // The third payment stops at the check: it doesn't cover its invoice.
  const dot = s.dot();
  await s.travel(dot, s.route('short'), 1000);
  dot.style.opacity = '0';
  s.hit(check);
  await s.wait(600);
  flagLine.classList.add('is-on');
  await s.travel(dot, flagLine, 900);
  dot.remove();
  flag.classList.add('is-on');
  s.hit(flag);
  s.ring(flag);
  // Below the token: above it, the label would crowd the matched invoice beside it.
  s.tag(flag, [['Short '], [shorts[round % shorts.length], 'is-hot']], { dy: flag.getBBox().height + 30 });
  await s.wait(2600);

  await s.clearTags();
  docs.forEach((doc) => doc.classList.remove('is-matched'));
  flag.classList.remove('is-on');
  flagLine.classList.remove('is-on');
  await s.wait(700);
}

// Cash waits at the open switch until you approve, then goes to inventory.
async function cash(s: Stage, round: number) {
  const lever = s.svg.querySelector<SVGPathElement>('.f-lever');
  const hinge = s.part('hinge');
  const person = s.part('person');
  const box = s.part('box');
  const out = s.route('cash-out');
  const amounts = ['$38,000', '$21,400', '$54,900'];

  const money = s.dot();
  await s.travel(money, s.route('cash-in'), 1200);
  const waiting = s.tag(hinge, [['Waiting for approval']], { dx: 14, dy: 30, align: 'start' });
  await s.wait(1100);

  // You approve: the person token dips and the go-ahead runs down to the switch.
  s.hit(person);
  const ok = s.dot('is-paper', 2.5);
  await s.travel(ok, s.route('approve'), 1000);
  ok.remove();
  s.untag(waiting);
  lever?.classList.remove('is-open');
  await s.wait(450);

  out.classList.add('is-on');
  const a = endOf(s.route('cash-in'));
  const b = startOf(out);
  const across = s.path(`M${a.x} ${a.y}L${b.x} ${b.y}${out.getAttribute('d')?.replace(/^M[^L]*/, '') ?? ''}`);
  await s.travel(money, across, 1300);
  across.remove();
  money.remove();
  s.hit(box);
  s.ring(box);
  s.tag(box, [[amounts[round % amounts.length], 'is-strong'], [' to inventory']]);
  await s.wait(2600);

  await s.clearTags();
  out.classList.remove('is-on');
  lever?.classList.add('is-open');
  await s.wait(900);
}

const STORIES: Record<string, (s: Stage, round: number) => Promise<void>> = { recover, match, cash };

/** Starts each figure's story once it is on screen, and pauses it while it is off screen. */
export function startSolutionStories(figures: Iterable<SVGSVGElement>) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const stages = new Map<Element, Stage>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) stages.get(entry.target)?.setRunning(entry.isIntersecting);
    },
    { threshold: 0.25 },
  );

  for (const svg of figures) {
    const story = STORIES[svg.dataset.story ?? ''];
    if (!story) continue;
    const stage = new Stage(svg);
    stages.set(svg, stage);
    // The figure fades in showing the moment before the story starts.
    svg.classList.add('is-staged');
    svg.querySelector('.f-lever')?.classList.add('is-open');
    observer.observe(svg);
    void (async () => {
      await stage.wait(1800); // let the figure finish fading in
      for (let round = 0; ; round++) await story(stage, round);
    })();
  }
  return () => observer.disconnect();
}
