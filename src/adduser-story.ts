/**
 * The Add Cypress table plays the onboarding once the card scrolls into view: Add user is pressed,
 * a row opens, "Cypress" is typed, access is granted one area at a time, and the status goes
 * Invited > Connecting > Active. From then on, while the card is in view, Last activity keeps
 * updating with what the agent just did, next to your team's "2 hours ago" and "Yesterday".
 *
 * The parts are marked with data-part in dark-grid.html, which holds the finished row. Without JS,
 * or with reduced motion, that finished row is what shows. Names and numbers are illustrative.
 */

// What the agent does once it is connected, shown one after another under Last activity.
const ACTIVITY = [
  'Matched 212 remittance lines',
  'Disputed a $412 short pay',
  'Recovered $1,240 on claim #8817',
  'Coded 38 new deductions',
  'Sent backup for claim #4821',
  'Applied $96,300 in cash',
];

const NAME = 'Cypress';

export function startAddUserStory(panel: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const part = <T extends HTMLElement>(name: string) => {
    const found = panel.querySelector<T>(`[data-part="${name}"]`);
    if (!found) throw new Error(`Missing data-part="${name}" in the Add Cypress table`);
    return found;
  };
  const add = part('add');
  const row = part('row');
  const mark = part('mark');
  const name = part('name');
  const role = part('role');
  const access = [...part('access').children] as HTMLElement[];
  const activity = part('activity');
  const status = part('status');
  const [activityText, activityTime] = [...activity.children] as HTMLElement[];

  // Empty the row; the story fills it back in.
  panel.classList.add('is-staged');
  name.textContent = '';
  status.textContent = 'Invited';

  let visible = false;
  let resume: (() => void) | null = null;
  const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
  const inView = () => (visible ? Promise.resolve() : new Promise<void>((done) => (resume = done)));

  const card = panel.querySelector<HTMLElement>('.adduser-card') ?? panel;
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && resume) {
        resume();
        resume = null;
      }
    },
    { threshold: 0.3 },
  ).observe(card);

  const show = (element: HTMLElement) => element.classList.add('is-on');

  const swapActivity = async (text: string) => {
    const out = activity.animate(
      [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-4px)' }],
      { duration: 180, easing: 'ease-in' },
    );
    await out.finished;
    activityText.textContent = text;
    activityTime.textContent = 'Just now';
    activity.animate(
      [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
      { duration: 260, easing: 'ease-out' },
    );
  };

  void (async () => {
    await inView();
    await sleep(500);

    // Add user, and a new row opens at the top of the list.
    add.classList.remove('is-pressed');
    void add.offsetWidth;
    add.classList.add('is-pressed');
    await sleep(260);
    show(row);
    await sleep(600);

    // The name is typed in, then the agent's mark and role appear.
    name.classList.add('is-typing');
    for (let i = 1; i <= NAME.length; i++) {
      name.textContent = NAME.slice(0, i);
      await sleep(80);
    }
    await sleep(250);
    name.classList.remove('is-typing');
    show(mark);
    show(role);
    await sleep(500);

    // Access is granted one area at a time.
    for (const area of access) {
      show(area);
      await sleep(320);
    }
    await sleep(300);

    // It connects to the ERP and goes live.
    status.textContent = 'Connecting';
    await sleep(1100);
    status.textContent = 'Active';
    show(status);
    activityText.textContent = 'Connected to Your ERP';
    activityTime.textContent = 'Just now';
    show(activity);

    // From here on it keeps working, while the card is in view.
    for (let i = 0; ; i = (i + 1) % ACTIVITY.length) {
      await sleep(2800);
      await inView();
      await swapActivity(ACTIVITY[i]);
    }
  })();
}
