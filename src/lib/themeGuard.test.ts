import { describe, expect, it } from 'vitest';

import { resolveStoredTheme } from '@/lib/themeGuard';

describe('resolveStoredTheme', () => {
  it('keeps an explicit stored theme', () => {
    expect(resolveStoredTheme('dark', false)).toBe('dark');
    expect(resolveStoredTheme('light', true)).toBe('light');
  });

  it('follows the system for system or missing value', () => {
    expect(resolveStoredTheme('system', true)).toBe('dark');
    expect(resolveStoredTheme(null, false)).toBe('light');
  });
});
