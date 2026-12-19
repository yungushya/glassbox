import { describe, expect, it } from 'vitest';

import { getPathLocale, isHiddenPath } from './hiddenPaths';

describe('hiddenPaths', () => {
  it('detects hidden roots and their children in every locale', () => {
    for (const path of [
      '/stack',
      '/en/stack',
      '/ai-workflow',
      '/en/ai-workflow/entries/x',
      '/design',
      '/ru/design'
    ]) {
      expect(isHiddenPath(path), path).toBe(true);
    }
  });

  it('keeps visible pages and look-alikes open', () => {
    for (const path of ['/', '/en', '/orders', '/en/orders/form', '/stacks']) {
      expect(isHiddenPath(path), path).toBe(false);
    }
  });

  it('reads the locale from the prefix', () => {
    expect(getPathLocale('/en/stack')).toBe('en');
    expect(getPathLocale('/stack')).toBe('ru');
  });
});
