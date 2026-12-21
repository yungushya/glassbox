'use client';

import { useDotGridCanvas } from '@/components/decor/hooks/useDotGridCanvas';

export const DotGridCanvas = () => {
  const { containerRef, canvasRef } = useDotGridCanvas();

  return (
    <div
      ref={containerRef}
      className='pointer-events-none absolute inset-0'
    >
      <canvas
        ref={canvasRef}
        className='pointer-events-none absolute inset-0 size-full'
      />
    </div>
  );
};
