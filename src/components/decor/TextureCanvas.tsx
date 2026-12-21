'use client';

import type { TTexturePreset } from '@/constants/decor';

import { useTextureCanvas } from '@/components/decor/hooks/useTextureCanvas';

export interface ITextureCanvasProps {
  preset: TTexturePreset;
  low: string;
  high: string;
}

export const TextureCanvas = (props: ITextureCanvasProps) => {
  const { containerRef, canvasRef } = useTextureCanvas(props);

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
