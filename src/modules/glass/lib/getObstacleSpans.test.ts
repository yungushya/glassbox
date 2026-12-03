import { describe, expect, it } from 'vitest';

import { getObstacleSpans } from './getObstacleSpans';

const rect = (top: number, left: number, width: number, height: number) => ({
  top,
  left,
  width,
  height
});

describe('getObstacleSpans', () => {
  it('keeps only rects that reach into the card column', () => {
    const spans = getObstacleSpans(
      [rect(0, 0, 300, 20), rect(40, 0, 700, 20), rect(80, 600, 100, 20)],
      650,
      16
    );

    expect(spans).toEqual([
      { top: 40, bottom: 60 },
      { top: 80, bottom: 100 }
    ]);
  });

  it('sorts spans and skips empty rects', () => {
    const spans = getObstacleSpans(
      [rect(50, 0, 900, 10), rect(10, 0, 900, 10), rect(30, 0, 0, 10)],
      100,
      0
    );

    expect(spans).toEqual([
      { top: 10, bottom: 20 },
      { top: 50, bottom: 60 }
    ]);
  });
});
