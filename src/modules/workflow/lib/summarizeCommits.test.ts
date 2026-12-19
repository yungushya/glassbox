import { describe, expect, it } from 'vitest';

import { moscowDayKey } from '@/modules/workflow/lib/moscowDay';
import { summarizeCommits } from '@/modules/workflow/lib/summarizeCommits';
import type { ICommit } from '@/modules/workflow/types/workflow.types';

const make = (time: string): ICommit => ({ hash: 'abcdef0', time });

describe('moscow day helpers', () => {
  it('moves a +06:00 time to the Moscow day', () => {
    expect(moscowDayKey('2026-12-03T02:30:00+06:00')).toBe('2026-12-02');
    expect(moscowDayKey('2026-12-03T03:00:00+06:00')).toBe('2026-12-03');
  });

  it('returns null for broken input', () => {
    expect(moscowDayKey('вчера')).toBeNull();
  });
});

describe('summarizeCommits', () => {
  it('returns zeros for an empty list', () => {
    expect(summarizeCommits([])).toEqual({
      total: 0,
      activeDays: 0,
      firstTime: null,
      lastTime: null
    });
  });

  it('counts commits, active days and the period with gaps', () => {
    const summary = summarizeCommits([
      make('2026-12-05T12:00:00+03:00'),
      make('2026-12-01T10:00:00+03:00'),
      make('2026-12-01T11:00:00+03:00')
    ]);

    expect(summary).toMatchObject({
      total: 3,
      activeDays: 2,
      firstTime: '2026-12-01T10:00:00+03:00',
      lastTime: '2026-12-05T12:00:00+03:00'
    });
  });

  it('ignores records with a broken time', () => {
    expect(summarizeCommits([make('вчера')]).total).toBe(0);
  });
});
