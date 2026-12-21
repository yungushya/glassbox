import { describe, expect, it } from 'vitest';

import { createDotGrid, stepDotGrid } from './dotGrid';

const PHYSICS = { force: 1, reach: 130, spring: 38, damping: 6.5, push: 2600 };
const AWAY = { x: -9999, y: -9999, on: false };

describe('createDotGrid', () => {
  it('fits whole cells and centers the grid', () => {
    const grid = createDotGrid(300, 200, 30);

    expect(grid.cols).toBe(10);
    expect(grid.rows).toBe(6);
    expect(grid.padX).toBeCloseTo(15);
    expect(grid.padY).toBeCloseTo(25);
  });

  it('keeps at least two cells per side', () => {
    const grid = createDotGrid(5, 5, 30);

    expect(grid.cols).toBe(2);
    expect(grid.rows).toBe(2);
  });
});

describe('stepDotGrid', () => {
  it('stays at rest without a pointer', () => {
    const grid = createDotGrid(300, 200, 30);

    expect(stepDotGrid(grid, AWAY, PHYSICS, 0.016)).toBe(false);
    expect(Math.max(...grid.ox.map(Math.abs))).toBe(0);
  });

  it('pushes dots away from the pointer', () => {
    const grid = createDotGrid(300, 200, 30);
    const pointer = {
      x: grid.padX + 5 * 30 + 3,
      y: grid.padY + 3 * 30,
      on: true
    };
    const i = 3 * grid.cols + 5;

    for (let n = 0; n < 5; n += 1) stepDotGrid(grid, pointer, PHYSICS, 0.016);

    expect(grid.ox[i]).toBeLessThan(0);
  });

  it('springs back to rest after the pointer leaves', () => {
    const grid = createDotGrid(300, 200, 30);
    const pointer = { x: 150, y: 100, on: true };
    let moving = true;

    for (let n = 0; n < 20; n += 1) stepDotGrid(grid, pointer, PHYSICS, 0.016);

    for (let n = 0; n < 600 && moving; n += 1) {
      moving = stepDotGrid(grid, AWAY, PHYSICS, 0.016);
    }

    expect(moving).toBe(false);
  });
});
