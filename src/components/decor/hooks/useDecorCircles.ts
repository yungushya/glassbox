import { useEffect, useRef } from 'react';

import {
  circleCenter,
  easePull,
  type ICirclePointer,
  type ICirclePull,
  pullTarget
} from '@/lib/decorCircles';

import { useDecorMotion } from '@/hooks/useDecorMotion';
import { useFrameLoop } from '@/hooks/useFrameLoop';

import {
  CIRCLE_BORDER,
  CIRCLES_MOTION,
  DECOR_CIRCLES
} from '@/constants/decor';

export const useDecorCircles = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<(HTMLDivElement | null)[]>([]);
  const sizeRef = useRef({ width: 0, height: 0 });
  const timeRef = useRef(0);
  const pullsRef = useRef<ICirclePull[]>(
    DECOR_CIRCLES.map(() => ({ x: 0, y: 0 }))
  );
  const pointerRef = useRef<ICirclePointer>({ x: 0, y: 0, on: false });
  const pausedRef = useRef(true);
  const { paused, reduced } = useDecorMotion(containerRef);

  const render = () => {
    const { width, height } = sizeRef.current;
    const unit = Math.max(width, height);

    DECOR_CIRCLES.forEach((spec, index) => {
      const node = nodesRef.current[index];
      const pull = pullsRef.current[index];

      if (!node || !pull) return;

      const diameter = spec.size * unit;
      const center = circleCenter(spec, timeRef.current, width, height);
      const x = center.x + pull.x - diameter / 2;
      const y = center.y + pull.y - diameter / 2;

      node.style.width = `${diameter}px`;
      node.style.height = `${diameter}px`;
      node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  };

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const measure = () => {
      sizeRef.current = {
        width: container.offsetWidth,
        height: container.offsetHeight
      };
      render();
    };

    const observer = new ResizeObserver(measure);

    observer.observe(container);
    measure();

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    pausedRef.current = paused;

    if (paused) pointerRef.current.on = false;
  }, [paused]);

  useFrameLoop((step) => {
    const { width, height } = sizeRef.current;

    timeRef.current += step;

    DECOR_CIRCLES.forEach((spec, index) => {
      const pull = pullsRef.current[index];

      if (!pull) return;

      const center = circleCenter(spec, timeRef.current, width, height);
      const target = pullTarget(
        spec,
        center,
        pointerRef.current,
        CIRCLES_MOTION,
        width,
        height
      );

      easePull(pull, target, CIRCLES_MOTION.rate, step);
    });
    render();
  }, !paused);

  useEffect(() => {
    if (reduced) return;

    const onMove = (event: PointerEvent) => {
      const container = containerRef.current;

      if (!container || pausedRef.current || event.pointerType === 'touch') {
        return;
      }

      const rect = container.getBoundingClientRect();

      pointerRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        on: true
      };
    };

    const onLeave = () => {
      pointerRef.current.on = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  return { containerRef, nodesRef, border: CIRCLE_BORDER };
};
