import { useLayoutEffect } from 'react';

import type { RefObject } from 'react';

import { getHeaderHeight } from '@/lib/header';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

export const useScanSequence = (
  stageRef: RefObject<HTMLElement | null>,
  isGlass: boolean
) => {
  useLayoutEffect(() => {
    const stage = stageRef.current;

    if (!isGlass || !stage) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    const block = stage.querySelector('[data-scan-block]');
    const line = stage.querySelector('[data-scan-line]');

    if (!block || !line) return;

    let stopWatching: VoidFunction | null = null;
    let isDisposed = false;

    const finish = () => {
      stage.dataset.scan = 'done';
    };

    stage.dataset.scan = 'wait';
    line.addEventListener('animationend', finish);
    line.addEventListener('animationcancel', finish);

    const watch = async () => {
      try {
        const { inView } = await import('motion');

        if (isDisposed) return;

        stopWatching = inView(
          block,
          () => {
            stage.dataset.scan = 'run';
          },
          { amount: 0.6, margin: `${-getHeaderHeight()}px 0px 0px 0px` }
        );
      } catch {
        finish();
      }
    };

    void watch();

    return () => {
      isDisposed = true;
      stopWatching?.();
      line.removeEventListener('animationend', finish);
      line.removeEventListener('animationcancel', finish);
      delete stage.dataset.scan;
    };
  }, [stageRef, isGlass]);
};
