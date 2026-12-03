import type { IUsageStats, IUsageTotals } from '@/types/usage.types';

const FIELDS = [
  'input',
  'output',
  'cacheCreation',
  'cacheRead',
  'messages'
] as const;

export function sumUsage(items: readonly IUsageTotals[]): IUsageTotals {
  return items.reduce<IUsageTotals>(
    (total, item) => ({
      input: total.input + item.input,
      output: total.output + item.output,
      cacheCreation: total.cacheCreation + item.cacheCreation,
      cacheRead: total.cacheRead + item.cacheRead,
      messages: total.messages + item.messages
    }),
    { input: 0, output: 0, cacheCreation: 0, cacheRead: 0, messages: 0 }
  );
}

export function isUsageConsistent(stats: IUsageStats): boolean {
  const byDays = sumUsage(stats.days);
  const byModels = sumUsage(stats.models);

  return FIELDS.every(
    (field) =>
      byDays[field] === stats.total[field] &&
      byModels[field] === stats.total[field]
  );
}
