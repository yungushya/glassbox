import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { IBlockRect } from '../types/glass.types';

const gsapLoaded = vi.hoisted(() => vi.fn());

vi.mock('gsap', () => {
  gsapLoaded();

  return { gsap: { to: vi.fn() } };
});

import { useGlassStore } from '../store/glassStore';
import { useGlassScan } from './useGlassScan';

const RECTS: IBlockRect[] = [
  { id: 'a', top: 0, left: 0, width: 100, height: 100 },
  { id: 'b', top: 200, left: 0, width: 100, height: 100 }
];

const mockReducedMotion = (isReduced: boolean) => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: isReduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  })) as unknown as typeof window.matchMedia;
};

describe('useGlassScan', () => {
  beforeEach(() => {
    gsapLoaded.mockClear();
    useGlassStore.getState().activate();
  });

  afterEach(() => {
    useGlassStore.getState().deactivate();
  });

  it('skips the scan under reduced motion and shows every block', () => {
    mockReducedMotion(true);

    const { result } = renderHook(() =>
      useGlassScan(RECTS, { current: null }, false)
    );

    expect(useGlassStore.getState().phase).toBe('ready');
    expect(result.current).toEqual(['a', 'b']);
    expect(gsapLoaded).not.toHaveBeenCalled();
  });

  it('finishes immediately when there are no blocks', () => {
    mockReducedMotion(false);

    renderHook(() => useGlassScan([], { current: null }, false));

    expect(useGlassStore.getState().phase).toBe('ready');
    expect(gsapLoaded).not.toHaveBeenCalled();
  });

  it('waits for the measurement', () => {
    mockReducedMotion(false);

    renderHook(() => useGlassScan(null, { current: null }, false));

    expect(useGlassStore.getState().phase).toBe('scanning');
  });
});
