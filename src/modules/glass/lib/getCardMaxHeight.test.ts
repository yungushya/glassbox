import { describe, expect, it } from 'vitest';

import { getCardMaxHeight } from './getCardMaxHeight';

describe('getCardMaxHeight', () => {
  it('splits the free height between all cards', () => {
    expect(getCardMaxHeight({ count: 2, top: 70, bottom: 1570, gap: 16 })).toBe(
      742
    );
  });

  it('gives one card the whole area', () => {
    expect(getCardMaxHeight({ count: 1, top: 70, bottom: 570, gap: 16 })).toBe(
      500
    );
  });

  it('never exceeds the viewport allowance', () => {
    expect(
      getCardMaxHeight({
        count: 1,
        top: 16,
        bottom: 2800,
        gap: 16,
        viewport: 868
      })
    ).toBe(868);
    expect(
      getCardMaxHeight({
        count: 2,
        top: 16,
        bottom: 800,
        gap: 16,
        viewport: 868
      })
    ).toBe(384);
  });

  it('returns undefined without cards or room', () => {
    expect(
      getCardMaxHeight({ count: 0, top: 0, bottom: 100, gap: 16 })
    ).toBeUndefined();
    expect(
      getCardMaxHeight({ count: 3, top: 100, bottom: 110, gap: 16 })
    ).toBeUndefined();
  });
});
