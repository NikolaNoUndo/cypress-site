/** Scroll reveals for the sections below the hero, and the earnings calculator. */

/** Fades each [data-reveal] element in the first time it scrolls into view. */
export function startReveals() {
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');
  document.documentElement.setAttribute('data-reveal-ready', '');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-revealed', '');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  );
  targets.forEach((target) => observer.observe(target));
  return () => observer.disconnect();
}

function money(millions: number) {
  if (millions >= 1) return `$${millions.toFixed(millions >= 10 ? 0 : 1)}M`;
  return `$${Math.round(millions * 1000)}K`;
}

/** Recoverable = sales × deduction rate × the share that can be disputed. */
export function startCalculator(form: HTMLFormElement) {
  const field = (name: string) => {
    const input = form.elements.namedItem(name);
    if (!(input instanceof HTMLInputElement)) throw new Error(`Missing calculator input ${name}`);
    return input;
  };
  const output = (name: string) => {
    const element = form.elements.namedItem(name);
    if (!(element instanceof HTMLOutputElement)) throw new Error(`Missing calculator output ${name}`);
    return element;
  };
  const text = (id: string) => {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Missing #${id}`);
    return element;
  };

  const sales = field('sales');
  const rate = field('rate');
  const dispute = field('dispute');
  const total = text('calc-total');
  const deductions = text('calc-deductions');
  const disputable = text('calc-disputable');

  // The track's vermilion fill runs up to the thumb, through the --fill variable.
  const paintFill = (input: HTMLInputElement) => {
    const min = Number(input.min);
    const share = (Number(input.value) - min) / (Number(input.max) - min);
    input.style.setProperty('--fill', String(share));
  };

  function update() {
    [sales, rate, dispute].forEach(paintFill);
    const taken = Number(sales.value) * (Number(rate.value) / 100);
    output('salesOut').value = money(Number(sales.value));
    output('rateOut').value = `${rate.value}%`;
    output('disputeOut').value = `${dispute.value}%`;
    deductions.textContent = money(taken);
    disputable.textContent = `× ${dispute.value}%`;
    total.textContent = money(taken * (Number(dispute.value) / 100));
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
}
