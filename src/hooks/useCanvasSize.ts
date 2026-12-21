import { type RefObject, useEffect, useRef } from 'react';

import { backingSize, type ICanvasSize, measureCanvas } from '@/lib/canvasSize';

export type { ICanvasSize };

export const useCanvasSize = (
  canvasRef: RefObject<HTMLCanvasElement | null>,
  onResize: (size: ICanvasSize) => void
) => {
  const resizeRef = useRef(onResize);

  useEffect(() => {
    resizeRef.current = onResize;
  });

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const apply = () => {
      const size = measureCanvas(
        canvas.offsetWidth,
        canvas.offsetHeight,
        window.devicePixelRatio
      );
      const backing = backingSize(size);

      canvas.width = backing.width;
      canvas.height = backing.height;
      resizeRef.current(size);
    };

    const observer = new ResizeObserver(apply);

    observer.observe(canvas);
    window.addEventListener('resize', apply);
    apply();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', apply);
    };
  }, [canvasRef]);
};
