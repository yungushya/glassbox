import { describe, expect, it } from 'vitest';

import type { ICommit } from '../types/timeline.types';
import { commitKind } from './commitKind';
import { layoutTimeline } from './layoutTimeline';
import { moscowDayKey, moscowMinuteOfDay } from './moscowDay';
import { summarizeCommits } from './summarizeCommits';

const make = (time: string, type: ICommit['type'] = 'feat'): ICommit => ({
  hash: 'abcdef0',
  time,
  type
});

const OPTIONS = { hourWidth: 10, markerSize: 10, markerGap: 2 };

describe('moscow day helpers', () => {
  it('moves a +06:00 time to the Moscow day', () => {
    expect(moscowDayKey('2026-12-03T02:30:00+06:00')).toBe('2026-12-02');
    expect(moscowDayKey('2026-12-03T03:00:00+06:00')).toBe('2026-12-03');
  });

  it('gives the minute of the Moscow day', () => {
    expect(moscowMinuteOfDay('2026-12-03T06:46:00+06:00')).toBe(3 * 60 + 46);
    expect(moscowMinuteOfDay('2026-12-03T23:59:00+03:00')).toBe(23 * 60 + 59);
  });

  it('returns null for broken input', () => {
    expect(moscowDayKey('вчера')).toBeNull();
    expect(moscowMinuteOfDay('вчера')).toBeNull();
  });
});

describe('commitKind', () => {
  it('keeps main types and folds the rest into other', () => {
    expect(commitKind('feat')).toBe('feat');
    expect(commitKind('refactor')).toBe('refactor');
    expect(commitKind('style')).toBe('other');
    expect(commitKind('other')).toBe('other');
  });
});

describe('summarizeCommits', () => {
  it('returns zeros for an empty list', () => {
    expect(summarizeCommits([])).toEqual({
      total: 0,
      activeDays: 0,
      firstTime: null,
      lastTime: null,
      periodDays: 0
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
      periodDays: 5,
      firstTime: '2026-12-01T10:00:00+03:00',
      lastTime: '2026-12-05T12:00:00+03:00'
    });
  });

  it('ignores records with a broken time', () => {
    expect(summarizeCommits([make('вчера')]).total).toBe(0);
  });
});

describe('layoutTimeline', () => {
  it('returns an empty layout without commits', () => {
    expect(layoutTimeline([], OPTIONS)).toMatchObject({
      width: 0,
      rows: 0,
      days: [],
      markers: []
    });
  });

  it('builds a continuous day range including empty days', () => {
    const layout = layoutTimeline(
      [
        make('2026-12-01T12:00:00+03:00'),
        make('2026-12-03T12:00:00+03:00'),
        make('2026-12-03T13:00:00+03:00')
      ],
      OPTIONS
    );

    expect(layout.days.map((day) => [day.key, day.count])).toEqual([
      ['2026-12-01', 1],
      ['2026-12-02', 0],
      ['2026-12-03', 2]
    ]);
    expect(layout.width).toBe(3 * 24 * 10);
    expect(layout.maxCount).toBe(2);
  });

  it('places a marker by the time of day, centered on its minute', () => {
    const layout = layoutTimeline(
      [make('2026-12-01T00:00:00+03:00'), make('2026-12-02T12:00:00+03:00')],
      OPTIONS
    );
    const [midnight, noon] = layout.markers;

    expect(midnight?.x).toBe(0);
    expect(noon?.x).toBe(240 + 120 - 5);
  });

  it('stacks overlapping markers into rows and reuses free rows', () => {
    const layout = layoutTimeline(
      [
        make('2026-12-01T10:00:00+03:00'),
        make('2026-12-01T10:05:00+03:00'),
        make('2026-12-01T10:10:00+03:00'),
        make('2026-12-01T14:00:00+03:00')
      ],
      OPTIONS
    );

    expect(layout.markers.map((marker) => marker.row)).toEqual([0, 1, 2, 0]);
    expect(layout.rows).toBe(3);
    expect(layout.height).toBe(3 * 12);
  });

  it('never overlaps markers in the same row', () => {
    const commits = Array.from({ length: 40 }, (_, index) =>
      make(`2026-12-01T10:${String(index).padStart(2, '0')}:00+03:00`)
    );
    const { markers } = layoutTimeline(commits, OPTIONS);

    for (const a of markers) {
      for (const b of markers) {
        if (a === b || a.row !== b.row) continue;

        expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it('sorts input by time', () => {
    const layout = layoutTimeline(
      [make('2026-12-01T15:00:00+03:00'), make('2026-12-01T09:00:00+03:00')],
      OPTIONS
    );

    expect(layout.markers[0]?.commit.time).toBe('2026-12-01T09:00:00+03:00');
  });
});
