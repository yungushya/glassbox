import { useEffect, useRef, useState } from 'react';

import { isLocaleSwitching } from '@/lib/localeSwitch';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

export const COUNT_UP_DURATION_MS = 1000;

interface IUseCountUpOptions {
  value: number;
  format: (value: number) => string;
  duration?: number;
}

interface IFrame {
  target: number;
  current: number;
}

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

export const useCountUp = ({
  value,
  format,
  duration = COUNT_UP_DURATION_MS
}: IUseCountUpOptions) => {
  const [node, setNode] = useState<Element | null>(null);
  const [frame, setFrame] = useState<IFrame | null>(null);
  const hasPlayed = useRef(false);

  useEffect(() => {
    if (!node || hasPlayed.current) return;
    if (
      window.matchMedia(REDUCED_MOTION_QUERY).matches ||
      isLocaleSwitching()
    ) {
      hasPlayed.current = true;

      return;
    }

    let frameId = 0;
    let startedAt = 0;

    const tick = (now: number) => {
      if (startedAt === 0) startedAt = now;

      const progress = Math.min((now - startedAt) / duration, 1);

      if (progress >= 1) {
        setFrame(null);

        return;
      }

      setFrame({ target: value, current: value * easeOutCubic(progress) });
      frameId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;

      observer.disconnect();
      hasPlayed.current = true;
      setFrame({ target: value, current: 0 });
      frameId = requestAnimationFrame(tick);
    });

    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [node, value, duration]);

  const shown = frame && frame.target === value ? frame.current : value;

  return { ref: setNode, text: format(shown) };
};
