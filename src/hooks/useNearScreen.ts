import { type RefObject, useEffect, useState } from 'react';

import { NEAR_SCREEN_MARGIN } from '@/constants/decor';

export const useNearScreen = (ref: RefObject<HTMLElement | null>) => {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node || near) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: NEAR_SCREEN_MARGIN }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [ref, near]);

  return near;
};
