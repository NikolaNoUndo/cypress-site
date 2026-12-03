/**
 * Sparse characters that fade in and out across the hero.
 *
 * On the land, short runs of cells turn dark and show a Vermilion character. In
 * the sky, loose patches of Ink characters, a few of them Vermilion, drift from
 * place to place. Every run ("spark") fades in, holds, fades out completely and comes
 * back somewhere else. Nothing reacts to the pointer.
 */

const CELL_W = 10;
const CELL_H = 14;
const FRAME_MS = 33;

/** Land cells per spark: higher is sparser. */
const LAND_CELLS_PER_SPARK = 80;
/** Visible hero pixels per sky patch: higher is sparser. */
const SKY_PIXELS_PER_PATCH = 230_000;
const SPARKS_PER_PATCH = 34;
const PATCH_RADIUS = 170;
const PATCH_SECONDS = 3;
/** Sky characters start below the navigation bar. */
const SKY_FIRST_ROW = 6;
/** Share of sky sparks in Vermilion. */
const SKY_ACCENT = 0.2;
/** How long a spark lives; each one keeps one of these. */
const LIVES = [1, 1.5];
/** Shares of a life spent fading in and fading out. */
const FADE_IN = 0.35;
const FADE_OUT = 0.45;

// Light to heavy. Money first: this is about recovering cash.
const RAMP = ['=/+', '17%', '%530', '$8913', '$8053%9'];
const DUST = '..++$$000';

interface Options {
  image: HTMLImageElement;
  canvas: HTMLCanvasElement;
  /** Kept free of sky characters so the text stays readable. */
  quiet: HTMLElement;
  /** Colour of the loose sky characters. Ink by default; use paper on a dark background. */
  dust?: string;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Stable pseudo-random value in [0, 1) for up to three integers. */
function random(a: number, b = 0, c = 0): number {
  let h = Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 1, 0x85ebca6b) ^ Math.imul(c + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

function pick(list: string, value: number): string {
  return list[Math.floor(value * list.length)];
}

/** Opacity over one life: 0 at both ends, smooth in between. */
function envelope(age: number): number {
  const level = Math.max(0, Math.min(1, age / FADE_IN, (1 - age) / FADE_OUT));
  return level * level * (3 - 2 * level);
}

/** Where a spark is in its current life. */
function lifeOf(id: number, seconds: number) {
  const life = LIVES[Math.floor(random(id, 1) * LIVES.length)];
  const time = seconds / life + random(id, 2);
  const cycle = Math.floor(time);
  return { cycle, age: time - cycle, born: (cycle - random(id, 2)) * life };
}

export async function startAsciiField({ image, canvas, quiet, dust }: Options): Promise<void> {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;

  const styles = getComputedStyle(document.documentElement);
  const token = (name: string) => styles.getPropertyValue(name).trim();
  const ink = token('--ink');
  const vermilion = token('--vermilion');
  const dustColor = dust ?? ink;
  const font = `600 14px ${token('--font-sans')}`;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  await Promise.all([image.decode(), document.fonts.load(font, '$0')]);

  let width = 0;
  let height = 0;
  let cols = 0;
  let cover = new Float32Array(0);
  let landCells: number[] = [];
  let quietBox: Box = { left: 0, top: 0, right: 0, bottom: 0 };
  let lastDraw = -Infinity;

  function sampleArt(view: DOMRect) {
    cols = Math.ceil(width / CELL_W);
    const rows = Math.ceil(height / CELL_H);

    // Repeat what object-fit: cover and object-position do to the image.
    const box = image.getBoundingClientRect();
    const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    const [px = 50, py = 50] = getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
    const left = box.left - view.left + (box.width - w) * (px / 100);
    const top = box.top - view.top + (box.height - h) * (py / 100);

    const sample = document.createElement('canvas');
    sample.width = cols;
    sample.height = rows;
    const s = sample.getContext('2d', { willReadFrequently: true })!;
    s.imageSmoothingQuality = 'high';
    s.fillStyle = ink;
    s.fillRect(0, 0, cols, rows);
    s.drawImage(image, left / CELL_W, top / CELL_H, w / CELL_W, h / CELL_H);
    const { data } = s.getImageData(0, 0, cols, rows);

    cover = new Float32Array(cols * rows);
    landCells = [];
    for (let i = 0; i < cover.length; i++) {
      // The sky is pale and cool; the land is dark or warmer than blue.
      const [r, g, b] = data.subarray(i * 4, i * 4 + 3);
      const dark = (150 - (r + g + b) / 3) / 100;
      const warm = (r - b) / 40;
      cover[i] = Math.max(0, Math.min(1, Math.max(dark, warm)));
      if (cover[i] > 0.4) landCells.push(i);
    }
  }

  function drawGlyph(glyph: string, x: number, y: number) {
    ctx.fillText(glyph, x + CELL_W / 2, y + CELL_H / 2 + 0.5);
  }

  function drawLand(seconds: number) {
    const count = Math.round(landCells.length / LAND_CELLS_PER_SPARK);
    for (let id = 0; id < count; id++) {
      const { cycle, age } = lifeOf(id, seconds);
      const alpha = envelope(age);
      if (alpha < 0.01) continue;
      const start = landCells[Math.floor(random(id, cycle, 3) * landCells.length)];
      const length = Math.max(1, Math.floor(random(id, cycle, 4) ** 2 * 4.4));
      const change = Math.floor(age * 3);

      for (let n = 0; n < length && (start % cols) + n < cols; n++) {
        const i = start + n;
        // Runs may step off the land into the sky.
        const x = (i % cols) * CELL_W;
        const y = Math.floor(i / cols) * CELL_H;
        const tier = RAMP[Math.min(RAMP.length - 1, Math.floor(cover[i] * RAMP.length))];
        ctx.globalAlpha = alpha;
        ctx.fillStyle = ink;
        ctx.fillRect(x, y, CELL_W, CELL_H);
        ctx.fillStyle = vermilion;
        drawGlyph(pick(tier, random(i, cycle, change)), x, y);
      }
    }
  }

  function patchCentre(patch: number, seconds: number, patches: number) {
    // Patches take turns moving, and each keeps to its own column so they stay spread out.
    const turn = Math.floor(seconds / PATCH_SECONDS + patch / patches);
    const column = (patch * 2 + turn) % patches;
    const x = ((column + random(patch, turn, 5)) / patches) * width;
    const y = (0.04 + 0.92 * random(patch, turn, 6)) * height;
    return { x, y };
  }

  function drawSky(seconds: number) {
    const patches = Math.max(2, Math.round((width * height) / SKY_PIXELS_PER_PATCH));
    const radius = Math.min(PATCH_RADIUS, width * 0.3);
    const perPatch = Math.round(SPARKS_PER_PATCH * (radius / PATCH_RADIUS) ** 2);
    for (let patch = 0; patch < patches; patch++) {
      for (let n = 0; n < perPatch; n++) {
        const id = 10_000 + patch * 1000 + n;
        const { cycle, age, born } = lifeOf(id, seconds);
        const fade = envelope(age);
        if (fade < 0.01) continue;

        const centre = patchCentre(patch, born, patches);
        const distance = Math.sqrt(random(id, cycle, 7));
        const angle = random(id, cycle, 8) * Math.PI * 2;
        const col = Math.floor((centre.x + Math.cos(angle) * distance * radius) / CELL_W);
        const row = Math.floor((centre.y + Math.sin(angle) * distance * radius) / CELL_H);
        if (col < 0 || col >= cols || row < SKY_FIRST_ROW) continue;
        const i = row * cols + col;
        if (i >= cover.length || cover[i] > 0.2) continue;

        const x = col * CELL_W;
        const y = row * CELL_H;
        if (x > quietBox.left && x < quietBox.right && y > quietBox.top && y < quietBox.bottom) continue;
        ctx.globalAlpha = fade * (0.62 - 0.4 * distance);
        ctx.fillStyle = random(id, cycle, 10) < SKY_ACCENT ? vermilion : dustColor;
        drawGlyph(pick(DUST, random(id, cycle, 9)), x, y);
      }
    }
  }

  function draw(now: number) {
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    drawSky(now / 1000);
    drawLand(now / 1000);
  }

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const view = canvas.getBoundingClientRect();
    const box = quiet.getBoundingClientRect();
    quietBox = {
      left: box.left - view.left - 32,
      top: box.top - view.top - 32,
      right: box.right - view.left + 22,
      bottom: box.bottom - view.top + 18,
    };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    sampleArt(view);
    draw(performance.now());
  }

  function tick(now: number) {
    if (!reducedMotion.matches && now - lastDraw >= FRAME_MS) {
      lastDraw = now;
      draw(now);
    }
    requestAnimationFrame(tick);
  }

  measure();
  requestAnimationFrame(tick);
  const observer = new ResizeObserver(measure);
  observer.observe(canvas);
  observer.observe(quiet);
}
