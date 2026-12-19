import { describe, expect, it } from 'vitest';

import { getTrapTarget } from '@/lib/focusTrap';

const items = ['burger', 'link', 'theme'];

describe('getTrapTarget', () => {
  it('wraps forward from the last item', () => {
    expect(getTrapTarget(items, 'theme', false)).toBe('burger');
  });

  it('wraps backward from the first item', () => {
    expect(getTrapTarget(items, 'burger', true)).toBe('theme');
  });

  it('keeps the default move inside the list', () => {
    expect(getTrapTarget(items, 'link', false)).toBeNull();
    expect(getTrapTarget(items, 'link', true)).toBeNull();
  });

  it('pulls focus back when it is outside the list', () => {
    expect(getTrapTarget(items, 'page', false)).toBe('burger');
    expect(getTrapTarget(items, 'page', true)).toBe('theme');
  });

  it('does nothing for an empty list', () => {
    expect(getTrapTarget([], 'page', false)).toBeNull();
  });
});
