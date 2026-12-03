import { describe, expect, it } from 'vitest';

import { clipRect } from './clipRect';

describe('clipRect', () => {
  const clip = { top: 0, left: 0, width: 100, height: 100 };

  it('keeps a rect that fits', () => {
    const rect = { top: 10, left: 10, width: 20, height: 20 };

    expect(clipRect(rect, clip)).toEqual(rect);
  });

  it('cuts a rect that sticks out to the right', () => {
    expect(
      clipRect({ top: 10, left: 50, width: 200, height: 20 }, clip)
    ).toEqual({ top: 10, left: 50, width: 50, height: 20 });
  });

  it('cuts a rect that sticks out on the top left', () => {
    expect(
      clipRect({ top: -10, left: -20, width: 40, height: 30 }, clip)
    ).toEqual({ top: 0, left: 0, width: 20, height: 20 });
  });

  it('returns null when nothing is left', () => {
    expect(
      clipRect({ top: 10, left: 150, width: 20, height: 20 }, clip)
    ).toBeNull();
  });

  it('returns the rect unchanged without a clip', () => {
    const rect = { top: 10, left: 10, width: 20, height: 20 };

    expect(clipRect(rect, null)).toEqual(rect);
  });
});
