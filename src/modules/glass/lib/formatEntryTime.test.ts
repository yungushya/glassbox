import { describe, expect, it } from 'vitest';

import { getEntryTime } from './formatEntryTime';

describe('getEntryTime', () => {
  it('formats same-day entry in Moscow time', () => {
    expect(
      getEntryTime('2026-12-03T07:48:39+06:00', '2026-12-03T07:59:12+06:00')
    ).toEqual({
      date: '3 декабря 2026',
      startTime: '04:48',
      endTime: '04:59',
      endDate: null,
      minutes: 11
    });
  });

  it('returns endDate when the end is another day', () => {
    const result = getEntryTime(
      '2026-12-03T23:30:00+06:00',
      '2026-12-04T05:10:00+06:00'
    );

    expect(result?.endDate).toBe('4 декабря 2026');
    expect(result?.minutes).toBe(340);
  });

  it('returns null for invalid strings', () => {
    expect(getEntryTime('nope', '2026-12-03T07:59:12+06:00')).toBeNull();
    expect(getEntryTime('2026-12-03T07:59:12+06:00', '')).toBeNull();
  });
});

describe('getEntryTime in english', () => {
  it('formats the dates in english', () => {
    const result = getEntryTime(
      '2026-12-03T23:30:00+06:00',
      '2026-12-04T05:10:00+06:00',
      'en'
    );

    expect(result?.date).toBe('3 December 2026');
    expect(result?.endDate).toBe('4 December 2026');
    expect(result?.minutes).toBe(340);
  });
});
