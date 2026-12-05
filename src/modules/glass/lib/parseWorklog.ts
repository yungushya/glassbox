import { replaceIsoDates } from '@/lib/formatDateTime';

import type {
  IWorklogAgent,
  IWorklogEntry,
  TAuthor,
  TReviewValue
} from '@/modules/glass/types/glass.types';

const REVIEWS: readonly TReviewValue[] = [
  'accepted',
  'fixed-after-review',
  'rewritten'
];
const AUTHORS: readonly TAuthor[] = ['ai', 'human', 'mixed'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toStrings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];

const HIDDEN_PLACEHOLDER = '[скрыто]';

const toDisplayStrings = (value: unknown): string[] =>
  toStrings(value)
    .filter((item) => item.trim() !== HIDDEN_PLACEHOLDER)
    .map(replaceIsoDates);

const toAgents = (value: unknown): IWorklogAgent[] => {
  if (!Array.isArray(value)) return [];

  const agents: IWorklogAgent[] = [];

  for (const item of value) {
    if (
      isRecord(item) &&
      typeof item['name'] === 'string' &&
      typeof item['model'] === 'string'
    ) {
      agents.push({ name: item['name'], model: item['model'] });
    }
  }

  return agents;
};

export function parseWorklogEntry(raw: unknown): IWorklogEntry | null {
  if (!isRecord(raw)) return null;

  const { id, stage, title, author, review, startedAt, endedAt, tokens } = raw;

  if (
    typeof id !== 'string' ||
    typeof stage !== 'number' ||
    typeof title !== 'string' ||
    typeof startedAt !== 'string' ||
    typeof endedAt !== 'string'
  ) {
    return null;
  }

  const parsedAuthor = AUTHORS.find((value) => value === author);
  const parsedReview = REVIEWS.find((value) => value === review);

  if (!parsedAuthor || !parsedReview) return null;

  return {
    id,
    stage,
    blockIds: toStrings(raw['blockIds']),
    title: replaceIsoDates(title),
    shortTitle: replaceIsoDates(
      typeof raw['shortTitle'] === 'string' && raw['shortTitle'].trim()
        ? raw['shortTitle']
        : title
    ),
    author: parsedAuthor,
    review: parsedReview,
    startedAt,
    endedAt,
    commits: toStrings(raw['commits']),
    agents: toAgents(raw['agents']),
    prompts: toDisplayStrings(raw['prompts']),
    promptShort:
      typeof raw['promptShort'] === 'string' && raw['promptShort'].trim()
        ? replaceIsoDates(raw['promptShort'])
        : null,
    aiMistakes: toDisplayStrings(raw['aiMistakes']),
    ownerFixes: toDisplayStrings(raw['ownerFixes']),
    checks: toDisplayStrings(raw['checks']),
    tools: toDisplayStrings(raw['tools']),
    tokens: typeof tokens === 'number' ? tokens : null
  };
}
