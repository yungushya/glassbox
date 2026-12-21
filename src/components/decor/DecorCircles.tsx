'use client';

import { DECOR_CIRCLES } from '@/constants/decor';

import { useDecorCircles } from '@/components/decor/hooks/useDecorCircles';

export const DecorCircles = () => {
  const { containerRef, nodesRef, border } = useDecorCircles();

  return (
    <div
      ref={containerRef}
      aria-hidden='true'
      data-decor='circles'
      data-xray-ignore=''
      className='pointer-events-none absolute inset-0 -z-10 overflow-hidden'
    >
      {DECOR_CIRCLES.map((circle, index) => (
        <div
          key={circle.id}
          ref={(node) => {
            nodesRef.current[index] = node;
          }}
          data-circle={circle.id}
          data-ring={circle.ring ? 'true' : 'false'}
          className='absolute top-0 left-0 rounded-full will-change-transform'
          style={
            circle.ring
              ? {
                  borderStyle: 'solid',
                  borderWidth: `${border}px`,
                  borderColor: circle.color
                }
              : {
                  borderStyle: 'solid',
                  borderWidth: `${border}px`,
                  borderColor: 'var(--palette-ink)',
                  backgroundColor: circle.color
                }
          }
        />
      ))}
    </div>
  );
};
