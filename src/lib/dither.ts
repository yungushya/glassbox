export const DITHER_STATIC_TIME = 4;

const BAYER_SIZE = 8;
const BAYER_MASK = BAYER_SIZE - 1;
const MAX_RINGS = 8;
const RING_STRIDE = 3;
const RING_LIFETIME = 3.6;
const RING_SPEED = 26;
const RING_WIDTH = 3.6;
const TAU = Math.PI * 2;
const LUT_SIZE = 1024;
const LUT_MASK = LUT_SIZE - 1;
const LUT_SCALE = LUT_SIZE / TAU;

const SIN = new Float32Array(LUT_SIZE);

for (let i = 0; i < LUT_SIZE; i += 1) SIN[i] = Math.sin((i / LUT_SIZE) * TAU);

export const fastSin = (phase: number) =>
  SIN[(phase * LUT_SCALE) & LUT_MASK] ?? 0;

export const BAYER = (() => {
  const base = [0, 2, 3, 1];
  const out = new Float32Array(BAYER_SIZE * BAYER_SIZE);

  for (let y = 0; y < BAYER_SIZE; y += 1) {
    for (let x = 0; x < BAYER_SIZE; x += 1) {
      let value = 0;

      for (let i = 0; i < 3; i += 1) {
        const bx = (x >> i) & 1;
        const by = (y >> i) & 1;

        value += (base[by * 2 + bx] ?? 0) * 4 ** (2 - i);
      }

      out[y * BAYER_SIZE + x] = (value + 0.5) / (BAYER_SIZE * BAYER_SIZE);
    }
  }

  return out;
})();

export interface IDitherGrid {
  cols: number;
  rows: number;
  pitch: number;
  field: Float32Array;
  dx1: Float32Array;
  dx2: Float32Array;
  dy1: Float32Array;
  dy2: Float32Array;
  sx: Float32Array;
  sy: Float32Array;
}

export const createDitherGrid = (
  cols: number,
  rows: number,
  pitch: number
): IDitherGrid => ({
  cols,
  rows,
  pitch,
  field: new Float32Array(cols * rows),
  dx1: new Float32Array(cols),
  dx2: new Float32Array(cols),
  dy1: new Float32Array(rows),
  dy2: new Float32Array(rows),
  sx: new Float32Array(cols),
  sy: new Float32Array(rows)
});

export const fillWave = (grid: IDitherGrid, time: number, gain: number) => {
  const { cols, rows, field, dx1, dx2, dy1, dy2, sx, sy } = grid;
  const k = grid.pitch * 0.04;
  const c1x = cols * (0.5 + 0.32 * Math.sin(time * 0.23));
  const c1y = rows * (0.5 + 0.32 * Math.cos(time * 0.31));
  const c2x = cols * (0.5 + 0.35 * Math.cos(time * 0.17 + 1));
  const c2y = rows * (0.5 + 0.3 * Math.sin(time * 0.27 + 2));

  for (let x = 0; x < cols; x += 1) {
    dx1[x] = (x - c1x) ** 2;
    dx2[x] = (x - c2x) ** 2;
    sx[x] = Math.sin(x * k * 0.8 + time * 0.7);
  }

  for (let y = 0; y < rows; y += 1) {
    dy1[y] = (y - c1y) ** 2;
    dy2[y] = (y - c2y) ** 2;
    sy[y] = Math.sin(y * k * 0.9 - time * 0.5);
  }

  for (let y = 0; y < rows; y += 1) {
    const ay1 = dy1[y] ?? 0;
    const ay2 = dy2[y] ?? 0;
    const ay = sy[y] ?? 0;
    const row = y * cols;

    for (let x = 0; x < cols; x += 1) {
      const d1 = Math.sqrt((dx1[x] ?? 0) + ay1);
      const d2 = Math.sqrt((dx2[x] ?? 0) + ay2);
      const sum =
        fastSin(d1 * k - time * 1.1) +
        fastSin(d2 * k * 0.8 + time * 0.8) +
        (sx[x] ?? 0) * ay;
      const level = 0.5 + sum * 0.2;

      field[row + x] = (level < 0 ? 0 : level > 1 ? 1 : level) * gain;
    }
  }
};

export interface IRings {
  data: Float32Array;
  head: number;
  lastSpawn: number;
}

export const createRings = (): IRings => ({
  data: new Float32Array(MAX_RINGS * RING_STRIDE).fill(-1000),
  head: 0,
  lastSpawn: -100
});

export const spawnRing = (
  rings: IRings,
  x: number,
  y: number,
  time: number
) => {
  const i = rings.head * RING_STRIDE;

  rings.data[i] = x;
  rings.data[i + 1] = y;
  rings.data[i + 2] = time;
  rings.head = (rings.head + 1) % MAX_RINGS;
  rings.lastSpawn = time;
};

export const addRings = (grid: IDitherGrid, rings: IRings, now: number) => {
  const { cols, rows, field } = grid;

  for (let r = 0; r < MAX_RINGS; r += 1) {
    const rx = rings.data[r * RING_STRIDE] ?? -1000;
    const ry = rings.data[r * RING_STRIDE + 1] ?? -1000;
    const age = now - (rings.data[r * RING_STRIDE + 2] ?? -1000);

    if (age < 0 || age > RING_LIFETIME) continue;

    const radius = age * RING_SPEED;
    const fade = 1 - age / RING_LIFETIME;
    const reach = radius + RING_WIDTH + 1;
    const x0 = Math.max(0, Math.floor(rx - reach));
    const x1 = Math.min(cols - 1, Math.ceil(rx + reach));
    const y0 = Math.max(0, Math.floor(ry - reach));
    const y1 = Math.min(rows - 1, Math.ceil(ry + reach));

    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x - rx;
        const dy = y - ry;
        const edge =
          1 - Math.abs(Math.sqrt(dx * dx + dy * dy) - radius) / RING_WIDTH;

        if (edge <= 0) continue;

        const i = y * cols + x;

        field[i] = Math.min(1, (field[i] ?? 0) + edge * fade * 0.85);
      }
    }
  }
};

export const paintDither = (
  grid: IDitherGrid,
  pixels: Uint32Array,
  low: number,
  high: number
) => {
  const { cols, rows, field } = grid;

  for (let y = 0; y < rows; y += 1) {
    const bayerRow = (y & BAYER_MASK) * BAYER_SIZE;
    const row = y * cols;

    for (let x = 0; x < cols; x += 1) {
      pixels[row + x] =
        (field[row + x] ?? 0) > (BAYER[bayerRow + (x & BAYER_MASK)] ?? 0)
          ? high
          : low;
    }
  }
};
