'use client';

import { IntlText, Link, useIntl } from '@/contexts/intl';

import { SECTION_IDS } from '@/constants/navigation';

import { STICKER_PATH_ID } from '@/modules/landing/constants/poster';

import { Typography } from '@/components/ui';

const CIRCLE_LENGTH = 508;

export const HeroSticker = () => {
  const { t } = useIntl();
  const word = t('landing.hero.title');

  return (
    <Link
      href={`#${SECTION_IDS.how}`}
      data-magnet=''
      className='group/sticker relative z-10 grid size-(--sticker-size) shrink-0 justify-self-start rounded-full no-underline md:absolute md:top-[clamp(2rem,8vw,6rem)] md:right-[clamp(1.25rem,7vw,8rem)] md:justify-self-auto'
    >
      <span
        data-magnet-layer=''
        className='pointer-events-none relative grid size-full place-items-center rounded-full bg-accent-fill text-on-accent-fill transition-pop group-hover/sticker:-translate-x-0.5 group-hover/sticker:-translate-y-0.5 group-hover/sticker:bg-inverse group-hover/sticker:text-on-inverse group-hover/sticker:shadow-hard-echo'
      >
        <svg
          aria-hidden='true'
          viewBox='0 0 200 200'
          className='absolute inset-0 size-full overflow-visible'
        >
          <defs>
            <path
              id={STICKER_PATH_ID}
              d='M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0'
            />
          </defs>

          <g className='origin-center animate-spin-slow [transform-box:view-box]'>
            <text
              textLength={CIRCLE_LENGTH}
              lengthAdjust='spacing'
              className='fill-current font-heading text-[12.5px] font-semibold'
            >
              <textPath href={`#${STICKER_PATH_ID}`}>
                {`${word} ${word} ${word} `}
              </textPath>
            </text>
          </g>
        </svg>

        <Typography
          as='span'
          variant='label'
          className='relative max-w-24 text-center font-heading text-button leading-tight font-bold'
        >
          <IntlText path='landing.hero.ctaHow' />
        </Typography>
      </span>
    </Link>
  );
};
