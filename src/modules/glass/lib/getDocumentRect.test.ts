import { describe, expect, it } from 'vitest';

import { getDocumentRect } from '@/modules/glass/lib/getDocumentRect';
import { isSameMeasure } from '@/modules/glass/lib/isSameMeasure';
import type { IBlocksMeasure } from '@/modules/glass/types/glass.types';

const box = (
  offsets: { top: number; left: number; width: number; height: number },
  parent: HTMLElement | null
) => {
  const element = document.createElement('div');

  Object.defineProperties(element, {
    offsetTop: { value: offsets.top },
    offsetLeft: { value: offsets.left },
    offsetWidth: { value: offsets.width },
    offsetHeight: { value: offsets.height },
    offsetParent: { value: parent }
  });

  return element;
};

describe('getDocumentRect', () => {
  it('sums offsets along the offsetParent chain up to the root', () => {
    const root = box({ top: 0, left: 0, width: 1000, height: 5000 }, null);
    const section = box({ top: 400, left: 20, width: 900, height: 800 }, root);
    const block = box({ top: 30, left: 10, width: 300, height: 120 }, section);

    expect(getDocumentRect(block, root)).toEqual({
      top: 430,
      left: 30,
      width: 300,
      height: 120
    });
  });

  it('returns offsets of a direct child of the root', () => {
    const root = box({ top: 0, left: 0, width: 1000, height: 5000 }, null);
    const block = box({ top: 70, left: 5, width: 100, height: 50 }, root);

    expect(getDocumentRect(block, root)).toEqual({
      top: 70,
      left: 5,
      width: 100,
      height: 50
    });
  });

  it('stops when the chain ends before the root', () => {
    const root = box({ top: 0, left: 0, width: 1000, height: 5000 }, null);
    const block = box({ top: 12, left: 4, width: 10, height: 10 }, null);

    expect(getDocumentRect(block, root)).toEqual({
      top: 12,
      left: 4,
      width: 10,
      height: 10
    });
  });
});

describe('isSameMeasure', () => {
  const base: IBlocksMeasure = {
    width: 800,
    height: 3000,
    contentBottom: 2800,
    viewportHeight: 900,
    obstacles: [{ top: 1, left: 2, width: 3, height: 4 }],
    tokens: {
      frameInset: 12,
      frameRadius: 16,
      gutter: 24,
      cardWidth: 368,
      headerHeight: 64
    },
    items: [{ id: 'a', top: 1, left: 2, width: 3, height: 4 }]
  };

  it('is true for equal values', () => {
    expect(isSameMeasure(base, structuredClone(base))).toBe(true);
  });

  it('is false for null or any differing value', () => {
    expect(isSameMeasure(null, base)).toBe(false);
    expect(isSameMeasure(base, { ...base, height: 3001 })).toBe(false);
    expect(isSameMeasure(base, { ...base, contentBottom: 2700 })).toBe(false);
    expect(
      isSameMeasure(base, {
        ...base,
        items: [{ id: 'a', top: 1, left: 2, width: 3, height: 5 }]
      })
    ).toBe(false);
    expect(isSameMeasure(base, { ...base, items: [] })).toBe(false);
    expect(isSameMeasure(base, { ...base, obstacles: [] })).toBe(false);
  });
});
