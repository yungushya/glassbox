import { IntlText } from '@/contexts/intl';

import { SECTION_IDS } from '@/constants/navigation';

import { Section } from '@/components/layout';
import { ButtonLink, Typography } from '@/components/ui';

interface IHeroSectionProps {
  id: string;
  isActive: boolean;
}

export const HeroSection = ({ id, isActive }: IHeroSectionProps) => (
  <Section
    id={id}
    mark={1}
    title='landing.hero.title'
    titleVariant='h1'
    isActive={isActive}
    className='pt-16 md:pt-24'
  >
    <Typography variant='lead'>
      <IntlText path='landing.hero.lead' />
    </Typography>
    <div className='flex flex-wrap gap-4 pb-2'>
      <ButtonLink
        href={`#${SECTION_IDS.how}`}
        variant='primary'
      >
        <IntlText path='landing.hero.ctaHow' />
      </ButtonLink>
      <ButtonLink
        href={`#${SECTION_IDS.author}`}
        variant='secondary'
      >
        <IntlText path='landing.hero.ctaAuthor' />
      </ButtonLink>
    </div>
    <Typography
      variant='body'
      tone='muted'
      className='max-w-lead border-accent border-l-(--line) pl-4'
    >
      <IntlText path='landing.hero.status' />
    </Typography>
  </Section>
);
