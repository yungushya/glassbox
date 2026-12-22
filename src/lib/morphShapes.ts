export const MORPH_POINTS = 48;

const CENTER = 200;

type TVertex = readonly [number, number];

const fromPolygon = (verts: readonly TVertex[]) => {
  const n = verts.length;
  const lengths = verts.map((a, i) => {
    const b = verts[(i + 1) % n] ?? a;

    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
  const total = lengths.reduce((sum, len) => sum + len, 0);
  const out = new Float32Array(MORPH_POINTS * 2);
  let edge = 0;
  let edgeStart = 0;

  for (let k = 0; k < MORPH_POINTS; k += 1) {
    const dist = (k / MORPH_POINTS) * total;

    while (edge < n - 1 && dist > edgeStart + (lengths[edge] ?? 0)) {
      edgeStart += lengths[edge] ?? 0;
      edge += 1;
    }

    const a = verts[edge] ?? [0, 0];
    const b = verts[(edge + 1) % n] ?? a;
    const t = (dist - edgeStart) / Math.max(1e-6, lengths[edge] ?? 1);

    out[k * 2] = a[0] + (b[0] - a[0]) * t;
    out[k * 2 + 1] = a[1] + (b[1] - a[1]) * t;
  }

  return out;
};

const circle = () => {
  const out = new Float32Array(MORPH_POINTS * 2);

  for (let k = 0; k < MORPH_POINTS; k += 1) {
    const a = (k / MORPH_POINTS) * Math.PI * 2;

    out[k * 2] = CENTER + Math.sin(a) * 140;
    out[k * 2 + 1] = CENTER - Math.cos(a) * 140;
  }

  return out;
};

const star = () => {
  const verts: TVertex[] = [];

  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 165 : 70;

    verts.push([CENTER + Math.sin(a) * r, CENTER - Math.cos(a) * r + 6]);
  }

  return fromPolygon(verts);
};

export const MORPH_CIRCLE = circle();

export const MORPH_STAR = star();

export const MORPH_SQUARE = fromPolygon([
  [60, 60],
  [340, 60],
  [340, 340],
  [60, 340]
]);

export const MORPH_TRIANGLE = fromPolygon([
  [200, 40],
  [350, 330],
  [50, 330]
]);

export const MORPH_CHECK = fromPolygon([
  [60, 205],
  [100, 165],
  [165, 230],
  [300, 95],
  [340, 135],
  [165, 310]
]);

export const toMorphPath = (pts: Float32Array) => {
  let d = '';

  for (let k = 0; k < MORPH_POINTS; k += 1) {
    d += `${k === 0 ? 'M' : 'L'}${(pts[k * 2] ?? 0).toFixed(1)} ${(pts[k * 2 + 1] ?? 0).toFixed(1)}`;
  }

  return `${d}Z`;
};

export const lerpMorph = (
  from: Float32Array,
  to: Float32Array,
  k: number,
  out: Float32Array
) => {
  for (let i = 0; i < MORPH_POINTS * 2; i += 1) {
    const a = from[i] ?? 0;

    out[i] = a + ((to[i] ?? 0) - a) * k;
  }
};

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
