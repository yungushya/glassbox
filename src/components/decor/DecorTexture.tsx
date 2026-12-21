'use client';

import { useRef } from 'react';

import dynamic from 'next/dynamic';

import { cn } from '@/lib/cn';

import { useNearScreen } from '@/hooks/useNearScreen';

import { TEXTURE_PRESETS } from '@/constants/decor';

import type { ITextureCanvasProps } from '@/components/decor/TextureCanvas';

const TextureCanvas = dynamic(
  () =>
    import('@/components/decor/TextureCanvas').then(
      (module) => module.TextureCanvas
    ),
  { ssr: false }
);

export const DecorTexture = (props: ITextureCanvasProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearScreen(ref);

  return (
    <div
      ref={ref}
      aria-hidden='true'
      data-decor='texture'
      data-xray-ignore=''
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        TEXTURE_PRESETS[props.preset].layerClass
      )}
    >
      {near && <TextureCanvas {...props} />}
    </div>
  );
};
