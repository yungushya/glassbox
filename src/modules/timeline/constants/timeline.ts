import type { MessagePath } from '@/types/intl';

import type {
  ITimelineOptions,
  TCommitKind,
  TCommitType
} from '../types/timeline.types';

export type TTimelineScale = 'full' | 'compact';

export const TIMELINE_SCALES = {
  full: { hourWidth: 32, markerSize: 16, markerGap: 4 },
  compact: { hourWidth: 16, markerSize: 12, markerGap: 3 }
} as const satisfies Record<TTimelineScale, ITimelineOptions>;

export const LEGEND_KINDS = [
  'feat',
  'fix',
  'test',
  'docs',
  'refactor',
  'chore',
  'other'
] as const satisfies readonly TCommitKind[];

export const KIND_TONE = {
  feat: 'text-accent-text',
  fix: 'text-error',
  test: 'text-text',
  docs: 'text-muted',
  refactor: 'text-text',
  chore: 'text-muted',
  other: 'text-muted'
} as const satisfies Record<TCommitKind, string>;

export const TYPE_LABELS = {
  feat: 'timeline.types.feat',
  fix: 'timeline.types.fix',
  test: 'timeline.types.test',
  docs: 'timeline.types.docs',
  refactor: 'timeline.types.refactor',
  chore: 'timeline.types.chore',
  style: 'timeline.types.style',
  perf: 'timeline.types.perf',
  ci: 'timeline.types.ci',
  revert: 'timeline.types.revert',
  other: 'timeline.types.other'
} as const satisfies Record<TCommitType, MessagePath>;

export const AXIS_LABEL_HOURS = [0, 6, 12, 18] as const;

export const HOURS_IN_DAY = 24;
