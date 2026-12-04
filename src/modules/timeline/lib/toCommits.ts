import {
  COMMIT_TYPE_LIST,
  type ICommit,
  type TCommitType
} from '../types/timeline.types';

const isCommitType = (value: unknown): value is TCommitType =>
  COMMIT_TYPE_LIST.some((type) => type === value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toCommit = (value: unknown): ICommit | null => {
  if (!isRecord(value)) return null;

  const { hash, time, type, scope, subject } = value;

  if (typeof hash !== 'string' || typeof time !== 'string') return null;
  if (!isCommitType(type)) return null;

  return {
    hash,
    time,
    type,
    ...(typeof scope === 'string' ? { scope } : {}),
    ...(typeof subject === 'string' ? { subject } : {})
  };
};

export const toCommits = (value: unknown): ICommit[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map(toCommit)
    .filter((commit): commit is ICommit => commit !== null);
};
