import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  checkTheme,
  composite,
  contrastRatio,
  parseColor,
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
