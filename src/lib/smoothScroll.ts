import type Lenis from 'lenis';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

import { getHeaderHeight } from './header';

let instance: Lenis | null = null;

export const registerLenis = (lenis: Lenis | null) => {
  instance = lenis;
};

export const scrollToTarget = (target: HTMLElement) => {
  if (instance) {
    instance.scrollTo(target, { offset: -getHeaderHeight() });
    return;
  }

  const isReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;

  target.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth' });
};

export const scrollToTop = () => {
  instance?.scrollTo(0, { immediate: true, force: true });
};
