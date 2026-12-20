import { useEffect, useRef } from 'react';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

import {
  SCROLL_WEIGHT_MAX,
  SCROLL_WEIGHT_MIN,
  SCROLL_WEIGHT_SPAN
} from '@/modules/landing/constants/poster';

export const useScrollWeight = () => {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const node = ref.current;

    if (!node || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let frame = 0;

    const update = () => {
      frame = 0;

      const progress = Math.min(
        window.scrollY / (window.innerHeight * SCROLL_WEIGHT_SPAN),
        1
      );
      const weight =
        SCROLL_WEIGHT_MAX - progress * (SCROLL_WEIGHT_MAX - SCROLL_WEIGHT_MIN);

      node.style.setProperty('--w', String(Math.round(weight)));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
};
