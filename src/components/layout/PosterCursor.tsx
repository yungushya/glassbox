'use client';

import { usePosterCursor } from '@/hooks/usePosterCursor';

export const PosterCursor = () => {
  const { ref, isEnabled } = usePosterCursor();

  if (!isEnabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden='true'
      data-poster-cursor=''
      data-on='false'
      data-hot='false'
      className='pointer-events-none fixed top-0 left-0 z-(--z-cursor) -mt-4.5 -ml-4.5 size-9 rounded-full bg-cursor opacity-0 mix-blend-difference transition-[opacity,scale] duration-(--duration-base) ease-spring will-change-[translate,scale] data-[hot=true]:scale-[1.9] data-[on=true]:opacity-100'
    />
  );
};
