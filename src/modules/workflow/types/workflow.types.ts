import type { TAuthor, TReviewValue } from '@/modules/glass/types/glass.types';

export interface IStageStats {
  stage: number;
  entries: number;
  minutes: number;
  aiMistakes: number;
  ownerFixes: number;
  checks: number;
}

export interface IAgentStats {
  name: string;
  model: string;
  entries: number;
}

export type TAuthorCounts = Record<TAuthor, number>;

export type TReviewCounts = Record<TReviewValue, number>;

export interface IWorkflowStats {
  entries: number;
  aiMistakes: number;
  ownerFixes: number;
  checks: number;
  prompts: number;
  commits: number;
  minutes: number;
  authors: TAuthorCounts;
  reviews: TReviewCounts;
  stages: IStageStats[];
  agents: IAgentStats[];
  models: string[];
  tools: string[];
}

export interface IKeyPrompt {
  id: string;
  stage: number;
  title: string;
  promptShort: string;
  prompt: string;
}

export interface IStageNoteEntry {
  id: string;
  title: string;
  aiMistakes: string[];
  ownerFixes: string[];
}

export interface IStageNotes {
  stage: number;
  aiMistakes: number;
  ownerFixes: number;
  entries: IStageNoteEntry[];
}

export interface IWorkflowData {
  stats: IWorkflowStats;
  keyPrompts: IKeyPrompt[];
  notes: IStageNotes[];
}

export interface ICommit {
  hash: string;
  time: string;
}

export interface ICommitSummary {
  total: number;
  activeDays: number;
  firstTime: string | null;
  lastTime: string | null;
  periodDays: number;
}
