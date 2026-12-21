import { useEffect, useRef } from 'react';

import { readPaletteColor } from '@/lib/canvasColor';
import {
  createDotGrid,
  type IDotGrid,
  type IDotPointer,
  stepDotGrid
} from '@/lib/dotGrid';

import { type ICanvasSize, useCanvasSize } from '@/hooks/useCanvasSize';
import { useDecorMotion } from '@/hooks/useDecorMotion';
import { useFrameLoop } from '@/hooks/useFrameLoop';

import { DOT_GRID } from '@/constants/decor';
import { COARSE_DECOR_QUERY } from '@/constants/motion-queries';

interface ILook {
  rest: string;
  hot: string;
}

const MIN_RADIUS = 1.4;
const RADIUS_SHARE = 0.07;
const HOT_SCALE = 1.5;
const MOVED_DISTANCE_SQUARED = 4;
const FULL_CIRCLE = Math.PI * 2;

export const useDotGridCanvas = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<IDotGrid | null>(null);
  const looksRef = useRef<ILook>({ rest: '', hot: '' });
  const dprRef = useRef(1);
  const pointerRef = useRef<IDotPointer>({ x: -9999, y: -9999, on: false });
  const pausedRef = useRef(true);
  const activeRef = useRef(false);
  const { paused, reduced } = useDecorMotion(containerRef);

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const grid = gridRef.current;

    if (!canvas || !ctx || !grid) return;

    const radius = Math.max(MIN_RADIUS, grid.gap * RADIUS_SHARE);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0);

    for (let pass = 0; pass < 2; pass += 1) {
      const hot = pass === 1;

      ctx.beginPath();

      for (let row = 0; row < grid.rows; row += 1) {
        for (let col = 0; col < grid.cols; col += 1) {
          const i = row * grid.cols + col;
          const dx = grid.ox[i] ?? 0;
          const dy = grid.oy[i] ?? 0;
          const moved = dx * dx + dy * dy > MOVED_DISTANCE_SQUARED;

          if (moved !== hot) continue;

          const x = grid.padX + col * grid.gap + dx;
          const y = grid.padY + row * grid.gap + dy;
          const size = moved ? radius * HOT_SCALE : radius;

          ctx.moveTo(x + size, y);
          ctx.arc(x, y, size, 0, FULL_CIRCLE);
        }
      }

      ctx.globalAlpha = hot ? DOT_GRID.hotAlpha : DOT_GRID.restAlpha;
      ctx.fillStyle = hot ? looksRef.current.hot : looksRef.current.rest;
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  };

  const build = ({ width, height, dpr }: ICanvasSize) => {
    const coarse = window.matchMedia(COARSE_DECOR_QUERY).matches;

    dprRef.current = dpr;
    looksRef.current = {
      rest: readPaletteColor(DOT_GRID.restColor),
      hot: readPaletteColor(DOT_GRID.hotColor)
    };
    gridRef.current = createDotGrid(
      width,
      height,
      coarse ? DOT_GRID.coarseGap : DOT_GRID.gap
    );
    draw();
  };

  useCanvasSize(canvasRef, build);

  useEffect(() => {
    pausedRef.current = paused;

    if (paused) pointerRef.current.on = false;
  }, [paused]);

  useFrameLoop((step) => {
    const grid = gridRef.current;

    if (!grid) return;

    const active = stepDotGrid(grid, pointerRef.current, DOT_GRID, step);

    const wasActive = activeRef.current;

    activeRef.current = active;

    if (active || wasActive || pointerRef.current.on) draw();
  }, !paused);

  useEffect(() => {
    if (reduced) return;

    const onMove = (event: PointerEvent) => {
      const canvas = canvasRef.current;

      if (!canvas || pausedRef.current || event.pointerType === 'touch') return;

      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;

      pointerRef.current = { x, y, on: inside };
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

  return { containerRef, canvasRef };
};
