import { describe, expect, it } from 'vitest';

import { revealDelay, scrambleFrame, splitWords } from '@/lib/textFx';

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

describe('scrambleFrame', () => {
  const chars = [...'Видно, 24'];
  const random = () => 0.5;

  it('shows the source text at full progress', () => {
    expect(scrambleFrame(chars, 1, random)).toEqual(chars);
  });

  it('replaces letters but keeps punctuation, digits and spaces', () => {
    const frame = scrambleFrame(chars, 0, random);

    expect(frame[5]).toBe(',');
    expect(frame[6]).toBe(' ');
    expect(frame[7]).toBe('2');
    expect(frame.slice(0, 5)).not.toEqual(chars.slice(0, 5));
  });

  it('keeps the case of each letter', () => {
    const frame = scrambleFrame(chars, 0, random);

    expect(frame[0]).toBe(frame[0]?.toUpperCase());
    expect(frame[1]).toBe(frame[1]?.toLowerCase());
  });

  it('fixes letters from the start as progress grows', () => {
    const frame = scrambleFrame(chars, 0.5, random);

    expect(frame.slice(0, 4)).toEqual(chars.slice(0, 4));
  });
});
