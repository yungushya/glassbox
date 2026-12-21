import { useEffect, useRef } from 'react';

import {
  createRunaway,
  type IRunawayPointer,
  stepRunaway
} from '@/lib/runaway';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { RUNAWAY } from '@/constants/decor';
import { REDUCED_MOTION_QUERY, TOUCH_QUERY } from '@/constants/motion-queries';

const MAX_TILT = 25;
const TILT_PER_SPEED = 0.04;
const STRETCH_LIMIT = 0.25;
const STRETCH_SPEED = 3000;
const DEFAULT_STEP = 0.016;
const MILLIS = 1000;

export const useRunaway = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const touch = useMediaQuery(TOUCH_QUERY);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const enabled = !touch && !reduced;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const section = wrapper?.closest('section');

    if (!wrapper || !section || !enabled) return;

    const state = createRunaway();
    const pointer: IRunawayPointer = { x: 0, y: 0, on: false };
    let id = 0;
    let last = 0;

    const tick = (now: number) => {
      id = 0;

      const dt = (now - last) / MILLIS || DEFAULT_STEP;
      const rect = wrapper.getBoundingClientRect();
      const bounds = section.getBoundingClientRect();
      const keyboard = wrapper.querySelector(':focus-visible') !== null;
      const glass = document.documentElement.dataset.glass === 'on';
      const moving = stepRunaway(
        state,
        pointer,
        {
          homeX: rect.left + rect.width / 2 - state.x,
          homeY: rect.top + rect.height / 2 - state.y,
          halfW: rect.width / 2,
          halfH: rect.height / 2,
          minX: Math.max(bounds.left, 0),
          maxX: Math.min(bounds.right, window.innerWidth),
          minY: Math.max(bounds.top, 0),
          maxY: Math.min(bounds.bottom, window.innerHeight)
        },
        RUNAWAY,
        dt,
        !keyboard && !glass
      );
      const speed = Math.hypot(state.vx, state.vy);
      const tilt = Math.max(
        -MAX_TILT,
        Math.min(MAX_TILT, state.vx * TILT_PER_SPEED)
      );
      const scale = 1 + Math.min(STRETCH_LIMIT, speed / STRETCH_SPEED);

      last = now;
      wrapper.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) rotate(${tilt}deg) scale(${scale})`;

      if (moving) id = requestAnimationFrame(tick);
    };

    const start = () => {
      if (id) return;

      last = performance.now();
      id = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.on = true;
      start();
    };

    const onLeave = () => {
      pointer.on = false;
      start();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      wrapper.style.transform = '';
    };
  }, [enabled]);

  return { wrapperRef };
};
