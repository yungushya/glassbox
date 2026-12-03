import { describe, expect, it } from 'vitest';

import { unionRects } from './unionRects';

describe('unionRects', () => {
  it('returns null for an empty list', () => {
    expect(unionRects([])).toBeNull();
  });

  it('returns the same rect for a single item', () => {
    const rect = { top: 10, left: 20, width: 30, height: 40 };

    expect(unionRects([rect])).toEqual(rect);
  });

  it('covers several rects', () => {
    expect(
      unionRects([
        { top: 10, left: 10, width: 20, height: 20 },
        { top: 50, left: 5, width: 10, height: 10 },
        { top: 0, left: 40, width: 10, height: 5 }
      ])
    ).toEqual({ top: 0, left: 5, width: 45, height: 60 });
  });

  it('drops rects with zero size', () => {
    expect(
      unionRects([
        { top: 0, left: 0, width: 0, height: 10 },
        { top: 100, left: 100, width: 10, height: 0 },
        { top: 10, left: 10, width: 5, height: 5 }
      ])
    ).toEqual({ top: 10, left: 10, width: 5, height: 5 });
  });

  it('returns null when every rect is empty', () => {
    expect(unionRects([{ top: 1, left: 1, width: 0, height: 0 }])).toBeNull();
  });
});
