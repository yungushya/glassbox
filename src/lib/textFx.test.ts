import { describe, expect, it } from 'vitest';

import { proximityWeight, revealDelay, splitWords } from '@/lib/textFx';

import { TEXT_FX } from '@/constants/decor';

describe('splitWords', () => {
  it('splits on whitespace and drops empty parts', () => {
    expect(splitWords('  Что такое  Glass mode ')).toEqual([
      'Что',
      'такое',
      'Glass',
      'mode'
    ]);
  });
});

describe('revealDelay', () => {
  it('starts at zero and grows by the step', () => {
    expect(revealDelay(0, 10)).toBe(0);
    expect(revealDelay(2, 10)).toBeCloseTo(TEXT_FX.revealStep * 2);
  });

  it('keeps the whole sequence inside the spread', () => {
    expect(revealDelay(59, 60)).toBeLessThanOrEqual(TEXT_FX.revealSpread);
  });

  it('handles a single letter', () => {
    expect(revealDelay(0, 1)).toBe(0);
  });
});

describe('proximityWeight', () => {
  it('keeps the rest weight far from the pointer', () => {
    expect(proximityWeight(TEXT_FX.weightReach)).toBe(TEXT_FX.weightRest);
    expect(proximityWeight(TEXT_FX.weightReach * 3)).toBe(TEXT_FX.weightRest);
  });

  it('reaches the lightest weight under the pointer', () => {
    expect(proximityWeight(0)).toBe(TEXT_FX.weightNear);
  });

  it('changes smoothly in between', () => {
    const mid = proximityWeight(TEXT_FX.weightReach / 2);

    expect(mid).toBeGreaterThan(TEXT_FX.weightNear);
    expect(mid).toBeLessThan(TEXT_FX.weightRest);
  });
});
