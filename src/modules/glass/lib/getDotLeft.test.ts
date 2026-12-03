import { describe, expect, it } from 'vitest';

import { getDotLeft } from './getDotLeft';

describe('getDotLeft', () => {
  it('puts the dot at the right edge of the block', () => {
    expect(
      getDotLeft({ top: 0, left: 16, width: 200, height: 40 }, 375, 44)
    ).toBe(172);
  });

  it('keeps the dot inside the page width', () => {
    expect(
      getDotLeft({ top: 0, left: 16, width: 600, height: 40 }, 375, 44)
    ).toBe(331);
  });

  it('never goes below zero', () => {
    expect(
      getDotLeft({ top: 0, left: 0, width: 10, height: 40 }, 375, 44)
    ).toBe(0);
  });
});
