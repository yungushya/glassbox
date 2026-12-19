import { describe, expect, it } from 'vitest';

import { USAGE_STATS } from '@/data/usage';

import {
  isUsageConsistent,
  sumUsage
} from '@/modules/workflow/lib/summarizeUsage';

const totals = (input: number, output: number, messages = 1) => ({
  input,
  output,
  cacheCreation: input * 2,
  cacheRead: input * 3,
  messages
});

describe('sumUsage', () => {
  it('returns zeros for an empty list', () => {
    expect(sumUsage([])).toEqual({
      input: 0,
      output: 0,
      cacheCreation: 0,
      cacheRead: 0,
      messages: 0
    });
  });

  it('adds every field', () => {
    expect(sumUsage([totals(1, 10), totals(2, 20)])).toEqual({
      input: 3,
      output: 30,
      cacheCreation: 6,
      cacheRead: 9,
      messages: 2
    });
  });
});

describe('isUsageConsistent', () => {
  const base = {
    computedAt: '2026-01-01T00:00:00+06:00',
    clearCommands: 0,
    toolCalls: { context7: 0, playwright: 0, webSearch: 0, skills: 0 }
  };

  it('accepts days and models that add up to the total', () => {
    expect(
      isUsageConsistent({
        ...base,
        total: totals(3, 30, 2),
        days: [
          { date: '2026-01-01', ...totals(1, 10) },
          { date: '2026-01-02', ...totals(2, 20) }
        ],
        models: [{ model: 'm', ...totals(3, 30, 2) }]
      })
    ).toBe(true);
  });

  it('rejects a total that differs from the days', () => {
    expect(
      isUsageConsistent({
        ...base,
        total: totals(4, 30),
        days: [{ date: '2026-01-01', ...totals(3, 30) }],
        models: [{ model: 'm', ...totals(4, 30) }]
      })
    ).toBe(false);
  });

  it('holds for the generated usage file', () => {
    if (!USAGE_STATS) return;

    expect(isUsageConsistent(USAGE_STATS)).toBe(true);
  });
});
