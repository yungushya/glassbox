import { describe, expect, it } from 'vitest';

import { getAxisScale } from './dashboardAxis';

describe('getAxisScale', () => {
  it('leaves headroom above the maximum', () => {
    expect(getAxisScale(3000)).toEqual({
      max: 5000,
      ticks: [0, 1000, 2000, 3000, 4000, 5000]
    });
  });

  it('keeps the top tick above every value and the ticks few', () => {
    for (const value of [1, 7, 90, 328, 576, 1329, 3787, 6633, 48_000]) {
      const { max, ticks } = getAxisScale(value);

      expect(max).toBeGreaterThanOrEqual(value * 1.3);
      expect(ticks.at(-1)).toBe(max);
      expect(ticks.length).toBeLessThanOrEqual(7);
    }
  });

  it('falls back to a unit scale without data', () => {
    expect(getAxisScale(0)).toEqual({ max: 1, ticks: [0, 1] });
  });
});
