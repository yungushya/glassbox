import { type RefObject, useEffect, useRef } from 'react';

const MAX_DPR = 2;

export interface ICanvasSize {
  width: number;
  height: number;
  dpr: number;
}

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
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      resizeRef.current({ width, height, dpr });
    };

    const observer = new ResizeObserver(apply);

    observer.observe(canvas);
    apply();

    return () => observer.disconnect();
  }, [canvasRef]);
};
