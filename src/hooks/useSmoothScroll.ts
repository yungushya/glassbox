import { useEffect } from 'react';

import type Lenis from 'lenis';

import { registerLenis } from '@/lib/smoothScroll';

import { REDUCED_MOTION_QUERY, TOUCH_QUERY } from '@/constants/motion-queries';

const SMOOTH_SCROLL = {
  lerp: 0.07,
  wheelMultiplier: 0.9
} as const;

export const useSmoothScroll = () => {
  useEffect(() => {
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    const touch = window.matchMedia(TOUCH_QUERY);
    let lenis: Lenis | null = null;
    let isLoading = false;
    let isDisposed = false;

    const shouldRun = () => !reducedMotion.matches && !touch.matches;

    const stop = () => {
      lenis?.destroy();
      lenis = null;
      registerLenis(null);
    };

    const start = async () => {
      if (!shouldRun()) {
        stop();

        return;
      }

      if (lenis || isLoading) return;

      isLoading = true;
      const { default: LenisClass } = await import('lenis');
      isLoading = false;

      if (isDisposed || lenis || !shouldRun()) return;

      lenis = new LenisClass({ autoRaf: true, ...SMOOTH_SCROLL });
      registerLenis(lenis);
    };

    const onMediaChange = () => {
      void start();
    };

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('a[href^="#"]')) return;

      lenis?.reset();
    };

    const onFocusIn = () => {
      if (lenis?.isScrolling) lenis.reset();
    };

    void start();
    reducedMotion.addEventListener('change', onMediaChange);
    touch.addEventListener('change', onMediaChange);
    document.addEventListener('click', onClick, true);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      isDisposed = true;
      reducedMotion.removeEventListener('change', onMediaChange);
      touch.removeEventListener('change', onMediaChange);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('focusin', onFocusIn);
      stop();
    };
  }, []);
};
