import { describe, expect, it } from 'vitest';

import { layoutAnnotations } from '@/modules/glass/lib/layoutAnnotations';
import type { ILayoutItem } from '@/modules/glass/types/glass.types';

const item = (
  id: string,
  blockTop: number,
  height = 100,
  blockHeight = 200
): ILayoutItem => ({ id, blockTop, blockHeight, height });

describe('layoutAnnotations', () => {
  it('returns empty array for empty input', () => {
    expect(layoutAnnotations([], { gap: 8 })).toEqual([]);
  });

  it('places a single card at block top with anchors', () => {
    const [result] = layoutAnnotations([item('a', 50)], { gap: 8 });

    expect(result).toEqual({
      id: 'a',
      top: 50,
      cardAnchorY: 70,
      blockAnchorY: 70
    });
  });

  it('keeps independent blocks in place', () => {
    const result = layoutAnnotations([item('a', 0), item('b', 300)], {
      gap: 8
    });

    expect(result.map((r) => r.top)).toEqual([0, 300]);
  });

  it('separates overlapping cards with gap', () => {
    const result = layoutAnnotations([item('a', 0), item('b', 50)], {
      gap: 8
    });

    expect(result.map((r) => r.top)).toEqual([0, 108]);
  });

  it('sorts unsorted input by blockTop', () => {
    const result = layoutAnnotations([item('b', 300), item('a', 0)], {
      gap: 8
    });

    expect(result.map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('keeps input order for equal blockTop', () => {
    const result = layoutAnnotations(
      [item('x', 10), item('y', 10), item('z', 10)],
      { gap: 4 }
    );

    expect(result.map((r) => r.id)).toEqual(['x', 'y', 'z']);
    expect(result.map((r) => r.top)).toEqual([10, 114, 218]);
  });

  it('cascades tall cards', () => {
    const result = layoutAnnotations(
      [item('a', 0, 300), item('b', 10, 300), item('c', 20, 50)],
      { gap: 10 }
    );

    expect(result.map((r) => r.top)).toEqual([0, 310, 620]);
  });

  it('shifts cards up when maxBottom is exceeded', () => {
    const result = layoutAnnotations(
      [item('a', 50), item('b', 100), item('c', 200)],
      { gap: 10, maxBottom: 330 }
    );

    expect(result.map((r) => r.top)).toEqual([10, 120, 230]);
  });

  it('never shifts above minTop', () => {
    const result = layoutAnnotations(
      [item('a', 0), item('b', 0), item('c', 0)],
      { gap: 10, minTop: 20, maxBottom: 100 }
    );

    expect(result.map((r) => r.top)).toEqual([20, 130, 240]);
  });

  it('respects minTop as lower bound', () => {
    const [result] = layoutAnnotations([item('a', 0)], { gap: 8, minTop: 40 });

    expect(result?.top).toBe(40);
  });

  it('shifts up only as much as needed', () => {
    const result = layoutAnnotations([item('a', 0), item('b', 500, 100)], {
      gap: 10,
      maxBottom: 550
    });

    expect(result.map((r) => r.top)).toEqual([0, 450]);
  });

  it('keeps anchors within ranges', () => {
    const [result] = layoutAnnotations([item('a', 100, 10, 6)], { gap: 8 });

    expect(result?.cardAnchorY).toBe(105);
    expect(result?.blockAnchorY).toBe(103);
  });

  it('respects custom attachOffset', () => {
    const [result] = layoutAnnotations([item('a', 0)], {
      gap: 8,
      attachOffset: 30
    });

    expect(result?.cardAnchorY).toBe(30);
    expect(result?.blockAnchorY).toBe(30);
  });

  it('handles zero heights', () => {
    const result = layoutAnnotations([item('a', 0, 0, 0), item('b', 0, 0, 0)], {
      gap: 5
    });

    expect(result.map((r) => r.top)).toEqual([0, 5]);
    expect(result[0]?.cardAnchorY).toBe(0);
    expect(result[0]?.blockAnchorY).toBe(0);
  });

  it('never overlaps and keeps order on pseudo-random data', () => {
    let seed = 12345;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;

      return seed / 4294967296;
    };

    for (let round = 0; round < 50; round += 1) {
      const count = 1 + Math.floor(rand() * 12);
      const items = Array.from({ length: count }, (_, i) =>
        item(
          `i${i}`,
          Math.floor(rand() * 1000),
          Math.floor(rand() * 200),
          Math.floor(rand() * 300)
        )
      );
      const gap = Math.floor(rand() * 20);
      const result = layoutAnnotations(items, { gap, minTop: 0 });
      const heights = new Map(items.map((i) => [i.id, i.height]));

      expect(result).toHaveLength(count);

      for (let i = 1; i < result.length; i += 1) {
        const prev = result[i - 1];
        const cur = result[i];

        if (!prev || !cur) throw new Error('missing');

        expect(cur.top).toBeGreaterThanOrEqual(
          prev.top + (heights.get(prev.id) ?? 0) + gap
        );
      }
    }
  });

  it('moves a card below obstacles that cover its column', () => {
    const [result] = layoutAnnotations([item('a', 100, 200)], {
      gap: 10,
      obstacles: [{ top: 120, bottom: 180 }]
    });

    expect(result?.top).toBe(190);
  });

  it('skips several obstacles in a row', () => {
    const [result] = layoutAnnotations([item('a', 0, 100)], {
      gap: 10,
      obstacles: [
        { top: 20, bottom: 40 },
        { top: 60, bottom: 160 }
      ]
    });

    expect(result?.top).toBe(170);
  });

  it('keeps the original place when the shifted card would not fit', () => {
    const [result] = layoutAnnotations([item('a', 0, 100)], {
      gap: 10,
      maxBottom: 150,
      obstacles: [{ top: 20, bottom: 60 }]
    });

    expect(result?.top).toBe(0);
  });
});
