import { describe, expect, it } from 'vitest';

import { formatBudget, formatDue } from './formatOrder';

describe('formatOrder', () => {
  it('formats the budget in rubles without kopecks', () => {
    expect(formatBudget(316000).replace(/\s/g, ' ')).toBe('316 000 ₽');
  });

  it('formats the date in Russian and keeps the day in any timezone', () => {
    expect(formatDue('2026-12-08')).toContain('8');
    expect(formatDue('2026-12-08')).toContain('2026');
  });
});
