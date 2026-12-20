import type Lenis from 'lenis';

import { getHeaderHeight } from '@/lib/header';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

let instance: Lenis | null = null;

export const registerLenis = (lenis: Lenis | null) => {
  instance = lenis;
};

export const pauseSmoothScroll = () => instance?.stop();

export const resumeSmoothScroll = () => instance?.start();

export const scrollToTarget = (target: HTMLElement) => {
  if (instance) {
    instance.scrollTo(target, { offset: -getHeaderHeight() });

    return;
  }

  const isReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;

  target.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth' });
};

export const scrollToPosition = (top: number) => {
  instance?.scrollTo(top, { immediate: true, force: true });
  window.scrollTo({ top, behavior: 'instant' });
};

export const scrollToTop = () => scrollToPosition(0);
