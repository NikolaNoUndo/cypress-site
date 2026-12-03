import '@fontsource-variable/geist/index.css';
import '@fontsource-variable/source-serif-4/opsz.css';
import './styles.css';
import './coming-soon.css';
import { startFooterLogo } from './footer-logo';

const find = <T extends Element>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
};

startFooterLogo(find<HTMLElement>('.soon-mark'));

// Chamfered rings spread out from the band's right edge, like the logo's depth layers pulled apart.
const bandArt = find<SVGSVGElement>('.soon-band-art');
const RINGS = 18;
for (let i = 0; i < RINGS; i++) {
  const cx = 1440;
  const cy = 80;
  const w = 36 + i * 46;
  const h = 14 + i * 18;
  const c = h * 0.6;
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  ring.setAttribute(
    'd',
    `M${cx - w + c} ${cy - h}H${cx + w - c}L${cx + w} ${cy - h + c}V${cy + h - c}L${cx + w - c} ${cy + h}` +
      `H${cx - w + c}L${cx - w} ${cy + h - c}V${cy - h + c}Z`,
  );
  ring.style.setProperty('--ring', String(i));
  bandArt.append(ring);
}

// There is no list to send to yet, so the form only checks the address and thanks the visitor.
const form = find<HTMLFormElement>('.soon-form');
const email = find<HTMLInputElement>('.soon-input');
const note = find<HTMLParagraphElement>('.soon-form-note');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  note.hidden = false;
  if (!email.checkValidity()) {
    note.textContent = 'Enter a valid email address.';
    email.focus();
    return;
  }
  note.textContent = "Thanks. We'll write when Cypress opens.";
  form.classList.add('is-sent');
  email.value = '';
});
