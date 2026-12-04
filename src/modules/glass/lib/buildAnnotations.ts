import type {
  IAnnotation,
  IWorklogEntry,
  TAnnotationStatus,
  TReviewValue
} from '@/modules/glass/types/glass.types';

const STATUS_BY_REVIEW: Record<TReviewValue, TAnnotationStatus> = {
  accepted: 'accepted',
  'fixed-after-review': 'fixed',
  rewritten: 'rewritten'
};

const toTime = (value: string): number => {
  const time = Date.parse(value);

  return Number.isNaN(time) ? 0 : time;
};

export function buildAnnotations(
  entries: IWorklogEntry[]
): Record<string, IAnnotation> {
  const latest = new Map<string, IWorklogEntry>();
  const counts = new Map<string, number>();

  for (const entry of entries) {
    for (const blockId of new Set(entry.blockIds)) {
      counts.set(blockId, (counts.get(blockId) ?? 0) + 1);

      const current = latest.get(blockId);

      if (!current || toTime(entry.startedAt) > toTime(current.startedAt)) {
        latest.set(blockId, entry);
      }
    }
  }

  const result: Record<string, IAnnotation> = {};

  for (const [blockId, entry] of latest) {
    result[blockId] = {
      blockId,
      entryId: entry.id,
      title: entry.shortTitle,
      author: entry.author,
      status: STATUS_BY_REVIEW[entry.review],
      startedAt: entry.startedAt,
      endedAt: entry.endedAt,
      prompt: entry.prompts[0] ?? null,
      promptShort: entry.promptShort,
      aiMistakes: entry.aiMistakes,
      ownerFixes: entry.ownerFixes,
      checks: entry.checks,
      entriesCount: counts.get(blockId) ?? 1
    };
  }

  return result;
}
