import type { IWorklogEntry } from '@/modules/glass/types/glass.types';
import { COLLOQUIAL_PATTERN } from '@/modules/workflow/constants/workflow';
import type { IKeyPrompt } from '@/modules/workflow/types/workflow.types';

export const isNeutralPrompt = (text: string) => !COLLOQUIAL_PATTERN.test(text);

export function selectKeyPrompts(
  entries: readonly IWorklogEntry[],
  ids: readonly string[]
): IKeyPrompt[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const seen = new Set<string>();
  const result: IKeyPrompt[] = [];

  for (const id of ids) {
    const entry = byId.get(id);
    const prompt = entry?.prompts[0]?.trim();

    if (!entry || !entry.promptShort || !prompt) continue;
    if (seen.has(prompt) || !isNeutralPrompt(prompt)) continue;

    seen.add(prompt);
    result.push({
      id: entry.id,
      stage: entry.stage,
      title: entry.shortTitle,
      promptShort: entry.promptShort,
      prompt: entry.prompts[0] ?? prompt
    });
  }

  return result.sort((a, b) => a.stage - b.stage);
}
