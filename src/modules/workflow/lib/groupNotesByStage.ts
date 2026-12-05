import type { IWorklogEntry } from '@/modules/glass/types/glass.types';
import type { IStageNotes } from '@/modules/workflow/types/workflow.types';

export function groupNotesByStage(
  entries: readonly IWorklogEntry[]
): IStageNotes[] {
  const byStage = new Map<number, IStageNotes>();

  for (const entry of entries) {
    if (entry.aiMistakes.length === 0 && entry.ownerFixes.length === 0)
      continue;

    const current = byStage.get(entry.stage) ?? {
      stage: entry.stage,
      aiMistakes: 0,
      ownerFixes: 0,
      entries: []
    };

    current.aiMistakes += entry.aiMistakes.length;
    current.ownerFixes += entry.ownerFixes.length;
    current.entries.push({
      id: entry.id,
      title: entry.shortTitle,
      aiMistakes: entry.aiMistakes,
      ownerFixes: entry.ownerFixes
    });

    byStage.set(entry.stage, current);
  }

  return [...byStage.values()].sort((a, b) => a.stage - b.stage);
}
