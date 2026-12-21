import { useEffect, useRef } from 'react';

import {
  circleCenter,
  easePull,
  type ICirclePointer,
  type ICirclePull,
  type IKeepOutRect,
  keepOutCircle,
  nearestCircles,
  pullTarget,
  pulseScale,
  ringState
} from '@/lib/decorCircles';

import { useDecorMotion } from '@/hooks/useDecorMotion';
import { useFrameLoop } from '@/hooks/useFrameLoop';
import { useMediaQuery } from '@/hooks/useMediaQuery';

import {
  CIRCLE_BORDER,
  CIRCLE_PULSE,
  CIRCLE_RING,
  CIRCLES_KEEP_OUT_GAP,
  CIRCLES_MOTION,
  CIRCLES_WIDE_QUERY,
  DECOR_CIRCLES
} from '@/constants/decor';

interface ICircleBody {
  x: number;
  y: number;
  radius: number;
}

interface IRingPulse {
  x: number;
  y: number;
  start: number;
}

const NO_PULSE = -1;

const resolveSpecs = (wide: boolean) =>
  DECOR_CIRCLES.map((circle) => ({
    ...circle,
    ...(wide ? circle.wide : circle.narrow)
  }));

export const useDecorCircles = (avoid?: string) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<(HTMLDivElement | null)[]>([]);
  const ringRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const keepOutRef = useRef<IKeepOutRect | null>(null);
  const bodiesRef = useRef<ICircleBody[]>([]);
  const timeRef = useRef(0);
  const pullsRef = useRef<ICirclePull[]>(
    DECOR_CIRCLES.map(() => ({ x: 0, y: 0 }))
  );
  const pulsesRef = useRef<number[]>(DECOR_CIRCLES.map(() => NO_PULSE));
  const ringPulseRef = useRef<IRingPulse | null>(null);
  const pointerRef = useRef<ICirclePointer>({ x: 0, y: 0, on: false });
  const pausedRef = useRef(true);
  const wide = useMediaQuery(CIRCLES_WIDE_QUERY);
  const specsRef = useRef(resolveSpecs(false));
  const { paused, reduced } = useDecorMotion(containerRef);

  const render = () => {
    const { width, height } = sizeRef.current;
    const unit = Math.max(width, height);
    const pulse = { peak: CIRCLE_PULSE.peak, duration: CIRCLE_PULSE.duration };

    specsRef.current.forEach((spec, index) => {
      const node = nodesRef.current[index];
      const pull = pullsRef.current[index];

      if (!node || !pull) return;

      const diameter = spec.size * unit;
      const scale = pulseScale(
        timeRef.current - (pulsesRef.current[index] ?? NO_PULSE),
        pulse
      );
      const center = circleCenter(spec, timeRef.current, width, height);
      const raw = { x: center.x + pull.x, y: center.y + pull.y };
      const radius = (diameter * scale) / 2;
      const placed = keepOutRef.current
        ? keepOutCircle(raw, radius, keepOutRef.current, CIRCLES_KEEP_OUT_GAP)
        : raw;

      bodiesRef.current[index] = { x: placed.x, y: placed.y, radius };
      node.style.width = `${diameter}px`;
      node.style.height = `${diameter}px`;
      node.style.transform = `translate3d(${placed.x - diameter / 2}px, ${placed.y - diameter / 2}px, 0) scale(${scale})`;
    });

    const ring = ringRef.current;

    if (!ring) return;

    const ringPulse = ringPulseRef.current;
    const state = ringPulse
      ? ringState(timeRef.current - ringPulse.start, CIRCLE_RING.duration)
      : null;

    if (!ringPulse || !state || state.opacity === 0) {
      ring.style.opacity = '0';
      ringPulseRef.current = null;

      return;
    }

    ring.style.opacity = `${state.opacity}`;
    ring.style.transform = `translate3d(${ringPulse.x - CIRCLE_RING.diameter / 2}px, ${ringPulse.y - CIRCLE_RING.diameter / 2}px, 0) scale(${state.scale})`;
  };

  useEffect(() => {
    specsRef.current = resolveSpecs(wide);
  }, [wide]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const section = container.closest('section');
    const target = avoid ? section?.querySelector(avoid) : null;

    const measure = () => {
      sizeRef.current = {
        width: container.offsetWidth,
        height: container.offsetHeight
      };

      if (target) {
        const origin = container.getBoundingClientRect();
        const rect = target.getBoundingClientRect();

        keepOutRef.current = {
          left: rect.left - origin.left,
          top: rect.top - origin.top,
          right: rect.right - origin.left,
          bottom: rect.bottom - origin.top
        };
      }

      render();
    };

    const observer = new ResizeObserver(measure);

    observer.observe(container);
    if (target) observer.observe(target);
    measure();

    return () => observer.disconnect();
  }, [avoid, wide]);

  useEffect(() => {
    pausedRef.current = paused;

    if (paused) pointerRef.current.on = false;
  }, [paused]);

  useFrameLoop((step) => {
    const { width, height } = sizeRef.current;

    timeRef.current += step;

    specsRef.current.forEach((spec, index) => {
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

  useEffect(() => {
    const container = containerRef.current;
    const section = container?.closest('section');

    if (!container || !section || reduced) return;

    const onDown = (event: PointerEvent) => {
      if (pausedRef.current || event.button > 0) return;

      const element = event.target;

      if (element instanceof Element && element.closest('a, button')) return;

      const origin = container.getBoundingClientRect();
      const point = {
        x: event.clientX - origin.left,
        y: event.clientY - origin.top
      };
      const keepOut = keepOutRef.current;

      if (
        keepOut &&
        point.x >= keepOut.left &&
        point.x <= keepOut.right &&
        point.y >= keepOut.top &&
        point.y <= keepOut.bottom
      ) {
        return;
      }

      nearestCircles(point, bodiesRef.current, CIRCLE_PULSE.count).forEach(
        (index) => {
          pulsesRef.current[index] = timeRef.current;
        }
      );
      ringPulseRef.current = { ...point, start: timeRef.current };
    };

    section.addEventListener('pointerdown', onDown);

    return () => section.removeEventListener('pointerdown', onDown);
  }, [reduced]);

  return { containerRef, nodesRef, ringRef, border: CIRCLE_BORDER };
};
