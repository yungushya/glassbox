import type { IWorklogEntry } from '@/modules/glass/types/glass.types';

import type {
  IAgentStats,
  IStageStats,
  IWorkflowStats
} from '../types/workflow.types';

const MS_IN_MINUTE = 60000;

type TInterval = readonly [number, number];

const toInterval = (entry: IWorklogEntry): TInterval | null => {
  const start = Date.parse(entry.startedAt);
  const end = Date.parse(entry.endedAt);

  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;

  return [start, end];
};

const unionMinutes = (entries: readonly IWorklogEntry[]): number => {
  const intervals = entries
    .map(toInterval)
    .filter((item): item is TInterval => item !== null)
    .sort((a, b) => a[0] - b[0]);

  let total = 0;
  let currentStart = 0;
  let currentEnd = 0;
  let hasCurrent = false;

  for (const [start, end] of intervals) {
    if (hasCurrent && start <= currentEnd) {
      currentEnd = Math.max(currentEnd, end);
      continue;
    }

    if (hasCurrent) total += currentEnd - currentStart;

    currentStart = start;
    currentEnd = end;
    hasCurrent = true;
  }

  if (hasCurrent) total += currentEnd - currentStart;

  return Math.round(total / MS_IN_MINUTE);
};

const sumBy = (
  entries: readonly IWorklogEntry[],
  pick: (entry: IWorklogEntry) => number
) => entries.reduce((total, entry) => total + pick(entry), 0);

const buildStages = (entries: readonly IWorklogEntry[]): IStageStats[] => {
  const byStage = new Map<number, IWorklogEntry[]>();

  for (const entry of entries) {
    byStage.set(entry.stage, [...(byStage.get(entry.stage) ?? []), entry]);
  }

  return [...byStage.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([stage, items]) => ({
      stage,
      entries: items.length,
      minutes: unionMinutes(items),
      aiMistakes: sumBy(items, (item) => item.aiMistakes.length),
      ownerFixes: sumBy(items, (item) => item.ownerFixes.length),
      checks: sumBy(items, (item) => item.checks.length)
    }));
};

const buildAgents = (entries: readonly IWorklogEntry[]): IAgentStats[] => {
  const byKey = new Map<string, IAgentStats>();

  for (const entry of entries) {
    for (const agent of entry.agents) {
      const key = `${agent.name}|${agent.model}`;
      const current = byKey.get(key);

      byKey.set(key, {
        name: agent.name,
        model: agent.model,
        entries: (current?.entries ?? 0) + 1
      });
    }
  }

  return [...byKey.values()];
};

const unique = (values: readonly string[]) => [...new Set(values)];

export function computeWorkflowStats(
  entries: readonly IWorklogEntry[]
): IWorkflowStats {
  const agents = buildAgents(entries);

  return {
    entries: entries.length,
    aiMistakes: sumBy(entries, (entry) => entry.aiMistakes.length),
    ownerFixes: sumBy(entries, (entry) => entry.ownerFixes.length),
    checks: sumBy(entries, (entry) => entry.checks.length),
    prompts: sumBy(entries, (entry) => entry.prompts.length),
    commits: unique(entries.flatMap((entry) => entry.commits)).length,
    minutes: unionMinutes(entries),
    stages: buildStages(entries),
    agents,
    models: unique(agents.map((agent) => agent.model)),
    tools: unique(entries.flatMap((entry) => entry.tools))
  };
}
