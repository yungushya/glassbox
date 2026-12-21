import { describe, expect, it } from 'vitest';

import {
  addRings,
  BAYER,
  createDitherGrid,
  createRings,
  fillWave,
  paintDither,
  spawnRing
} from './dither';

describe('BAYER', () => {
  it('holds 64 distinct thresholds inside 0..1', () => {
    const values = new Set(Array.from(BAYER));

    expect(values.size).toBe(64);
    expect(Math.min(...BAYER)).toBeGreaterThan(0);
    expect(Math.max(...BAYER)).toBeLessThan(1);
  });
});

describe('fillWave', () => {
  it('keeps the field within 0..gain', () => {
    const grid = createDitherGrid(40, 30, 6);

    fillWave(grid, 3.2, 0.5);

    expect(Math.min(...grid.field)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...grid.field)).toBeLessThanOrEqual(0.5);
  });

  it('changes with time', () => {
    const grid = createDitherGrid(40, 30, 6);

    fillWave(grid, 1, 1);
    const first = Array.from(grid.field);

    fillWave(grid, 2, 1);

    expect(Array.from(grid.field)).not.toEqual(first);
  });
});

describe('addRings', () => {
  it('brightens cells on the ring and stays within 1', () => {
    const grid = createDitherGrid(60, 60, 6);
    const rings = createRings();

    spawnRing(rings, 30, 30, 0);
    addRings(grid, rings, 1);

    expect(Math.max(...grid.field)).toBeGreaterThan(0);
    expect(Math.max(...grid.field)).toBeLessThanOrEqual(1);
    expect(grid.field[30 * 60 + 30]).toBe(0);
  });

  it('ignores expired rings', () => {
    const grid = createDitherGrid(60, 60, 6);
    const rings = createRings();

    spawnRing(rings, 30, 30, 0);
    addRings(grid, rings, 10);

    expect(Math.max(...grid.field)).toBe(0);
  });
});

describe('paintDither', () => {
  it('paints only the low color for an empty field', () => {
    const grid = createDitherGrid(8, 8, 6);
    const pixels = new Uint32Array(64);

    paintDither(grid, pixels, 1, 2);

    expect(new Set(pixels)).toEqual(new Set([1]));
  });

  it('paints only the high color for a full field', () => {
    const grid = createDitherGrid(8, 8, 6);
    const pixels = new Uint32Array(64);

    grid.field.fill(1);
    paintDither(grid, pixels, 1, 2);

    expect(new Set(pixels)).toEqual(new Set([2]));
  });
});
