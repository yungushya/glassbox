import { describe, expect, it } from 'vitest';

import { backingSize, measureCanvas } from './canvasSize';

describe('measureCanvas', () => {
  it('rounds the layout box and keeps at least one pixel', () => {
    expect(measureCanvas(1356, 708.39, 1)).toEqual({
      width: 1356,
      height: 708,
      dpr: 1
    });
    expect(measureCanvas(0, 0, 1)).toEqual({ width: 1, height: 1, dpr: 1 });
  });

  it('caps the pixel ratio at two and falls back to one', () => {
    expect(measureCanvas(100, 100, 3).dpr).toBe(2);
    expect(measureCanvas(100, 100, 0).dpr).toBe(1);
  });

  it('gives a backing store that matches the box times the ratio', () => {
    const size = measureCanvas(1356, 708, 1.25);

    expect(backingSize(size)).toEqual({ width: 1695, height: 885 });
  });
});
