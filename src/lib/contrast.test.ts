import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  checkBand,
  checkSurface,
  checkTheme,
  composite,
  contrastRatio,
  parseColor,
  readSurfaces,
  readThemes
} from '../../scripts/contrast.mjs';

describe('contrast math', () => {
  it('gives 21 for black on white', () => {
    const ratio = contrastRatio(parseColor('#000000'), parseColor('#ffffff'));

    expect(ratio).toBeCloseTo(21, 5);
  });

  it('gives 1 for the same color', () => {
    const color = parseColor('#c8004c');

    expect(contrastRatio(color, color)).toBeCloseTo(1, 5);
  });

  it('parses rgb with alpha', () => {
    expect(parseColor('rgb(17 17 20 / 0.08)')).toEqual({
      r: 17,
      g: 17,
      b: 20,
      a: 0.08
    });
  });

  it('composites a translucent color over a base', () => {
    const result = composite(
      { r: 0, g: 0, b: 0, a: 0.5 },
      { r: 200, g: 100, b: 0, a: 1 }
    );

    expect(result).toEqual({ r: 100, g: 50, b: 0, a: 1 });
  });

  it('rejects unsupported colors', () => {
    expect(() => parseColor('red')).toThrow();
  });
});

describe('design tokens', () => {
  const css = readFileSync('src/styles/globals.css', 'utf8');
  const themes = readThemes(css);

  it.each(Object.entries(themes))('%s theme passes AA', (_name, colors) => {
    const failed = checkTheme(colors).filter((result) => !result.ok);

    expect(failed).toEqual([]);
  });
});

describe('poster surfaces and scan band', () => {
  const css = readFileSync('src/styles/globals.css', 'utf8');
  const themes = readThemes(css);
  const surfaces = readSurfaces(css);
  const scan = parseColor('#d6ff3a');

  it.each(Object.entries(surfaces))('%s surface passes AA', (name, colors) => {
    const failed = checkSurface(colors, name).filter((result) => !result.ok);

    expect(failed).toEqual([]);
  });

  it.each([...Object.entries(themes), ...Object.entries(surfaces)])(
    'text keeps AA under the scan band on %s',
    (_name, colors) => {
      const failed = checkBand(colors, scan).filter((result) => !result.ok);

      expect(failed).toEqual([]);
    }
  );

  it('keeps big numerals visible on the dark theme', () => {
    const numeral = checkSurface(themes.dark, 'dark').filter(
      (result) => result.fg === 'numeral'
    );

    expect(numeral).toHaveLength(1);
    expect(numeral.every((result) => result.ok)).toBe(true);
  });
});

describe('decor layers', () => {
  it('keeps text readable over the brightest texture point', async () => {
    const { checkDecor, readPalette } =
      await import('../../scripts/contrast.mjs');
    const css = readFileSync('src/styles/globals.css', 'utf8');
    const rows = checkDecor(
      readThemes(css),
      readSurfaces(css),
      readPalette(css)
    );

    expect(rows.length).toBeGreaterThan(0);

    for (const [, results] of rows) {
      for (const r of results) expect(r.ok, `${r.fg} on ${r.bg}`).toBe(true);
    }
  });
});
