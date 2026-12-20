'use client';

import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { SECTION_IDS } from '@/constants/navigation';

import { HeroSticker } from '@/modules/landing/components/HeroSticker';
import { PosterSlab } from '@/modules/landing/components/PosterSlab';
import { SLAB_BODY } from '@/modules/landing/constants/poster';
import { useScrollWeight } from '@/modules/landing/hooks/useScrollWeight';

import { Typography } from '@/components/ui';

interface IHeroSectionProps {
  id: string;
  isActive: boolean;
}

const splitTitle = (title: string) => {
  const match = /^(\S*?[\s-])(.+)$/.exec(title);

  return match ? [match[1]?.trimEnd() ?? title, match[2] ?? ''] : [title, ''];
};

export const HeroSection = ({ id, isActive }: IHeroSectionProps) => {
  const { t } = useIntl();
  const titleRef = useScrollWeight();
  const [first, rest] = splitTitle(t('landing.hero.title'));

  return (
    <PosterSlab
      id={id}
      mark={1}
      surface='cobalt'
      isActive={isActive}
      isMarkAtTop
      className='min-h-[min(92vh,820px)] content-end pt-[clamp(5rem,9vw,7rem)]'
      heading={
        <Typography
          ref={titleRef}
          id={`${id}-title`}
          as='h1'
          variant='display'
        >
          <span className='block'>{`${first} `}</span>

          <span className='block pl-[7vw] text-accent-text'>{rest}</span>
        </Typography>
      }
    >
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
