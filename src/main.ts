import '@fontsource-variable/geist/index.css';
import '@fontsource-variable/source-serif-4/opsz.css';
import './styles.css';
import logo from './assets/logo.svg?raw';
import { startAsciiField } from './ascii-field';

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
}

find('.nav-logo').innerHTML = logo;

const toggle = find<HTMLButtonElement>('.nav-toggle');
const links = find('.nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
});

startAsciiField({
  image: find<HTMLImageElement>('.art-image'),
  canvas: find<HTMLCanvasElement>('.art-characters'),
  quiet: find<HTMLElement>('#copy'),
}).catch((error) => console.error('Character effect could not start', error));
