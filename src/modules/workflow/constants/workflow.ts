import type { TMessagePath } from '@/types/intl';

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
  title: TMessagePath;
  text: TMessagePath;
}[];

export const JOURNAL_RULES = [
  'workflow.rules.items.time',
  'workflow.rules.items.prompts',
  'workflow.rules.items.mistakes',
  'workflow.rules.items.owner',
  'workflow.rules.items.author',
  'workflow.rules.items.checks'
] as const satisfies readonly TMessagePath[];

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

export const KEY_PROMPT_IDS = [
  'project-foundation',
  'design-foundation',
  'shell-landing',
  'glass-mode',
  'orders-list-brief',
  'order-table-logic',
  'workflow-stats-logic'
] as const;

export const COLLOQUIAL_PATTERN =
  /(?<![\p{L}])(пожалуйста|блин|фигн\p{L}*|ужас\p{L}*|короче|бесит|нахрен|че|чё|капец|жесть|тупо|нафиг|ну|типа|вообще|кринж|убог\p{L}*|естественно)(?![\p{L}])/iu;

export const ROLE_AI_ITEMS = [
  'workflow.roles.ai.code',
  'workflow.roles.ai.logic',
  'workflow.roles.ai.journal',
  'workflow.roles.ai.checks',
  'workflow.roles.ai.review'
] as const satisfies readonly TMessagePath[];

export const ROLE_OWNER_ITEMS = [
  'workflow.roles.owner.tasks',
  'workflow.roles.owner.decisions',
  'workflow.roles.owner.review',
  'workflow.roles.owner.fixes',
  'workflow.roles.owner.authors'
] as const satisfies readonly TMessagePath[];

export const CONTEXT_ITEMS = [
  'workflow.context.items.rules',
  'workflow.context.items.stages',
  'workflow.context.items.prompt'
] as const satisfies readonly TMessagePath[];

export const PROMPT_FORMAT_ITEMS = [
  'workflow.context.format.read',
  'workflow.context.format.scope',
  'workflow.context.format.time',
  'workflow.context.format.commits',
  'workflow.context.format.stop'
] as const satisfies readonly TMessagePath[];

export const VERIFICATION_ITEMS = [
  'workflow.verification.items.tdd',
  'workflow.verification.items.commands',
  'workflow.verification.items.e2e',
  'workflow.verification.items.reviewer',
  'workflow.verification.items.owner'
] as const satisfies readonly TMessagePath[];

export const REVIEW_STATUS = {
  accepted: 'accepted',
  'fixed-after-review': 'fixed',
  rewritten: 'rewritten'
} as const;
