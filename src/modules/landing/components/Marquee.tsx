'use client';

import { IntlText } from '@/contexts/intl';

import { SITE_NAME } from '@/constants/site';

import { useScrollMarquee } from '@/modules/landing/hooks/useScrollMarquee';

import { Typography } from '@/components/ui';

const COPIES = [0, 1] as const;
const REPEATS = [0, 1] as const;

export const Marquee = () => {
  const { rootRef, trackRef, copyRef, paused } = useScrollMarquee();

  return (
    <div
      ref={rootRef}
      aria-hidden='true'
      data-marquee=''
      data-state={paused ? 'paused' : 'running'}
      className='overflow-hidden border-y-(length:--border-width-control) border-accent bg-bg text-accent-text'
    >
      <div
        ref={trackRef}
        className='flex w-max will-change-transform'
      >
        {COPIES.map((copy) => (
          <ul
            key={copy}
            ref={copy === 0 ? copyRef : undefined}
            className='m-0 flex flex-none list-none p-0'
          >
            {REPEATS.map((repeat) => (
              <li
                key={repeat}
                className='contents'
              >
                <MarqueeWord>
                  <IntlText path='landing.hero.title' />
                </MarqueeWord>

                <MarqueeWord>
                  <IntlText path='glass.switch.label' />
                </MarqueeWord>

                <MarqueeWord>{SITE_NAME}</MarqueeWord>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
};

const MarqueeWord = ({ children }: { children: React.ReactNode }) => (
  <Typography
    as='span'
    variant='marquee'
    className='flex items-center py-4 whitespace-nowrap after:mx-7 after:size-[0.55em] after:rounded-full after:bg-mark-band after:content-[""]'
  >
    {children}
  </Typography>
);
