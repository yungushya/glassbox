import { moscowDayKey } from '@/modules/workflow/lib/moscowDay';
import type {
  ICommit,
  ICommitSummary
} from '@/modules/workflow/types/workflow.types';

const byTime = (a: ICommit, b: ICommit) =>
  Date.parse(a.time) - Date.parse(b.time);

const sortCommits = (commits: readonly ICommit[]): ICommit[] =>
  commits
    .filter((commit) => !Number.isNaN(Date.parse(commit.time)))
    .sort(byTime);

export const summarizeCommits = (
  commits: readonly ICommit[]
): ICommitSummary => {
  const sorted = sortCommits(commits);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (!first || !last) {
    return {
      total: 0,
      activeDays: 0,
      firstTime: null,
      lastTime: null
    };
  }

  const keys = new Set(
    sorted
      .map((commit) => moscowDayKey(commit.time))
      .filter((key): key is string => key !== null)
  );

  return {
    total: sorted.length,
    activeDays: keys.size,
    firstTime: first.time,
    lastTime: last.time
  };
};
