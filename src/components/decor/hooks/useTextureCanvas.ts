import { useEffect, useRef } from 'react';

import { packColor, readPaletteColor } from '@/lib/canvasColor';
import {
  addRings,
  createDitherGrid,
  createRings,
  DITHER_STATIC_TIME,
  fillWave,
  type IDitherGrid,
  paintDither,
  spawnRing
} from '@/lib/dither';

import { type ICanvasSize, useCanvasSize } from '@/hooks/useCanvasSize';
import { useDecorMotion } from '@/hooks/useDecorMotion';
import { useFrameLoop } from '@/hooks/useFrameLoop';

import { TEXTURE_PRESETS, type TTexturePreset } from '@/constants/decor';
import { COARSE_DECOR_QUERY } from '@/constants/motion-queries';

interface IUseTextureCanvasOptions {
  preset: TTexturePreset;
  low: string;
  high: string;
}

interface IPaint {
  grid: IDitherGrid;
  small: HTMLCanvasElement;
  image: ImageData;
  pixels: Uint32Array;
  dpr: number;
  low: number;
  high: number;
}

const SPAWN_DISTANCE = 70;
const IDLE_RING_DELAY = 2.4;
const TOUCH_QUIET = 2;
const FRAME_INTERVAL = 1 / 30;

export const useTextureCanvas = ({
  preset,
  low,
  high
}: IUseTextureCanvasOptions) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paintRef = useRef<IPaint | null>(null);
  const ringsRef = useRef(createRings());
  const timeRef = useRef(DITHER_STATIC_TIME);
  const accumRef = useRef(0);
  const touchRef = useRef({ x: -9999, y: -9999, at: -100 });
  const pausedRef = useRef(true);
  const { paused, reduced } = useDecorMotion(containerRef);
  const config = TEXTURE_PRESETS[preset];

  const render = () => {
    const canvas = canvasRef.current;
    const paint = paintRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx || !paint) return;

    const { grid, small, image, pixels, dpr } = paint;

    paintDither(grid, pixels, paint.low, paint.high);
    small.getContext('2d')?.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      small,
      0,
      0,
      grid.cols,
      grid.rows,
      0,
      0,
      grid.cols * grid.pitch * dpr,
      grid.rows * grid.pitch * dpr
    );
  };

  const advance = () => {
    const paint = paintRef.current;

    if (!paint) return;

    fillWave(paint.grid, timeRef.current, config.gain);

    if (config.ripples) addRings(paint.grid, ringsRef.current, timeRef.current);
  };

  const build = ({ width, height, dpr }: ICanvasSize) => {
    const coarse = window.matchMedia(COARSE_DECOR_QUERY).matches;
    const pitch = coarse ? config.coarseCell : config.cell;
    const cols = Math.max(2, Math.ceil(width / pitch));
    const rows = Math.max(2, Math.ceil(height / pitch));
    const small = document.createElement('canvas');

    small.width = cols;
    small.height = rows;

    const image = small.getContext('2d')?.createImageData(cols, rows);

    if (!image) return;

    paintRef.current = {
      grid: createDitherGrid(cols, rows, pitch),
      small,
      image,
      pixels: new Uint32Array(image.data.buffer),
      dpr,
      low: packColor(readPaletteColor(low)),
      high: packColor(readPaletteColor(high))
    };

    if (config.ripples && ringsRef.current.lastSpawn < 0) {
      spawnRing(
        ringsRef.current,
        cols * 0.7,
        rows * 0.4,
        timeRef.current - 1.2
      );
    }

    advance();
    render();
  };

  useCanvasSize(canvasRef, build);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useFrameLoop((step) => {
    const paint = paintRef.current;

    if (!paint) return;

    accumRef.current += step;

    if (accumRef.current < FRAME_INTERVAL) return;

    timeRef.current += accumRef.current * config.speed;
    accumRef.current = 0;

    const now = timeRef.current;
    const rings = ringsRef.current;

    if (
      config.ripples &&
      now - touchRef.current.at > TOUCH_QUIET &&
      now - rings.lastSpawn > IDLE_RING_DELAY
    ) {
      spawnRing(
        rings,
        paint.grid.cols * (0.2 + Math.random() * 0.6),
        paint.grid.rows * (0.2 + Math.random() * 0.6),
        now
      );
    }

    advance();
    render();
  }, !paused);

  useEffect(() => {
    if (!config.ripples || reduced) return;

    const onPointer = (event: PointerEvent, force: boolean) => {
      const canvas = canvasRef.current;
      const paint = paintRef.current;

      if (!canvas || !paint || pausedRef.current) return;

      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const touch = touchRef.current;

      if (!force && Math.hypot(x - touch.x, y - touch.y) < SPAWN_DISTANCE)
        return;

      touch.x = x;
      touch.y = y;
      touch.at = timeRef.current;
      spawnRing(
        ringsRef.current,
        x / paint.grid.pitch,
        y / paint.grid.pitch,
        timeRef.current
      );
    };

    const onMove = (event: PointerEvent) => onPointer(event, false);
    const onDown = (event: PointerEvent) => onPointer(event, true);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [config.ripples, reduced]);

  return { containerRef, canvasRef };
};
