import type { TCommitKind, TCommitType } from '../types/timeline.types';

const MAIN_KINDS: readonly TCommitKind[] = [
  'feat',
  'fix',
  'test',
  'docs',
  'refactor',
  'chore'
];

export const commitKind = (type: TCommitType): TCommitKind =>
  MAIN_KINDS.find((kind) => kind === type) ?? 'other';
