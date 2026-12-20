import { IntlText } from '@/contexts/intl';

import { SITE_NAME } from '@/constants/site';

import { Typography } from '@/components/ui';

const COPIES = [0, 1] as const;
const REPEATS = [0, 1] as const;

export const Marquee = () => (
  <div
    aria-hidden='true'
    data-marquee=''
    data-surface='dark'
    className='group/marquee overflow-hidden border-y-(length:--border-width-control) border-accent bg-bg text-accent-text'
  >
    <div className='flex w-max animate-run group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused]'>
      {COPIES.map((copy) => (
        <ul
          key={copy}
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

const MarqueeWord = ({ children }: { children: React.ReactNode }) => (
  <Typography
    as='span'
    variant='marquee'
    className='flex items-center py-4 whitespace-nowrap after:mx-7 after:size-[0.55em] after:rounded-full after:bg-mark-band after:content-[""]'
  >
    {children}
  </Typography>
);
