import { useIntl } from '@/contexts/intl';

import type { MessagePath } from '@/types/intl';

import type { TStatKey } from '../constants/workflow';
import type { IWorkflowStats } from '../types/workflow.types';
import { useFormatDuration } from './useFormatDuration';

export interface IStatItem {
  key: TStatKey;
  label: MessagePath;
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
