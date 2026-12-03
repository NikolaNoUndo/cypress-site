import '@fontsource-variable/geist/index.css';
import '@fontsource-variable/source-serif-4/opsz.css';
import './styles.css';
import './banner.css';
import logo from './assets/logo.svg?raw';
import { startAsciiField } from './ascii-field';

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
}

find('.banner-logo').innerHTML = logo;

startAsciiField({
  image: find<HTMLImageElement>('.banner-photo'),
  canvas: find<HTMLCanvasElement>('.banner-characters'),
  quiet: find<HTMLElement>('.banner-copy'),
  dust: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(),
}).catch((error) => console.error('Character effect could not start', error));
