/**
 * The Industries cards each play what their title says, on a loop, while they are on screen.
 * The moment the goal is reached gets its own beat: the token dips, a ring spreads, and the
 * figure turns vermilion.
 *
 *  chart     Cash back, month after month. The months rise one by one and the figure counts up
 *            beside them, to November's record: "Up 235% since March". Then it starts over.
 *  ask       Ask, don't dig. The question is typed, the records are searched, the three that
 *            answer it light up, and the signed POD comes up as the answer.
 *  portals   Deductions pulled from retailer portals. Each portal sends its batch into the block
 *            and the count adds up, to 142 deductions from 5 of 5 portals.
 *  match     Each line matched to its document. Three deductions in turn: the short line and the
 *            line in its document light up, the link is drawn, and the check lands.
 *  disputes  Disputes filed, cash returned. The list stops at each Filed dispute, the cash comes
 *            back (Filed turns into the amount), and the list runs on to the next one.
 *
 * The cards mark their moving parts with data-story / data-part (see dark-grid.html), and the
 * chart is drawn from a state by src/bento-chart.ts. Without JS, or with reduced motion, every
 * card shows its finished state. Names and amounts are illustrative.
 */

import { MONTHS, type ChartControl } from './bento-chart';

const SVG = 'http://www.w3.org/2000/svg';
const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

type Part = SVGGraphicsElement;

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

/** One card's clock: it only runs while the card is on screen. */
class Stage {
  private running = false;
  private waiting: Array<() => void> = [];

  constructor(readonly svg: SVGSVGElement) {}

  setRunning(on: boolean) {
    this.running = on;
    if (!on) return;
    const resume = this.waiting;
    this.waiting = [];
    resume.forEach((go) => go());
  }

  part<T extends Element = Part>(name: string): T {
    const found = this.svg.querySelector<T>(`[data-part="${name}"]`);
    if (!found) throw new Error(`Missing data-part="${name}" in a bento card`);
    return found;
  }

  parts<T extends Element = Part>(name: string): T[] {
    return [...this.svg.querySelectorAll<T>(`[data-part="${name}"]`)];
  }

  /** Runs fn(t) for t from 0 to 1 over ms, counting only time the card is on screen. */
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

  fade(targets: Element[], to: number, ms = 300) {
    const from = targets.map((t) => Number((t as SVGElement).style.opacity || 1));
    return this.frames(ms, (t) => {
      targets.forEach((target, i) => ((target as SVGElement).style.opacity = String(from[i] + (to - from[i]) * t)));
    });
  }

  /** The token dips as something lands on it. Uses `translate` so it leaves a transform attribute alone. */
  hit(part: Element) {
    part.animate([{ translate: '0 0' }, { translate: '0 3px', offset: 0.3 }, { translate: '0 0' }], {
      duration: 460,
      easing: 'ease-out',
    });
  }

  /** A ring spreads from a shape: a copy of its outline that grows and fades. */
  ring(layer: Element, shape: Element, { scale = 1.6, duration = 1100 } = {}) {
    const ring = shape.cloneNode(false) as SVGGraphicsElement;
    ring.removeAttribute('data-part');
    ring.setAttribute('class', 'f-ring');
    layer.append(ring);
    ring
      .animate([{ opacity: 0.9, transform: 'scale(1)' }, { opacity: 0, transform: `scale(${scale})` }], {
        duration,
        easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)',
      })
      .finished.then(() => ring.remove(), () => ring.remove());
  }

  /** A token pops in: grows from 60% and fades in, on its own centre. */
  pop(part: SVGElement, ms = 380) {
    part.style.transformBox = 'fill-box';
    part.style.transformOrigin = 'center';
    return this.frames(ms, (t) => {
      const k = easeOut(t);
      part.style.opacity = String(Math.min(1, t * 2));
      part.style.transform = `scale(${0.6 + 0.4 * k + 0.08 * Math.sin(Math.PI * t)})`;
    });
  }
}

/* ---------------------------------------------------------------- chart */

async function chart(s: Stage, control: ChartControl) {
  const shown = control.shown();
  const grown = MONTHS.map(() => 0);
  let value = 0;
  control.set({ grown: [...grown], value: 0, at: -1, done: false });
  await s.wait(500);

  // The months come in one by one; the figure counts up beside each.
  for (const i of shown) {
    const from = value;
    await s.frames(700, (t) => {
      const k = easeOut(t);
      grown[i] = k;
      value = from + (MONTHS[i].value - from) * k;
      control.set({ grown: [...grown], value, at: i });
    });
    // A beat on each month so its figure can be read before the next one rises.
    await s.wait(i === shown[shown.length - 1] ? 300 : 420);
  }

  // November's record: the top turns vermilion, the column dips and a ring spreads.
  control.set({ done: true });
  control.celebrate();
  await s.wait(3400);

  // Everything sinks back into the floor, and the year starts over.
  control.set({ at: -1, done: false });
  const top = [...grown];
  await s.frames(700, (t) => {
    const k = 1 - ease(t);
    control.set({ grown: top.map((g) => g * k) });
  });
  await s.wait(500);
}

/* ---------------------------------------------------------------- ask */

const QUESTION = 'Q: why did Target short-pay?';

async function ask(s: Stage) {
  const records = s.parts<SVGTextElement>('record');
  const link = s.part<SVGPathElement>('link');
  const fx = s.part('fx');
  const question = s.part<SVGTextElement>('question');
  const answer = s.part<SVGGElement>('answer');
  const chip = answer.querySelector('polygon');

  records.forEach((r) => r.classList.remove('is-hit'));
  link.style.opacity = '0';
  answer.style.opacity = '0';
  question.textContent = 'Q:';
  await s.wait(600);

  // The question is typed.
  for (let i = 3; i <= QUESTION.length; i++) {
    question.textContent = QUESTION.slice(0, i);
    await s.wait(38);
  }
  await s.wait(400);

  // The records are searched; the ones behind the answer stay lit.
  for (const record of records) {
    record.classList.add('is-scan');
    await s.wait(200);
    record.classList.remove('is-scan');
    if (record.hasAttribute('data-hit')) record.classList.add('is-hit');
  }
  await s.wait(250);

  // The answer comes up from the question.
  const length = link.getTotalLength();
  const dot = el('circle', { class: 'b-dot', r: 3.5 });
  fx.append(dot);
  await s.frames(700, (t) => {
    const p = link.getPointAtLength(length * ease(t));
    dot.setAttribute('cx', p.x.toFixed(1));
    dot.setAttribute('cy', p.y.toFixed(1));
    link.style.opacity = String(Math.min(1, t * 2));
  });
  dot.remove();
  if (chip) s.ring(fx, chip, { scale: 1.4 });
  await s.pop(answer);
  await s.wait(2800);

  // Clear, and ask again.
  await s.fade([answer, link], 0, 400);
  records.forEach((r) => r.classList.remove('is-hit'));
  question.textContent = 'Q:';
  await s.wait(700);
}

/* ---------------------------------------------------------------- portals */

async function portals(s: Stage) {
  const feeds = s.parts<SVGPathElement>('feed');
  const tags = s.parts<SVGGElement>('portal');
  const fx = s.part('fx');
  const count = s.part<SVGTextElement>('count');
  const synced = s.part<SVGTextElement>('synced');
  const block = s.part<SVGGElement>('block');
  const top = block.querySelector('.hive-top');

  let total = 0;
  let done = 0;
  const show = () => {
    count.textContent = `${total} deductions`;
    synced.textContent = `${done} of ${feeds.length} portals synced`;
  };
  show();
  synced.classList.remove('is-done');
  feeds.forEach((f) => (f.style.opacity = '0.3'));
  await s.wait(700);

  // Each portal sends its batch to the block, one after another.
  const runs = feeds.map(async (feed, i) => {
    await s.wait(i * 380);
    const batch = Number(feed.dataset.count ?? 0);
    const length = feed.getTotalLength();
    const dot = el('circle', { class: 'b-dot', r: 3.5 });
    fx.append(dot);
    feed.style.opacity = '1';
    if (tags[i]) s.hit(tags[i]);
    await s.frames(1100, (t) => {
      const p = feed.getPointAtLength(length * ease(t));
      dot.setAttribute('cx', p.x.toFixed(1));
      dot.setAttribute('cy', p.y.toFixed(1));
      dot.style.opacity = String(Math.min(1, t * 4));
    });
    dot.remove();
    s.hit(block);
    const from = total;
    done += 1;
    await s.frames(300, (t) => {
      total = Math.round(from + batch * t);
      show();
    });
  });
  await Promise.all(runs);

  // All five in: the block rings and the line says so.
  synced.classList.add('is-done');
  if (top) s.ring(fx, top, { scale: 1.8, duration: 1300 });
  await s.wait(2600);

  await s.fade(feeds, 0.3, 400);
  total = 0;
  done = 0;
  show();
  synced.classList.remove('is-done');
  await s.wait(500);
}

/* ---------------------------------------------------------------- match */

/** The deductions the card runs through, each with the document that backs it. */
const MATCHES = [
  {
    'd-head': 'Deduction #2041', 'd-sub': 'Target · short ship', 'd-amount': '$1,200', 'd-line': '48 cases short',
    'p-head': 'Proof of delivery', 'p-sub': 'Target DC · Denver', 'p-line': '48 / 48 cases', 'p-foot': 'Signed 03/14',
  },
  {
    'd-head': 'Deduction #2038', 'd-sub': 'Walmart · promo', 'd-amount': '$2,400', 'd-line': 'Promo 22-B',
    'p-head': 'Promo agreement', 'p-sub': 'Walmart · spring', 'p-line': 'Promo 22-B', 'p-foot': 'Signed 01/20',
  },
  {
    'd-head': 'Deduction #2035', 'd-sub': 'Kroger · pricing', 'd-amount': '$860', 'd-line': '$14.20 a case',
    'p-head': 'Price list Q1', 'p-sub': 'Kroger · contract', 'p-line': '$14.20 a case', 'p-foot': 'Updated 01/02',
  },
];

async function match(s: Stage, round: number) {
  const set = MATCHES[round % MATCHES.length];
  const texts = Object.keys(set).map((key) => s.part<SVGTextElement>(key));
  const dLine = s.part<SVGTextElement>('d-line');
  const pLine = s.part<SVGTextElement>('p-line');
  const line = s.part<SVGPathElement>('match');
  const badge = s.part<SVGGElement>('badge');
  const hex = badge.querySelector('.iso-badge-hex');
  const fx = s.part('fx');

  Object.entries(set).forEach(([key, text]) => (s.part(key).textContent = text));
  line.style.strokeDashoffset = '1';
  badge.style.opacity = '0';
  await s.fade(texts, 1, 350);
  await s.wait(500);

  // The deduction's line, then the line in the document that answers it.
  dLine.classList.add('is-mark');
  await s.wait(550);
  pLine.classList.add('is-mark');
  await s.wait(350);

  // They are linked, and the check lands.
  await s.frames(700, (t) => (line.style.strokeDashoffset = String(1 - ease(t))));
  if (hex) s.ring(fx, hex, { scale: 1.7 });
  await s.pop(badge);
  s.hit(badge);
  await s.wait(2000);

  // On to the next deduction.
  await s.fade([...texts, badge, line], 0, 400);
  dLine.classList.remove('is-mark');
  pLine.classList.remove('is-mark');
  line.style.opacity = '1';
  await s.wait(300);
}

/* ---------------------------------------------------------------- disputes */

const CASES = [
  ['Target · short ship', '$1,200'],
  ['Walmart · promo', '$2,400'],
  ['Kroger · pricing', '$860'],
  ['UNFI · unsaleables', '$410'],
  ['KeHE · pricing', '$1,150'],
  ['Costco · short ship', '$3,240'],
];
/** Space between the rows, in the floor's units. */
const ROW = 44;
/** Where a Filed dispute stops: the middle of the card. */
const FOCUS = 80;
/** The stretch of the floor that can show on the card. */
const ABOVE = -180;
const BELOW = 380;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const kind = (k: number) => (['paid', 'filed', 'review', 'paid', 'filed'] as const)[mod(k, 5)];

/** The list as one endless run of disputes; row k sits at k × ROW minus how far it has run. */
function disputes(s: Stage) {
  const drift = s.svg.querySelector<SVGGElement>('.iso-drift');
  if (!drift) throw new Error('Missing .iso-drift in the disputes card');
  drift.replaceChildren();
  const rows = new Map<number, { g: SVGGElement; chip: SVGPolygonElement; label: SVGTextElement }>();
  let run = 0;
  // Every Filed dispute up to this one has been paid.
  let paidUpTo = Math.ceil(FOCUS / ROW) - 1;

  const setStatus = (k: number, row: { chip: SVGPolygonElement; label: SVGTextElement }) => {
    const status = kind(k);
    const paid = status === 'paid' || (status === 'filed' && k <= paidUpTo);
    row.chip.setAttribute('class', paid ? 'iso-chip-hot' : status === 'review' ? 'iso-chip-stone' : 'iso-chip');
    row.label.setAttribute('class', paid ? 'iso-text iso-text-on' : 'iso-text');
    row.label.textContent = paid ? `+${CASES[mod(k, CASES.length)][1]}` : status === 'review' ? 'In review' : 'Filed';
  };

  const place = () => {
    const first = Math.ceil((run + ABOVE) / ROW);
    const last = Math.floor((run + BELOW) / ROW);
    for (const [k, row] of rows) {
      if (k < first || k > last) {
        row.g.remove();
        rows.delete(k);
      }
    }
    for (let k = first; k <= last; k++) {
      let row = rows.get(k);
      if (!row) {
        const g = el('g');
        const id = el('text', { class: 'iso-label', x: 0, y: 0 });
        id.textContent = `#${2030 + k}`;
        const name = el('text', { class: 'iso-text', x: 46, y: 0 });
        name.textContent = CASES[mod(k, CASES.length)][0];
        const chip = el('polygon', { points: '200,-4 208,-14 276,-14 284,-4 276,6 208,6' });
        const label = el('text', { x: 212, y: 0 });
        g.append(id, name, chip, label);
        row = { g, chip, label };
        setStatus(k, row);
        rows.set(k, row);
        drift.append(g);
      }
      row.g.setAttribute('transform', `translate(0 ${(k * ROW - run).toFixed(1)})`);
    }
  };
  place();

  return async () => {
    // Run on to the next Filed dispute and stop it in the middle.
    let next = paidUpTo + 1;
    while (kind(next) !== 'filed') next++;
    const from = run;
    const to = next * ROW - FOCUS;
    await s.frames(600 + (to - from) * 14, (t) => {
      run = from + (to - from) * ease(t);
      place();
    });
    await s.wait(500);

    // The cash comes back: Filed turns into the amount.
    paidUpTo = next;
    const row = rows.get(next);
    if (row) {
      setStatus(next, row);
      s.ring(row.g, row.chip, { scale: 1.5 });
      for (const piece of [row.chip, row.label]) {
        piece.style.transformBox = 'fill-box';
        piece.style.transformOrigin = 'center';
        piece.animate([{ scale: '1' }, { scale: '1.12', offset: 0.35 }, { scale: '1' }], { duration: 420, easing: 'ease-out' });
      }
    }
    await s.wait(1400);
  };
}

/* ---------------------------------------------------------------- start */

/**
 * Starts each card's story once it is on screen, and pauses it while it is off screen. The chart
 * is optional: only the cards that are on the page play.
 */
export function startBentoStories(cards: Iterable<SVGSVGElement>, chartSvg?: SVGSVGElement | null, control?: ChartControl) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const stages = new Map<Element, Stage>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) stages.get(entry.target)?.setRunning(entry.isIntersecting);
    },
    { threshold: 0.25 },
  );
  const stage = (svg: SVGSVGElement) => {
    const s = new Stage(svg);
    stages.set(svg, s);
    svg.classList.add('is-staged');
    observer.observe(svg);
    return s;
  };

  if (chartSvg && control) {
    const c = stage(chartSvg);
    control.set({ grown: MONTHS.map(() => 0), value: 0, at: -1, done: false });
    void (async () => {
      await c.wait(600);
      for (;;) await chart(c, control);
    })();
  }

  for (const svg of cards) {
    const name = svg.dataset.story;
    if (name !== 'ask' && name !== 'portals' && name !== 'match' && name !== 'disputes') continue;
    const s = stage(svg);
    void (async () => {
      const step = name === 'disputes' ? disputes(s) : null;
      await s.wait(600);
      for (let round = 0; ; round++) {
        if (step) await step();
        else if (name === 'ask') await ask(s);
        else if (name === 'portals') await portals(s);
        else await match(s, round);
      }
    })();
  }
  return () => observer.disconnect();
}
