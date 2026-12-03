import type { MessagePath } from '@/types/intl';

export const PROCESS_STEPS = [
  {
    id: 'plan',
    title: 'workflow.process.steps.plan.title',
    text: 'workflow.process.steps.plan.text'
  },
  {
    id: 'prompt',
    title: 'workflow.process.steps.prompt.title',
    text: 'workflow.process.steps.prompt.text'
  },
  {
    id: 'build',
    title: 'workflow.process.steps.build.title',
    text: 'workflow.process.steps.build.text'
  },
  {
    id: 'checks',
    title: 'workflow.process.steps.checks.title',
    text: 'workflow.process.steps.checks.text'
  },
  {
    id: 'review',
    title: 'workflow.process.steps.review.title',
    text: 'workflow.process.steps.review.text'
  },
  {
    id: 'owner',
    title: 'workflow.process.steps.owner.title',
    text: 'workflow.process.steps.owner.text'
  }
] as const satisfies readonly {
  id: string;
  title: MessagePath;
  text: MessagePath;
}[];

export const JOURNAL_RULES = [
  'workflow.rules.items.time',
  'workflow.rules.items.prompts',
  'workflow.rules.items.mistakes',
  'workflow.rules.items.owner',
  'workflow.rules.items.author',
  'workflow.rules.items.checks'
] as const satisfies readonly MessagePath[];

export const STAT_KEYS = [
  'entries',
  'aiMistakes',
  'ownerFixes',
  'checks',
  'commits',
  'prompts',
  'time'
] as const;

export const PROOF_STAT_KEYS = ['entries', 'aiMistakes', 'ownerFixes'] as const;

export type TStatKey = (typeof STAT_KEYS)[number];
