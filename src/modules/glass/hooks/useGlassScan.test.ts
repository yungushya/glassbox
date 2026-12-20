import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { IBlockRect } from '@/modules/glass/types/glass.types';

const gsapLoaded = vi.hoisted(() => vi.fn());
const ticker = vi.hoisted(() => ({
  add: vi.fn(),
  remove: vi.fn()
}));

vi.mock('gsap', () => {
  gsapLoaded();

  return { gsap: { ticker } };
});

import { useGlassScan } from '@/modules/glass/hooks/useGlassScan';
import { useGlassStore } from '@/modules/glass/store/glassStore';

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
    vi.restoreAllMocks();
    useGlassStore.getState().deactivate();
  });

  it('skips the scan under reduced motion and shows every block', () => {
    mockReducedMotion(true);

    const { result } = renderHook(() =>
      useGlassScan(RECTS, { current: null }, false)
    );

    expect(useGlassStore.getState().phase).toBe('ready');
    expect(result.current.reachedIds).toEqual(['a', 'b']);
    expect(result.current.passedIds).toEqual(['a', 'b']);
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

  it('shows nothing at the start and reveals frames before annotations', async () => {
    mockReducedMotion(false);
    ticker.add.mockClear();

    let now = 1000;

    vi.spyOn(performance, 'now').mockImplementation(() => now);

    const { result } = renderHook(() =>
      useGlassScan(RECTS, { current: null }, false)
    );

    expect(result.current.reachedIds).toEqual([]);
    expect(result.current.passedIds).toEqual([]);

    await waitFor(() => expect(ticker.add).toHaveBeenCalled());

    const tick = ticker.add.mock.calls[0]?.[0] as VoidFunction;
    const advance = (deltaMs: number) => {
      now += deltaMs;
      act(() => tick());
    };

    advance(50);
    expect(result.current.reachedIds).toEqual(['a']);
    expect(result.current.passedIds).toEqual([]);

    advance(50);
    expect(result.current.reachedIds).toEqual(['a']);
    expect(result.current.passedIds).toEqual(['a']);

    advance(70);
    expect(result.current.reachedIds).toEqual(['a', 'b']);
    expect(result.current.passedIds).toEqual(['a']);

    advance(500);
    expect(result.current.passedIds).toEqual(['a', 'b']);
    expect(useGlassStore.getState().phase).toBe('ready');
  });
});
