import { useEffect } from 'react';

import { DURATION_MS } from '@/constants/motion';
import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

import { useGlassStore } from '@/modules/glass/store/glassStore';

export const useGlassClosing = () => {
  const isClosing = useGlassStore((state) => state.isClosing);
  const finishClose = useGlassStore((state) => state.finishClose);

  useEffect(() => {
    if (!isClosing) return;

    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      finishClose();

      return;
    }

    const timer = window.setTimeout(finishClose, DURATION_MS.slow);

    return () => window.clearTimeout(timer);
  }, [isClosing, finishClose]);

  return isClosing;
};
