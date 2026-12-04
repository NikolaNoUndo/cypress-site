import '@fontsource-variable/geist/index.css';
import '@fontsource-variable/source-serif-4/opsz.css';
import './styles.css';
import './dark-grid.css';
import './sections.css';
import logo from './assets/logo.svg?raw';
import { startReveals } from './sections';
import { startSolutionStories } from './sol-stories';
import { startLearnStory } from './learn-story';
import { startWinTab } from './win-tab';
import { startHeroField } from './hero-field';
import { startWireObjects } from './wire-objects';
import { startBentoStories } from './bento-stories';
import { startUseCases } from './use-cases';

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
}

find('.nav-logo').innerHTML = logo;

// Agent avatars show just the mark: the logo with its viewBox cropped to the symbol on the left.
document.querySelectorAll('.agent-mark').forEach((avatar) => {
  avatar.innerHTML = logo;
  avatar.querySelector('svg')?.setAttribute('viewBox', '0 0 290 277');
});

const toggle = find<HTMLButtonElement>('.grid-nav-toggle');
const links = find('.grid-nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
});

// The nav stays in the hero: it scrolls away with the page and doesn't follow the reader down.

// The hero's field of cash drops its recovered bundles on CSS alone (scripts/gen-hero-wire.mjs);
// startHeroField adds the pointer. The network web (hero-network.ts) and the tile field (grid-field.ts)
// are kept: archive/hero-network.html has the markup that startHeroNetwork drew into. The hanging
// lamps' scroll lift is in archive/hero-lamps.ts.
startHeroField(document.querySelector<SVGSVGElement>('.hero-wire'));
startReveals();
startSolutionStories(document.querySelectorAll<HTMLElement>('.sk[data-story]'));
startWireObjects(document.querySelectorAll<HTMLElement>('.sol-art'));
startBentoStories(document.querySelectorAll<SVGSVGElement>('.b-iso[data-story]'));
startUseCases(document.querySelector<HTMLElement>('.uc'));
startLearnStory(document.querySelectorAll<HTMLElement>('.learn-thread'));
startWinTab(find<HTMLElement>('.win-tab.is-active'));
