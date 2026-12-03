import { describe, expect, it } from 'vitest';

import { DURATION_MS } from '@/constants/motion';

import { getScanDuration } from './scanTiming';

describe('getScanDuration', () => {
  it('returns the base duration in seconds for short pages', () => {
    expect(getScanDuration(0)).toBe(DURATION_MS.scan / 1000);
    expect(getScanDuration(100)).toBe(DURATION_MS.scan / 1000);
  });

  it('grows with the height', () => {
    expect(getScanDuration(4000)).toBeGreaterThan(getScanDuration(2000));
  });

  it('never exceeds three base durations', () => {
    expect(getScanDuration(1_000_000)).toBe((3 * DURATION_MS.scan) / 1000);
  });

  it('treats invalid heights as the base duration', () => {
    expect(getScanDuration(Number.NaN)).toBe(DURATION_MS.scan / 1000);
    expect(getScanDuration(-50)).toBe(DURATION_MS.scan / 1000);
  });
});
