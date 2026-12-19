import { describe, expect, it } from 'vitest';

import { SCAN_SPEED_PX_PER_S } from '@/modules/glass/constants/scan';
import {
  getPassedIds,
  getReachedIds,
  getScanStep,
  hasLinePassed,
  hasLineReached
} from '@/modules/glass/lib/scanTiming';

describe('getScanStep', () => {
  it('is the constant speed times the elapsed time', () => {
    expect(getScanStep(1000)).toBe(SCAN_SPEED_PX_PER_S);
    expect(getScanStep(500)).toBe(SCAN_SPEED_PX_PER_S / 2);
  });

  it('is zero for empty and invalid deltas', () => {
    expect(getScanStep(0)).toBe(0);
    expect(getScanStep(-50)).toBe(0);
    expect(getScanStep(Number.NaN)).toBe(0);
  });
});

describe('hasLinePassed', () => {
  const block = { id: 'a', top: 100, height: 50 };

  it('is false above, at the top and inside the block', () => {
    expect(hasLinePassed(block, 0)).toBe(false);
    expect(hasLinePassed(block, 100)).toBe(false);
    expect(hasLinePassed(block, 149.9)).toBe(false);
  });

  it('is true exactly at the bottom edge and below', () => {
    expect(hasLinePassed(block, 150)).toBe(true);
    expect(hasLinePassed(block, 400)).toBe(true);
  });

  it('uses document coordinates of the bottom edge, not the viewport', () => {
    const lower = { id: 'b', top: 5000, height: 300 };

    expect(hasLinePassed(lower, 900)).toBe(false);
    expect(hasLinePassed(lower, 5299)).toBe(false);
    expect(hasLinePassed(lower, 5300)).toBe(true);
  });
});

describe('hasLineReached', () => {
  const block = { id: 'a', top: 100, height: 50 };

  it('turns true at the top edge', () => {
    expect(hasLineReached(block, 99.9)).toBe(false);
    expect(hasLineReached(block, 100)).toBe(true);
  });
});

describe('ids by line position', () => {
  const blocks = [
    { id: 'outer', top: 0, height: 400 },
    { id: 'inner', top: 100, height: 100 },
    { id: 'c', top: 250, height: 50 }
  ];

  it('reaches blocks by their top edge', () => {
    expect(getReachedIds(blocks, 0)).toEqual(['outer']);
    expect(getReachedIds(blocks, 100)).toEqual(['outer', 'inner']);
    expect(getReachedIds(blocks, 250)).toEqual(['outer', 'inner', 'c']);
  });

  it('passes every nested or overlapping block by its own bottom edge', () => {
    expect(getPassedIds(blocks, 99)).toEqual([]);
    expect(getPassedIds(blocks, 200)).toEqual(['inner']);
    expect(getPassedIds(blocks, 300)).toEqual(['inner', 'c']);
    expect(getPassedIds(blocks, 400)).toEqual(['outer', 'inner', 'c']);
  });
});
