import { useEffect, useRef } from 'react';

const MAX_STEP_SECONDS = 0.05;

export const useFrameLoop = (
  onFrame: (step: number) => void,
  active: boolean
) => {
  const frameRef = useRef(onFrame);

  useEffect(() => {
    frameRef.current = onFrame;
  });

  useEffect(() => {
    if (!active) return;

    let id = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const step = Math.min((now - last) / 1000, MAX_STEP_SECONDS);

      last = now;
      frameRef.current(step);
      id = requestAnimationFrame(tick);
    };

    id = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(id);
  }, [active]);
};
