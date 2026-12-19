import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetScrollMemory, saveScrollPosition } from '@/lib/scrollMemory';
import { registerLenis } from '@/lib/smoothScroll';

import { useRouteScroll } from '@/hooks/useRouteScroll';

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('@/contexts/intl', () => ({
  usePathname: () => navigation.pathname
}));

describe('useRouteScroll', () => {
  const scrollTo = vi.fn();

  beforeEach(() => {
    window.sessionStorage.clear();
    resetScrollMemory();
    window.scrollTo = vi.fn() as never;
    window.history.pushState({}, '', '/');
    navigation.pathname = '/';
    registerLenis({ scrollTo } as never);
  });

  afterEach(() => {
    scrollTo.mockClear();
    registerLenis(null);
  });

  it('does not scroll on the first render', () => {
    renderHook(() => useRouteScroll());

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('jumps to the top once when the route changes', () => {
    const { rerender } = renderHook(() => useRouteScroll());

    navigation.pathname = '/design';
    rerender();
    rerender();

    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith(0, { immediate: true, force: true });
  });

  it('restores the saved position after a history step', () => {
    const { rerender } = renderHook(() => useRouteScroll());

    window.history.pushState({}, '', '/design');
    window.dispatchEvent(new PopStateEvent('popstate'));
    saveScrollPosition('/design', 0);
    navigation.pathname = '/design';
    rerender();

    expect(window.history.scrollRestoration).toBe('manual');
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith(0, { immediate: true, force: true });
  });

  it('does not swallow the next link navigation after a hash-only history step', () => {
    const { rerender } = renderHook(() => useRouteScroll());

    window.history.pushState({}, '', '/#how');
    window.dispatchEvent(new PopStateEvent('popstate'));
    navigation.pathname = '/design';
    rerender();

    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});
