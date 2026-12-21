import { type RefObject, useEffect, useState } from 'react';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

interface IDecorMotion {
  paused: boolean;
  reduced: boolean;
}

export const useDecorMotion = (
  ref: RefObject<HTMLElement | null>
): IDecorMotion => {
  const [state, setState] = useState<IDecorMotion>({
    paused: false,
    reduced: false
  });

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    let onScreen = true;

    const sync = () => {
      const reduced = media.matches;
      const paused =
        reduced || root.dataset.glass === 'on' || document.hidden || !onScreen;

      setState((prev) =>
        prev.paused === paused && prev.reduced === reduced
          ? prev
          : { paused, reduced }
      );
    };

    const observer = new IntersectionObserver((entries) => {
      const last = entries[entries.length - 1];

      if (!last) return;

      onScreen = last.isIntersecting;
      sync();
    });
    const mutations = new MutationObserver(sync);

    if (ref.current) observer.observe(ref.current);

    mutations.observe(root, {
      attributes: true,
      attributeFilter: ['data-glass']
    });
    media.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      observer.disconnect();
      mutations.disconnect();
      media.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [ref]);

  return state;
};
