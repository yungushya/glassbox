import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDecorMotion } from './useDecorMotion';

type TObserverCallback = (entries: { isIntersecting: boolean }[]) => void;

let reducedNow = false;
let observerCallback: TObserverCallback = () => undefined;
const mediaListeners = new Set<() => void>();

class FakeObserver {
  constructor(callback: TObserverCallback) {
    observerCallback = callback;
  }

  observe = vi.fn();
  disconnect = vi.fn();
}

const setup = () => {
  const ref = { current: document.createElement('div') };

  return renderHook(() => useDecorMotion(ref));
};

describe('useDecorMotion', () => {
  beforeEach(() => {
    reducedNow = false;
    mediaListeners.clear();
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    window.matchMedia = vi.fn().mockImplementation(() => ({
      get matches() {
        return reducedNow;
      },
      addEventListener: (_: string, cb: () => void) => mediaListeners.add(cb),
      removeEventListener: (_: string, cb: () => void) =>
        mediaListeners.delete(cb)
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    delete document.documentElement.dataset.glass;
    vi.unstubAllGlobals();
  });

  it('runs by default', () => {
    const { result } = setup();

    expect(result.current).toEqual({ paused: false, reduced: false });
  });

  it('pauses when the block leaves the screen and resumes on return', () => {
    const { result } = setup();

    act(() => observerCallback([{ isIntersecting: false }]));
    expect(result.current.paused).toBe(true);

    act(() => observerCallback([{ isIntersecting: true }]));
    expect(result.current.paused).toBe(false);
  });

  it('pauses while Glass mode marks the root', async () => {
    const { result } = setup();

    await act(async () => {
      document.documentElement.dataset.glass = 'on';
      await Promise.resolve();
    });
    expect(result.current.paused).toBe(true);

    await act(async () => {
      delete document.documentElement.dataset.glass;
      await Promise.resolve();
    });
    expect(result.current.paused).toBe(false);
  });

  it('reports reduced motion as paused and reduced', () => {
    reducedNow = true;
    const { result } = setup();

    expect(result.current).toEqual({ paused: true, reduced: true });
  });

  it('reacts to a reduced motion change', () => {
    const { result } = setup();

    act(() => {
      reducedNow = true;
      mediaListeners.forEach((cb) => cb());
    });

    expect(result.current).toEqual({ paused: true, reduced: true });
  });

  it('pauses while the tab is hidden', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const { result } = setup();

    expect(result.current.paused).toBe(true);
    hidden.mockRestore();
  });
});
