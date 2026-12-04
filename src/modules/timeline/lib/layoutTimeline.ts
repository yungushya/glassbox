import type {
  ICommit,
  ITimelineDay,
  ITimelineLayout,
  ITimelineMarker,
  ITimelineOptions
} from '../types/timeline.types';
import { commitKind } from './commitKind';
import {
  dayKeyToMs,
  MOSCOW_MS_IN_DAY,
  moscowDayKey,
  moscowMinuteOfDay
} from './moscowDay';
import { sortCommits } from './summarizeCommits';

const HOURS_IN_DAY = 24;
const MINUTES_IN_HOUR = 60;

const dayKeyAt = (startMs: number, offset: number) =>
  new Date(startMs + offset * MOSCOW_MS_IN_DAY).toISOString().slice(0, 10);

export function layoutTimeline(
  commits: readonly ICommit[],
  options: ITimelineOptions
): ITimelineLayout {
  const { hourWidth, markerSize, markerGap } = options;
  const dayWidth = hourWidth * HOURS_IN_DAY;
  const sorted = sortCommits(commits);

  const dated = sorted
    .map((commit) => ({
      commit,
      dayKey: moscowDayKey(commit.time),
      minute: moscowMinuteOfDay(commit.time)
    }))
    .filter(
      (item): item is { commit: ICommit; dayKey: string; minute: number } =>
        item.dayKey !== null && item.minute !== null
    );

  const first = dated[0];
  const last = dated[dated.length - 1];

  if (!first || !last) {
    return { width: 0, height: 0, days: [], markers: [], rows: 0, maxCount: 0 };
  }

  const startMs = dayKeyToMs(first.dayKey);
  const dayCount =
    Math.round((dayKeyToMs(last.dayKey) - startMs) / MOSCOW_MS_IN_DAY) + 1;

  const counts = new Map<string, number>();

  for (const item of dated) {
    counts.set(item.dayKey, (counts.get(item.dayKey) ?? 0) + 1);
  }

  const days: ITimelineDay[] = Array.from({ length: dayCount }, (_, index) => {
    const key = dayKeyAt(startMs, index);

    return {
      key,
      index,
      x: index * dayWidth,
      width: dayWidth,
      count: counts.get(key) ?? 0,
      time: `${key}T12:00:00+03:00`
    };
  });

  const rowEnds: number[] = [];
  const markers: ITimelineMarker[] = [];

  for (const item of dated) {
    const dayIndex = Math.round(
      (dayKeyToMs(item.dayKey) - startMs) / MOSCOW_MS_IN_DAY
    );
    const center =
      dayIndex * dayWidth + (item.minute / MINUTES_IN_HOUR) * hourWidth;
    const x = Math.min(
      Math.max(center - markerSize / 2, 0),
      dayCount * dayWidth - markerSize
    );

    let row = rowEnds.findIndex((end) => x >= end + markerGap);

    if (row === -1) row = rowEnds.length;

    rowEnds[row] = x + markerSize;

    markers.push({
      commit: item.commit,
      kind: commitKind(item.commit.type),
      x,
      row,
      dayKey: item.dayKey
    });
  }

  const rows = rowEnds.length;

  return {
    width: dayCount * dayWidth,
    height: rows * (markerSize + markerGap),
    days,
    markers,
    rows,
    maxCount: Math.max(...days.map((day) => day.count))
  };
}
