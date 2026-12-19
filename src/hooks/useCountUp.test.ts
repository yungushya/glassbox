import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCountUp } from '@/hooks/useCountUp';

const format = (value: number) => `${Math.round(value)} шт`;

let trigger: () => void = () => undefined;

const mockObserver = () => {
  class FakeObserver {
    constructor(callback: IntersectionObserverCallback) {
      trigger = () =>
        callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver
        );
    }

    observe = vi.fn();
    disconnect = vi.fn();
  }

  vi.stubGlobal('IntersectionObserver', FakeObserver);
};

const mockMotion = (isReduced: boolean) => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: isReduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  })) as unknown as typeof window.matchMedia;
};

describe('useCountUp', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance']
    });
    mockObserver();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('renders the final value before the element is seen', () => {
    mockMotion(false);

    const { result } = renderHook(() => useCountUp({ value: 480, format }));

    expect(result.current.text).toBe('480 шт');
  });

  it('starts from zero, grows and ends on the exact value', () => {
    mockMotion(false);

    const { result } = renderHook(() => useCountUp({ value: 480, format }));

    act(() => result.current.ref(document.createElement('div')));
    act(() => trigger());

    expect(result.current.text).toBe('0 шт');

    act(() => {
      vi.advanceTimersByTime(300);
    });

    const middle = parseInt(result.current.text, 10);

    expect(middle).toBeGreaterThan(0);
    expect(middle).toBeLessThan(480);

    act(() => {
      vi.advanceTimersByTime(1200);
    });

    expect(result.current.text).toBe('480 шт');
  });

  it('shows the final value at once with reduced motion', () => {
    mockMotion(true);

    const { result } = renderHook(() => useCountUp({ value: 480, format }));

    act(() => result.current.ref(document.createElement('div')));
    act(() => trigger());

    expect(result.current.text).toBe('480 шт');
  });

  it('does not replay after the value changes', () => {
    mockMotion(false);

    const { result, rerender } = renderHook(
      ({ value }) => useCountUp({ value, format }),
      { initialProps: { value: 480 } }
    );

    act(() => result.current.ref(document.createElement('div')));
    act(() => trigger());
    act(() => {
      vi.advanceTimersByTime(1500);
    });

    rerender({ value: 900 });

    expect(result.current.text).toBe('900 шт');
  });
});
