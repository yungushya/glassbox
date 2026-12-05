import type { ICommit } from '@/modules/workflow/types/workflow.types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toCommit = (value: unknown): ICommit | null => {
  if (!isRecord(value)) return null;

  const { hash, time } = value;

  if (typeof hash !== 'string' || typeof time !== 'string') return null;

  return { hash, time };
};

export const toCommits = (value: unknown): ICommit[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map(toCommit)
    .filter((commit): commit is ICommit => commit !== null);
};
