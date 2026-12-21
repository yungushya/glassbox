'use client';

import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { SLAB_BODY } from '@/constants/poster';

import { HeroEcho } from '@/modules/landing/components/HeroEcho';
import { HeroSticker } from '@/modules/landing/components/HeroSticker';
import { useScrollWeight } from '@/modules/landing/hooks/useScrollWeight';

import { DecorDotGrid } from '@/components/decor';
import { PosterSlab } from '@/components/layout';
import { Typography } from '@/components/ui';

interface IHeroSectionProps {
  id: string;
}

const splitTitle = (title: string) => {
  const match = /^(\S*?[\s-])(.+)$/.exec(title);

  return match ? [match[1]?.trimEnd() ?? title, match[2] ?? ''] : [title, ''];
};

export const HeroSection = ({ id }: IHeroSectionProps) => {
  const { t } = useIntl();
  const titleRef = useScrollWeight();
  const [first = '', rest = ''] = splitTitle(t('landing.hero.title'));

  return (
    <PosterSlab
      id={id}
      surface='cobalt'
      className='min-h-[min(92vh,820px)] content-end pt-[clamp(5rem,9vw,7rem)]'
      heading={
        <Typography
          ref={titleRef}
          id={`${id}-title`}
          as='h1'
          variant='display'
          className='relative'
        >
          <HeroEcho
            first={first}
            rest={rest}
          />

          <span className='block'>{`${first} `}</span>

          <span className='block pl-[7vw] text-accent-text'>{rest}</span>
        </Typography>
      }
    >
      <DecorDotGrid />

      <div className={cn(SLAB_BODY, 'grid gap-8')}>
        <Typography
          variant='lead'
          className='max-w-[30rem] text-[1.4rem] leading-[1.3]'
        >
          <IntlText path='landing.hero.lead' />
        </Typography>

        <HeroSticker />
      </div>
    </PosterSlab>
  );
};
