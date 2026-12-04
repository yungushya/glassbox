import { describe, expect, it } from 'vitest';

import { isBoxOverlap } from './scanLabel';

const box = { left: 0, right: 100, top: 0, bottom: 40 };

describe('isBoxOverlap', () => {
  it('detects boxes that share an area', () => {
    expect(
      isBoxOverlap(box, { left: 90, right: 200, top: 30, bottom: 80 })
    ).toBe(true);
  });

  it('treats touching edges as clear', () => {
    expect(
      isBoxOverlap(box, { left: 100, right: 200, top: 0, bottom: 40 })
    ).toBe(false);
    expect(
      isBoxOverlap(box, { left: 0, right: 100, top: 40, bottom: 80 })
    ).toBe(false);
  });

  it('is clear for far boxes', () => {
    expect(
      isBoxOverlap(box, { left: 300, right: 400, top: 0, bottom: 40 })
    ).toBe(false);
  });
});
