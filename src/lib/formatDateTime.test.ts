import { describe, expect, it } from 'vitest';

import {
  formatMoscowDateTime,
  getMoscowParts,
  replaceIsoDates
} from './formatDateTime';

describe('formatMoscowDateTime', () => {
  it('converts +06:00 to Moscow time', () => {
    expect(formatMoscowDateTime('2026-12-03T06:46:40+06:00')).toBe(
      '3 декабря 2026, 03:46 МСК'
    );
  });

  it('converts UTC to Moscow time', () => {
    expect(formatMoscowDateTime('2026-12-03T00:46:40Z')).toBe(
      '3 декабря 2026, 03:46 МСК'
    );
  });

  it('moves the date back across midnight', () => {
    expect(formatMoscowDateTime('2026-12-04T00:30:00+06:00')).toBe(
      '3 декабря 2026, 21:30 МСК'
    );
  });

  it('moves the date forward across midnight', () => {
    expect(formatMoscowDateTime('2026-12-03T23:30:00+00:00')).toBe(
      '4 декабря 2026, 02:30 МСК'
    );
  });

  it('keeps midnight as 00:00 and rolls the year', () => {
    expect(formatMoscowDateTime('2026-12-31T21:00:00Z')).toBe(
      '1 января 2027, 00:00 МСК'
    );
  });

  it('treats a value without zone as Moscow time', () => {
    expect(formatMoscowDateTime('2026-12-03T10:15')).toBe(
      '3 декабря 2026, 10:15 МСК'
    );
  });

  it('returns null for invalid input', () => {
    expect(formatMoscowDateTime('nope')).toBeNull();
    expect(getMoscowParts('')).toBeNull();
  });
});

describe('replaceIsoDates', () => {
  it('replaces every ISO date inside text', () => {
    expect(
      replaceIsoDates(
        'нужно "2026-12-03T06:46:40+06:00" и 2026-12-04T00:30:00+06:00 тут'
      )
    ).toBe('нужно "3 декабря 2026, 03:46 МСК" и 3 декабря 2026, 21:30 МСК тут');
  });

  it('leaves text without ISO dates untouched', () => {
    expect(replaceIsoDates('8 ч 32 мин, 2026-12-03')).toBe(
      '8 ч 32 мин, 2026-12-03'
    );
  });

  it('leaves invalid ISO-like strings untouched', () => {
    expect(replaceIsoDates('2026-13-45T99:99:99+06:00')).toBe(
      '2026-13-45T99:99:99+06:00'
    );
  });
});

describe('formatMoscowDateTime by locale', () => {
  it('formats english dates with the MSK label', () => {
    expect(formatMoscowDateTime('2026-12-03T00:46:40Z', 'en')).toBe(
      '3 December 2026, 03:46 MSK'
    );
  });

  it('rolls over midnight in english too', () => {
    expect(formatMoscowDateTime('2026-12-31T21:00:00Z', 'en')).toBe(
      '1 January 2027, 00:00 MSK'
    );
  });

  it('keeps russian as the default locale', () => {
    expect(formatMoscowDateTime('2026-12-03T00:46:40Z')).toBe(
      formatMoscowDateTime('2026-12-03T00:46:40Z', 'ru')
    );
  });

  it('never leaves an iso string in the result', () => {
    for (const locale of ['ru', 'en'] as const) {
      expect(formatMoscowDateTime('2026-12-03T00:46:40Z', locale)).not.toMatch(
        /\d{4}-\d{2}-\d{2}T/
      );
    }
  });
});
