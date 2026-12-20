import { useEffect, useState } from 'react';

import { DURATION_MS } from '@/constants/motion';
import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

export const useNotesPresence = (areNotesVisible: boolean) => {
  const [isMounted, setIsMounted] = useState(areNotesVisible);

  if (areNotesVisible && !isMounted) setIsMounted(true);

  useEffect(() => {
    if (areNotesVisible || !isMounted) return;

    const delay = window.matchMedia(REDUCED_MOTION_QUERY).matches
      ? 0
      : DURATION_MS.slow;
    const timer = window.setTimeout(() => setIsMounted(false), delay);

    return () => window.clearTimeout(timer);
  }, [areNotesVisible, isMounted]);

  return { isMounted, isHiding: isMounted && !areNotesVisible };
};
