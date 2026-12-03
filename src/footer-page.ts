import '@fontsource-variable/geist/index.css';
import './styles.css';
import './footer-page.css';

const find = <T extends Element>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
};

// The wordmark is sized to fill the footer's width exactly, whatever the screen.
const wordmark = find<HTMLParagraphElement>('.ft-wordmark');
const word = find<HTMLSpanElement>('.ft-wordmark span');
const fit = () => {
  word.style.fontSize = '100px';
  const ratio = wordmark.clientWidth / word.getBoundingClientRect().width;
  word.style.fontSize = `${100 * ratio}px`;
};
new ResizeObserver(fit).observe(wordmark);
document.fonts.ready.then(fit);

// The pointer's position on the page, read out in the corner of the small print.
const coords = find<HTMLParagraphElement>('.ft-coords');
addEventListener('pointermove', (event) => {
  coords.textContent = `(${Math.round(event.pageX)}, ${Math.round(event.pageY)})`;
});
