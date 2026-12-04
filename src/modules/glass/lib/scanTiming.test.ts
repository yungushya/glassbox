import { describe, expect, it } from 'vitest';

import { SCAN_SPEED_PX_PER_S } from '../constants/scan';
import { getScanDuration, getScannedIds } from './scanTiming';

describe('getScanDuration', () => {
  it('equals the distance divided by the constant speed', () => {
    expect(getScanDuration(SCAN_SPEED_PX_PER_S)).toBe(1);
    expect(getScanDuration(SCAN_SPEED_PX_PER_S * 5)).toBe(5);
  });

  it('is the same speed on short and long pages', () => {
    const short = 1000 / getScanDuration(1000);
    const long = 9000 / getScanDuration(9000);

    expect(short).toBeCloseTo(long, 6);
    expect(short).toBeCloseTo(SCAN_SPEED_PX_PER_S, 6);
  });

  it('is zero for empty and invalid distances', () => {
    expect(getScanDuration(0)).toBe(0);
    expect(getScanDuration(-50)).toBe(0);
    expect(getScanDuration(Number.NaN)).toBe(0);
  });
});

describe('getScannedIds', () => {
  const blocks = [
    { id: 'a', top: 0, height: 100 },
    { id: 'b', top: 100, height: 100 },
    { id: 'c', top: 250, height: 50 }
  ];

  it('returns nothing until the line passes the bottom of a block', () => {
    expect(getScannedIds(blocks, 0)).toEqual([]);
    expect(getScannedIds(blocks, 99)).toEqual([]);
  });

  it('reveals a block as soon as the line fully passed it', () => {
    expect(getScannedIds(blocks, 100)).toEqual(['a']);
    expect(getScannedIds(blocks, 210)).toEqual(['a', 'b']);
  });

  it('reveals everything at the end of the page', () => {
    expect(getScannedIds(blocks, 300)).toEqual(['a', 'b', 'c']);
  });
});
