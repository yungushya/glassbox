import { useEffect, useRef } from 'react';

import {
  easeInOutCubic,
  lerpMorph,
  MORPH_POINTS,
  toMorphPath
} from '@/lib/morphShapes';

import { useDecorMotion } from '@/hooks/useDecorMotion';

interface IUseMorphOptions {
  shapes: readonly Float32Array[];
  isLoop: boolean;
  holdMs: number;
  morphMs: number;
}

export const useMorph = ({
  shapes,
  isLoop,
  holdMs,
  morphMs
}: IUseMorphOptions) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGPathElement>(null);
  const indexRef = useRef(0);
  const elapsedRef = useRef(0);
  const curRef = useRef(new Float32Array(MORPH_POINTS * 2));
  const { paused, reduced } = useDecorMotion(rootRef);
  const isActive = isLoop ? !paused : !reduced;

  useEffect(() => {
    const paint = (points: Float32Array) => {
      const d = toMorphPath(points);

      mainRef.current?.setAttribute('d', d);
      shadowRef.current?.setAttribute('d', d);
    };

    const last = shapes[shapes.length - 1];

    if (reduced) {
      if (last) paint(last);

      return;
    }

    if (!isActive) return;

    let frame = 0;
    let previous = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, now - previous);
      const count = shapes.length;

      previous = now;
      elapsedRef.current += dt;

      const from = shapes[indexRef.current % count];
      const to = shapes[(indexRef.current + 1) % count];
      const isEnd = !isLoop && indexRef.current >= count - 1;

      if (!from || !to || isEnd) return;

      const k = (elapsedRef.current - holdMs) / morphMs;

      if (k <= 0) {
        paint(from);
      } else if (k >= 1) {
        indexRef.current += 1;
        elapsedRef.current = 0;
        paint(to);
      } else {
        lerpMorph(from, to, easeInOutCubic(k), curRef.current);
        paint(curRef.current);
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [isActive, isLoop, reduced, shapes, holdMs, morphMs]);

  return { rootRef, mainRef, shadowRef, initialPath: shapes[0] };
};
