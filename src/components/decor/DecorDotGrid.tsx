'use client';

import { useRef } from 'react';

import dynamic from 'next/dynamic';

import { useNearScreen } from '@/hooks/useNearScreen';

const DotGridCanvas = dynamic(
  () =>
    import('@/components/decor/DotGridCanvas').then(
      (module) => module.DotGridCanvas
    ),
  { ssr: false }
);

export const DecorDotGrid = () => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearScreen(ref);

  return (
    <div
      ref={ref}
      aria-hidden='true'
      data-decor='dots'
      data-xray-ignore=''
      className='pointer-events-none absolute inset-0 -z-10 overflow-hidden'
    >
      {near && <DotGridCanvas />}
    </div>
  );
};
