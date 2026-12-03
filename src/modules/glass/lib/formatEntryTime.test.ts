import { describe, expect, it } from 'vitest';

import { getEntryTime } from './formatEntryTime';

describe('getEntryTime', () => {
  it('formats same-day entry without recalculating timezone', () => {
    expect(
      getEntryTime('2026-12-03T07:48:39+06:00', '2026-12-03T07:59:12+06:00')
    ).toEqual({
      date: '03.12.2026',
      startTime: '07:48',
      endTime: '07:59',
      endDate: null,
      minutes: 11
    });
  });

  it('returns endDate when the end is another day', () => {
    const result = getEntryTime(
      '2026-12-03T23:30:00+06:00',
      '2026-12-04T00:10:00+06:00'
    );

    expect(result?.endDate).toBe('04.12.2026');
    expect(result?.minutes).toBe(40);
  });

  it('returns null for invalid strings', () => {
    expect(getEntryTime('nope', '2026-12-03T07:59:12+06:00')).toBeNull();
    expect(getEntryTime('2026-12-03T07:59:12+06:00', '')).toBeNull();
  });
});
