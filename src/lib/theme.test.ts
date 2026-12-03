import { afterEach, describe, expect, it } from 'vitest';

import { getAppliedTheme, getOppositeTheme } from '@/lib/theme';

describe('getOppositeTheme', () => {
  it('turns dark into light', () => {
    expect(getOppositeTheme('dark')).toBe('light');
  });

  it('turns light into dark', () => {
    expect(getOppositeTheme('light')).toBe('dark');
  });
});

describe('getAppliedTheme', () => {
  afterEach(() => {
    document.documentElement.className = '';
  });

  it('reads dark from the html class', () => {
    document.documentElement.classList.add('dark');

    expect(getAppliedTheme()).toBe('dark');
  });

  it('falls back to light without the dark class', () => {
    expect(getAppliedTheme()).toBe('light');
  });
});
