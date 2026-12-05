import { describe, expect, it } from 'vitest';

import { getCounterTone } from './getCounterTone';

describe('getCounterTone', () => {
  it('is muted below 90 percent', () => {
    expect(getCounterTone(0)).toBe('muted');
    expect(getCounterTone(899)).toBe('muted');
  });

  it('is accent from 90 percent up to the limit', () => {
    expect(getCounterTone(900)).toBe('accent');
    expect(getCounterTone(999)).toBe('accent');
  });

  it('is error at the limit', () => {
    expect(getCounterTone(1000)).toBe('error');
  });
});
