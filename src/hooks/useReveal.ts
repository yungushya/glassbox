import { useEffect } from 'react';

import type { RefObject } from 'react';

import { isLocaleSwitching } from '@/lib/localeSwitch';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';
import { REVEAL_TARGET_SELECTOR } from '@/constants/reveal';

export const useReveal = (rootRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const root = rootRef.current;

    if (!root) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    if (isLocaleSwitching()) return;

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>(REVEAL_TARGET_SELECTOR)
    ).filter((el) => el.getBoundingClientRect().top > window.innerHeight);

    if (targets.length === 0) return;

    let stopWatching: VoidFunction | null = null;
    let isDisposed = false;

    targets.forEach((el) => {
      el.dataset.reveal = 'pending';
    });

    const watch = async () => {
      try {
        const { inView } = await import('motion');

        if (isDisposed) return;

        stopWatching = inView(
          targets,
          (element) => {
            if (element instanceof HTMLElement) element.dataset.reveal = 'in';
          },
          { amount: 0.15 }
        );
      } catch {
        targets.forEach((el) => {
          delete el.dataset.reveal;
        });
      }
    };

    void watch();

    return () => {
      isDisposed = true;
      stopWatching?.();
      targets.forEach((el) => {
        delete el.dataset.reveal;
      });
    };
  }, [rootRef]);
};
