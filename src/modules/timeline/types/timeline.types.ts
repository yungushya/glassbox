export const COMMIT_TYPE_LIST = [
  'feat',
  'fix',
  'test',
  'docs',
  'refactor',
  'chore',
  'style',
  'perf',
  'ci',
  'revert',
  'other'
] as const;

export type TCommitType = (typeof COMMIT_TYPE_LIST)[number];

export type TCommitKind =
  'feat' | 'fix' | 'test' | 'docs' | 'refactor' | 'chore' | 'other';

export interface ICommit {
  hash: string;
  time: string;
  type: TCommitType;
  scope?: string;
  subject?: string;
}

export interface ITimelineDay {
  key: string;
  index: number;
  x: number;
  width: number;
  count: number;
  time: string;
}

export interface ITimelineMarker {
  commit: ICommit;
  kind: TCommitKind;
  x: number;
  row: number;
  dayKey: string;
}

export interface ITimelineLayout {
  width: number;
  height: number;
  days: ITimelineDay[];
  markers: ITimelineMarker[];
  rows: number;
  maxCount: number;
}

export interface ITimelineOptions {
  hourWidth: number;
  markerSize: number;
  markerGap: number;
}

export interface ITimelineSummary {
  total: number;
  activeDays: number;
  firstTime: string | null;
  lastTime: string | null;
  periodDays: number;
}
