import { useEffect, useLayoutEffect } from 'react';

import {
  endLocaleSwitch,
  getLocaleSwitchGeneration,
  getLocaleSwitchScroll,
  isLocaleSwitching
} from '@/lib/localeSwitch';
import { scrollToPosition } from '@/lib/smoothScroll';

const MIN_SETTLE_MS = 450;
const MAX_SETTLE_MS = 2500;

const hasPendingNotes = () =>
  document.documentElement.dataset.glass === 'on' &&
  document.querySelector('[data-glass-note][data-pending]') !== null;

const finishEntrances = () =>
  document.getAnimations().forEach((animation) => {
    if (animation.effect?.getComputedTiming().iterations === Infinity) return;
    if (animation.playState === 'finished') return;

    animation.finish();
  });

export const useLocaleSwitchSettle = () => {
  useLayoutEffect(() => {
    if (isLocaleSwitching()) finishEntrances();
  }, []);

  useEffect(() => {
    if (!isLocaleSwitching()) return;

    const top = getLocaleSwitchScroll();
    const generation = getLocaleSwitchGeneration();
    const startedAt = performance.now();
    let frame = 0;

    if (Math.abs(window.scrollY - top) > 1) scrollToPosition(top);

    const tick = () => {
      const elapsed = performance.now() - startedAt;

      finishEntrances();

      if (
        elapsed >= MIN_SETTLE_MS &&
        (!hasPendingNotes() || elapsed >= MAX_SETTLE_MS)
      ) {
        endLocaleSwitch(generation);

        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, []);
};
