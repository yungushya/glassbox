import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useMediaQuery } from './useMediaQuery';

const mockMatchMedia = (initial: boolean) => {
  let matches = initial;
  const listeners = new Set<() => void>();

  window.matchMedia = vi.fn().mockImplementation(() => ({
    get matches() {
      return matches;
    },
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb)
  })) as unknown as typeof window.matchMedia;

  return (next: boolean) => {
    matches = next;
    listeners.forEach((cb) => cb());
  };
};

describe('useMediaQuery', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the current match', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useMediaQuery('(min-width: 64rem)'));

    expect(result.current).toBe(true);
  });

  it('updates when the query result changes', () => {
    const change = mockMatchMedia(false);
    const { result } = renderHook(() => useMediaQuery('(min-width: 64rem)'));

    expect(result.current).toBe(false);

    act(() => change(true));

    expect(result.current).toBe(true);
  });

  it('stops listening on unmount', () => {
    const change = mockMatchMedia(false);
    const { result, unmount } = renderHook(() =>
      useMediaQuery('(min-width: 64rem)')
    );

    unmount();
    change(true);

    expect(result.current).toBe(false);
  });
});
