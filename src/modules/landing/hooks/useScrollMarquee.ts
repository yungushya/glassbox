import { useEffect, useRef } from 'react';

import { createMarquee, stepMarquee, wrapOffset } from '@/lib/marqueeScroll';

import { useDecorMotion } from '@/hooks/useDecorMotion';

const MILLIS = 1000;
const MAX_STEP = 0.05;

export const useScrollMarquee = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLUListElement>(null);
  const stateRef = useRef(createMarquee());
  const widthRef = useRef(0);
  const holdRef = useRef(false);
  const { paused } = useDecorMotion(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    const copy = copyRef.current;

    if (!root || !copy) return;

    const measure = () => {
      widthRef.current = copy.offsetWidth;
    };
    const hold = () => {
      holdRef.current = true;
    };
    const release = () => {
      holdRef.current = false;
    };

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(copy);
    root.addEventListener('pointerenter', hold);
    root.addEventListener('pointerleave', release);
    root.addEventListener('focusin', hold);
    root.addEventListener('focusout', release);

    return () => {
      observer.disconnect();
      root.removeEventListener('pointerenter', hold);
      root.removeEventListener('pointerleave', release);
      root.removeEventListener('focusin', hold);
      root.removeEventListener('focusout', release);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;

    if (!track || paused) return;

    const state = stateRef.current;
    let lastY = window.scrollY;
    let last = performance.now();
    let id = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / MILLIS, MAX_STEP);
      const y = window.scrollY;
      const width = widthRef.current;

      last = now;

      if (dt > 0 && width > 0) {
        stepMarquee(state, y - lastY, dt, width, holdRef.current);
        track.style.transform = `translate3d(${-wrapOffset(state.pos, width)}px, 0, 0) skewX(${state.skew.toFixed(2)}deg)`;
      }

      lastY = y;
      id = requestAnimationFrame(tick);
    };

    id = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(id);
  }, [paused]);

  return { rootRef, trackRef, copyRef, paused };
};
