import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { registerLenis } from '@/lib/smoothScroll';

import { useRouteScroll } from './useRouteScroll';

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname
}));

describe('useRouteScroll', () => {
  const scrollTo = vi.fn();

  beforeEach(() => {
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

  it('keeps the browser position after back and forward navigation', () => {
    const { rerender } = renderHook(() => useRouteScroll());

    window.history.pushState({}, '', '/design');
    window.dispatchEvent(new PopStateEvent('popstate'));
    navigation.pathname = '/design';
    rerender();

    expect(scrollTo).not.toHaveBeenCalled();

    navigation.pathname = '/';
    rerender();

    expect(scrollTo).toHaveBeenCalledTimes(1);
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
