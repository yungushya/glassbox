import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CSS_PATH = resolve(process.cwd(), 'src/styles/globals.css');

export const AA_TEXT = 4.5;
export const AA_NON_TEXT = 3;

export const PAIRS = [
  ['text', 'bg', AA_TEXT],
  ['text', 'surface', AA_TEXT],
  ['text', 'raised', AA_TEXT],
  ['muted', 'bg', AA_TEXT],
  ['muted', 'surface', AA_TEXT],
  ['muted', 'raised', AA_TEXT],
  ['accent-text', 'bg', AA_TEXT],
  ['accent-text', 'surface', AA_TEXT],
  ['accent-text', 'raised', AA_TEXT],
  ['on-accent-fill', 'accent-fill', AA_TEXT],
  ['on-status', 'accepted', AA_TEXT],
  ['on-status', 'fixed', AA_TEXT],
  ['on-status', 'rewritten', AA_TEXT],
  ['on-tag-lime', 'tag-lime', AA_TEXT],
  ['on-tag-ink', 'tag-ink', AA_TEXT],
  ['on-tag-cobalt', 'tag-cobalt', AA_TEXT],
  ['on-tag-cobalt', 'tag-cobalt-stripe', AA_TEXT],
  ['border-strong', 'tag-ink', AA_NON_TEXT],
  ['on-hover-fill', 'hover-fill', AA_TEXT],
  ['on-inverse', 'inverse', AA_TEXT],
  ['on-error', 'error', AA_TEXT],
  ['error', 'bg', AA_TEXT],
  ['error', 'surface', AA_TEXT],
  ['error', 'raised', AA_TEXT],
  ['focus', 'bg', AA_NON_TEXT],
  ['focus', 'surface', AA_NON_TEXT],
  ['focus', 'raised', AA_NON_TEXT],
  ['accent', 'bg', AA_NON_TEXT],
  ['accent', 'surface', AA_NON_TEXT],
  ['accent', 'raised', AA_NON_TEXT],
  ['shadow', 'bg', AA_NON_TEXT],
  ['shadow-accent', 'bg', AA_NON_TEXT],
  ['border-strong', 'bg', AA_NON_TEXT],
  ['border-strong', 'surface', AA_NON_TEXT],
  ['border-strong', 'raised', AA_NON_TEXT]
];

export const SCRIM_PAIRS = [
  ['text', 'surface', AA_TEXT],
  ['muted', 'surface', AA_TEXT],
  ['text', 'raised', AA_TEXT],
  ['muted', 'raised', AA_TEXT],
  ['accent-text', 'raised', AA_TEXT]
];

export const SURFACE_PAIRS = [
  ['text', 'bg', AA_TEXT],
  ['muted', 'bg', AA_TEXT],
  ['accent-text', 'bg', AA_TEXT],
  ['on-accent-fill', 'accent-fill', AA_TEXT],
  ['focus', 'bg', AA_NON_TEXT],
  ['accent', 'bg', AA_NON_TEXT],
  ['border-strong', 'bg', AA_NON_TEXT]
];

export const BAND_PAIRS = [
  ['text', 'bg', AA_TEXT],
  ['muted', 'bg', AA_TEXT],
  ['accent-text', 'bg', AA_TEXT],
  ['text', 'surface', AA_TEXT],
  ['muted', 'surface', AA_TEXT],
  ['text', 'raised', AA_TEXT],
  ['muted', 'raised', AA_TEXT],
  ['accent-text', 'raised', AA_TEXT]
];

export const parseColor = (value) => {
  const hex = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (hex) {
    const n = Number.parseInt(hex[1], 16);

    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }

  const rgb = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\s*\)$/i.exec(
    value.trim()
  );
  if (rgb) {
    return { r: +rgb[1], g: +rgb[2], b: +rgb[3], a: rgb[4] ? +rgb[4] : 1 };
  }

  throw new Error(`Unsupported color: ${value}`);
};

export const composite = (top, bottom) => ({
  r: top.r * top.a + bottom.r * (1 - top.a),
  g: top.g * top.a + bottom.g * (1 - top.a),
  b: top.b * top.a + bottom.b * (1 - top.a),
  a: 1
});

const channel = (value) => {
  const s = value / 255;

  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

export const luminance = ({ r, g, b }) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

export const contrastRatio = (a, b) => {
  const la = luminance(a);
  const lb = luminance(b);

  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const readBlock = (css, opener) => {
  const start = css.indexOf(opener);
  if (start === -1) throw new Error(`Block not found: ${opener}`);
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') depth -= 1;
    if (depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`Unclosed block: ${opener}`);
};

export const readPalette = (css) => {
  const palette = {};
  for (const match of readBlock(css, ':root {').matchAll(
    /--palette-([a-z-]+):\s*([^;]+);/g
  )) {
    palette[match[1]] = match[2].trim();
  }

  return palette;
};

const readColors = (block, palette) => {
  const colors = {};
  for (const match of block.matchAll(/--color-([a-z-]+):\s*([^;]+);/g)) {
    if (match[2].startsWith('color-mix') || match[2] === 'initial') continue;
    const ref = /^var\(--palette-([a-z-]+)\)$/.exec(match[2].trim());
    colors[match[1]] = parseColor(ref ? palette[ref[1]] : match[2]);
  }

  return colors;
};

export const readThemes = (css) => {
  const palette = readPalette(css);
  const dark = readColors(readBlock(css, '@theme static'), palette);

  return { dark };
};

const SURFACES = ['cobalt', 'lime', 'paper'];

export const readSurfaces = (css) => {
  const palette = readPalette(css);
  const base = readColors(readBlock(css, '@theme static'), palette);

  return Object.fromEntries(
    SURFACES.map((name) => [
      name,
      {
        ...base,
        ...readColors(readBlock(css, `[data-surface='${name}'] {`), palette)
      }
    ])
  );
};

export const applyBand = (color, scan) => ({
  r: ((255 - color.r) * scan.r) / 255,
  g: ((255 - color.g) * scan.g) / 255,
  b: ((255 - color.b) * scan.b) / 255,
  a: 1
});

export const checkSurface = (colors, name) =>
  [
    ...SURFACE_PAIRS,
    ...(name === 'cobalt'
      ? []
      : [
          ['numeral', 'bg', AA_NON_TEXT],
          ['error', 'bg', AA_TEXT],
          ['error', 'raised', AA_TEXT],
          ['on-error', 'error', AA_TEXT],
          ['text', 'raised', AA_TEXT],
          ['muted', 'raised', AA_TEXT],
          ['border-strong', 'raised', AA_NON_TEXT]
        ]),
    ...(name === 'paper'
      ? [
          ['grid', 'raised', AA_NON_TEXT],
          ['text', 'accent-fill', AA_TEXT],
          ['text', 'fixed', AA_TEXT],
          ['text', 'accepted', AA_TEXT],
          ['disabled', 'raised', AA_NON_TEXT],
          ['disabled-edge', 'raised', AA_NON_TEXT]
        ]
      : [])
  ].map(([fg, bg, min]) => {
    const ratio = contrastRatio(colors[fg], colors[bg]);

    return { label: 'slab', fg, bg, min, ratio, ok: ratio >= min };
  });

export const DECOR_LAYERS = [
  { name: 'dashboard', surface: null, base: 'ink', top: 'cobalt', alpha: 0.7 },
  {
    name: 'hero dots',
    surface: 'cobalt',
    base: 'cobalt',
    top: 'blue',
    alpha: 0.5
  },
  {
    name: 'not-found texture',
    surface: 'cobalt',
    base: 'ink',
    top: 'cobalt',
    alpha: 1
  }
];

const DECOR_PAIRS = [
  ['text', AA_TEXT],
  ['muted', AA_TEXT],
  ['accent-text', AA_TEXT]
];

export const checkDecor = (themes, surfaces, palette) =>
  DECOR_LAYERS.map((layer) => {
    const colors = layer.surface ? surfaces[layer.surface] : themes.dark;
    const point = composite(
      { ...parseColor(palette[layer.top]), a: layer.alpha },
      parseColor(palette[layer.base])
    );
    const results = DECOR_PAIRS.map(([fg, min]) => {
      const ratio = contrastRatio(colors[fg], point);

      return {
        label: 'decor',
        fg,
        bg: layer.name,
        min,
        ratio,
        ok: ratio >= min
      };
    });

    return { name: `decor ${layer.name}`, results };
  });

export const checkBand = (colors, scan) =>
  BAND_PAIRS.map(([fg, bg, min]) => {
    const ratio = contrastRatio(
      applyBand(colors[fg], scan),
      applyBand(colors[bg], scan)
    );

    return { label: 'band', fg, bg, min, ratio, ok: ratio >= min };
  });

export const checkTheme = (colors) => {
  const results = [];
  const check = (fg, bg, min, label) => {
    const fgColor = colors[fg];
    const bgColor = colors[bg];
    if (!fgColor || !bgColor) throw new Error(`Unknown token: ${fg}/${bg}`);
    const ratio = contrastRatio(fgColor, bgColor);
    results.push({ label, fg, bg, min, ratio, ok: ratio >= min });
  };

  PAIRS.forEach(([fg, bg, min]) => {
    check(fg, bg, min, 'base');
  });

  const edge = Math.max(
    contrastRatio(colors['accent-fill'], colors.bg),
    contrastRatio(colors['on-accent-fill'], colors.bg)
  );
  results.push({
    label: 'edge',
    fg: 'accent-fill|on-accent-fill',
    bg: 'bg',
    min: AA_NON_TEXT,
    ratio: edge,
    ok: edge >= AA_NON_TEXT
  });

  const scrim = colors.scrim;
  const scrimmed = Object.fromEntries(
    ['surface', 'raised'].map((name) => [name, composite(scrim, colors[name])])
  );
  SCRIM_PAIRS.forEach(([fg, bg, min]) => {
    const ratio = contrastRatio(colors[fg], scrimmed[bg]);
    results.push({
      label: 'glass',
      fg,
      bg,
      min,
      ratio,
      ok: ratio >= min
    });
  });

  return results;
};

const print = (line) =>
  process.stdout.write(`${line}
`);

const run = () => {
  const css = readFileSync(CSS_PATH, 'utf8');
  const themes = readThemes(css);
  const surfaces = readSurfaces(css);
  const scan = parseColor(readPalette(css).lime);
  let failed = 0;

  for (const [name, colors] of Object.entries(themes)) {
    print(`\n${name}`);
    for (const r of checkTheme(colors)) {
      if (!r.ok) failed += 1;
      print(
        `${r.ok ? 'ok  ' : 'FAIL'} ${r.label.padEnd(5)} ${r.fg} on ${r.bg}: ${r.ratio.toFixed(2)} (min ${r.min})`
      );
    }
  }

  const extra = [
    ...Object.entries(surfaces).map(([name, colors]) => [
      `surface ${name}`,
      [...checkSurface(colors, name), ...checkBand(colors, scan)]
    ]),
    ...Object.entries(themes).map(([name, colors]) => [
      `band ${name}`,
      checkBand(colors, scan)
    ]),
    ...checkDecor(themes, surfaces, readPalette(css)).map(
      ({ name, results }) => [name, results]
    )
  ];

  for (const [name, results] of extra) {
    print(`\n${name}`);
    for (const r of results) {
      if (!r.ok) failed += 1;
      print(
        `${r.ok ? 'ok  ' : 'FAIL'} ${r.label.padEnd(5)} ${r.fg} on ${r.bg}: ${r.ratio.toFixed(2)} (min ${r.min})`
      );
    }
  }

  if (failed > 0) {
    console.error(`\n${failed} pair(s) below threshold`);
    process.exit(1);
  }

  print('\nall pairs pass');
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run();
