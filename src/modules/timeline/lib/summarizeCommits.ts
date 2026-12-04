import type { ICommit, ITimelineSummary } from '../types/timeline.types';
import { dayKeyToMs, MOSCOW_MS_IN_DAY, moscowDayKey } from './moscowDay';

const byTime = (a: ICommit, b: ICommit) =>
  Date.parse(a.time) - Date.parse(b.time);

export const sortCommits = (commits: readonly ICommit[]): ICommit[] =>
  commits
    .filter((commit) => !Number.isNaN(Date.parse(commit.time)))
    .sort(byTime);

export const summarizeCommits = (
  commits: readonly ICommit[]
): ITimelineSummary => {
  const sorted = sortCommits(commits);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (!first || !last) {
    return {
      total: 0,
      activeDays: 0,
      firstTime: null,
      lastTime: null,
      periodDays: 0
    };
  }

  const keys = new Set(
    sorted
      .map((commit) => moscowDayKey(commit.time))
      .filter((key): key is string => key !== null)
  );
  const orderedKeys = [...keys].sort();
  const firstKey = orderedKeys[0];
  const lastKey = orderedKeys[orderedKeys.length - 1];

  const periodDays =
    firstKey && lastKey
      ? Math.round(
          (dayKeyToMs(lastKey) - dayKeyToMs(firstKey)) / MOSCOW_MS_IN_DAY
        ) + 1
      : 0;

  return {
    total: sorted.length,
    activeDays: keys.size,
    firstTime: first.time,
    lastTime: last.time,
    periodDays
  };
};
