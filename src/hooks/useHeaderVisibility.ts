import { useEffect, useState } from 'react';

import { getHeaderHeight } from '@/lib/header';

import {
  HEADER_COMPACT_QUERY,
  HEADER_SCROLL_DELTA_PX
} from '@/constants/header';

export const useHeaderVisibility = () => {
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const compact = window.matchMedia(HEADER_COMPACT_QUERY);
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;

      if (y <= getHeaderHeight()) {
        setIsHidden(false);
        lastY = y;

        return;
      }

      if (Math.abs(delta) < HEADER_SCROLL_DELTA_PX) return;

      setIsHidden(delta > 0);
      lastY = y;
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    const sync = () => {
      window.removeEventListener('scroll', onScroll);
      lastY = window.scrollY;

      if (compact.matches) {
        window.addEventListener('scroll', onScroll, { passive: true });

        return;
      }

      setIsHidden(false);
    };

    sync();
    compact.addEventListener('change', sync);

    return () => {
      compact.removeEventListener('change', sync);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return isHidden;
};
