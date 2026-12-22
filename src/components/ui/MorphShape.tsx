'use client';

import { cn } from '@/lib/cn';
import { toMorphPath } from '@/lib/morphShapes';

import { useMorph } from '@/hooks/useMorph';

interface IMorphShapeProps {
  shapes: readonly Float32Array[];
  isLoop?: boolean;
  holdMs?: number;
  morphMs?: number;
  className?: string;
}

export const MorphShape = ({
  shapes,
  isLoop = false,
  holdMs = 1100,
  morphMs = 1300,
  className
}: IMorphShapeProps) => {
  const { rootRef, mainRef, shadowRef, initialPath } = useMorph({
    shapes,
    isLoop,
    holdMs,
    morphMs
  });
  const d = initialPath ? toMorphPath(initialPath) : undefined;

  return (
    <div
      ref={rootRef}
      aria-hidden='true'
      className={cn('aspect-square', className)}
    >
      <svg
        viewBox='0 0 400 400'
        aria-hidden='true'
        className='size-full overflow-visible'
      >
        <path
          ref={shadowRef}
          d={d}
          transform='translate(14 14)'
          className='fill-shadow'
        />

        <path
          ref={mainRef}
          d={d}
          strokeLinejoin='round'
          className='fill-accent stroke-bg [stroke-width:var(--border-width-shape)] [vector-effect:non-scaling-stroke]'
        />
      </svg>
    </div>
  );
};
