import { useIntl } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import type { TStatKey } from '@/modules/workflow/constants/workflow';
import { useFormatDuration } from '@/modules/workflow/hooks/useFormatDuration';
import type { IWorkflowStats } from '@/modules/workflow/types/workflow.types';

export interface IStatItem {
  key: TStatKey;
  label: TMessagePath;
  value: string;
}

export const useStatList = (
  stats: IWorkflowStats,
  keys: readonly TStatKey[]
): IStatItem[] => {
  const { locale } = useIntl();
  const formatDuration = useFormatDuration();
  const number = new Intl.NumberFormat(locale);

  const values: Record<TStatKey, string> = {
    entries: number.format(stats.entries),
    aiMistakes: number.format(stats.aiMistakes),
    ownerFixes: number.format(stats.ownerFixes),
    checks: number.format(stats.checks),
    commits: number.format(stats.commits),
    prompts: number.format(stats.prompts),
    time: formatDuration(stats.minutes)
  };

  return keys.map((key) => ({
    key,
    label: `workflow.stats.${key}`,
    value: values[key]
  }));
};
