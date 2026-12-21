'use client';

import { cn } from '@/lib/cn';

import { ECHO } from '@/constants/decor';

import { useEchoTrail } from '@/modules/landing/hooks/useEchoTrail';

interface IHeroEchoProps {
  first: string;
  rest: string;
}

const STROKES = [
  '[-webkit-text-stroke-color:var(--color-accent-text)]',
  '[-webkit-text-stroke-color:var(--color-cursor)]',
  '[-webkit-text-stroke-color:var(--color-numeral)]'
] as const;

const GHOSTS = Array.from({ length: ECHO.count }, (_, index) => index);

export const HeroEcho = ({ first, rest }: IHeroEchoProps) => {
  const { layerRef } = useEchoTrail();

  return (
    <span
      ref={layerRef}
      aria-hidden='true'
      data-decor='echo'
      data-xray-ignore=''
      className='pointer-events-none absolute inset-0 -z-10 overflow-x-clip'
    >
      {GHOSTS.map((index) => (
        <span
          key={index}
          data-echo=''
          className={cn(
            'absolute inset-0 text-transparent opacity-0 will-change-transform [-webkit-text-stroke-width:2px]',
            STROKES[index % STROKES.length]
          )}
        >
          <span className='block'>{`${first} `}</span>

          <span className='block pl-[7vw]'>{rest}</span>
        </span>
      ))}
    </span>
  );
};
