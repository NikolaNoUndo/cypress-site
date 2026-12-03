/**
 * Learns: each thread plays out like a live chat while it is on screen, then starts over.
 * The agent types (three dots), its message and the document it pulled come in, your reply
 * is typed, the verdict is stamped on the case (Approved / Corrected), the agent confirms,
 * and what it learned is written to memory, letter by letter. The second thread runs a little
 * behind the first.
 *
 * dark-grid.html holds the finished threads; without JS, or with reduced motion, that is what
 * shows. The earlier one-off row reveal is still in sections.css for that case.
 */

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

function playThread(thread: HTMLElement, lag: number) {
  const rows = [...thread.querySelectorAll<HTMLElement>('.learn-body > li')];
  const messages = rows.filter((row) => row.classList.contains('learn-msg'));
  const memory = thread.querySelector<HTMLElement>('.learn-memory');
  const tag = thread.querySelector<HTMLElement>('.hw-tag');
  const learned = memory?.querySelector('small');
  if (!memory || !tag || !learned || messages.length < 3) return;
  const lesson = learned.textContent ?? '';

  // The typing dots, laid over where each message's text will be.
  for (const message of messages) {
    const dots = document.createElement('span');
    dots.className = 'msg-typing';
    dots.setAttribute('aria-hidden', 'true');
    dots.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
    message.append(dots);
  }

  let visible = false;
  let resume: (() => void) | null = null;
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && resume) {
        resume();
        resume = null;
      }
    },
    { threshold: 0.35 },
  ).observe(thread);
  const inView = () => (visible ? Promise.resolve() : new Promise<void>((done) => (resume = done)));
  /** Waits ms, then holds on until the thread is on screen again. */
  const beat = async (ms: number) => {
    await sleep(ms);
    await inView();
  };

  const reset = () => {
    rows.forEach((row) => row.classList.remove('is-typing', 'is-in'));
    tag.classList.remove('is-in');
    memory.classList.remove('is-saved');
    learned.textContent = '';
  };

  const say = async (message: HTMLElement, typing: number) => {
    message.classList.add('is-typing');
    await beat(typing);
    message.classList.remove('is-typing');
    message.classList.add('is-in');
  };

  reset();
  void (async () => {
    await inView();
    await sleep(lag);
    for (;;) {
      await beat(500);
      // The agent finds the deduction and brings the document.
      await say(messages[0], 1100);
      await beat(1600);
      // Your decision.
      await say(messages[1], 900);
      await beat(500);
      tag.classList.add('is-in');
      await beat(1100);
      // The agent confirms, and keeps the rule for next time.
      await say(messages[2], 900);
      await beat(900);
      memory.classList.add('is-in');
      await beat(350);
      memory.classList.add('is-saved');
      for (let i = 1; i <= lesson.length; i++) {
        learned.textContent = lesson.slice(0, i);
        await sleep(45);
      }
      await beat(5200);
      // Clear the thread (the rows fade out) and play it again.
      reset();
      await sleep(600);
    }
  })();
}

export function startLearnStory(threads: Iterable<HTMLElement>) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let lag = 0;
  for (const thread of threads) {
    thread.closest('.learn-threads')?.classList.add('is-staged');
    playThread(thread, lag);
    lag += 2200;
  }
}
