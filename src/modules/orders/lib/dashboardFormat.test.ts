import { describe, expect, it } from 'vitest';

import {
  formatConversion,
  formatCount,
  formatDeltaSize,
  getDeltaTrend
} from './dashboardFormat';

const normalize = (text: string) => text.replace(/\s/g, ' ');

describe('getDeltaTrend', () => {
  it('detects direction', () => {
    expect(getDeltaTrend(0.12)).toBe('up');
    expect(getDeltaTrend(-0.12)).toBe('down');
  });

  it('treats tiny changes as flat', () => {
    expect(getDeltaTrend(0.0001)).toBe('flat');
    expect(getDeltaTrend(-0.0002)).toBe('flat');
  });

  it('reports missing comparison', () => {
    expect(getDeltaTrend(null)).toBe('none');
  });
});

describe('formatters', () => {
  it('groups thousands', () => {
    expect(normalize(formatCount(12345))).toBe('12 345');
  });

  it('prints conversion with two digits', () => {
    expect(normalize(formatConversion(0.0345))).toBe('3,45 %');
  });

  it('prints the size of a change without sign', () => {
    expect(normalize(formatDeltaSize(-0.042))).toBe('4,2 %');
  });
});
