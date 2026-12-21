import { IntlText } from '@/contexts/intl';

import { SLAB_BODY } from '@/constants/poster';

import { DecorCircles } from '@/components/decor';
import { BleedMain, PosterSlab } from '@/components/layout';
import { Typography } from '@/components/ui';

import { RunawayHome } from '@/screens/not-found/RunawayHome';

export const NotFoundScreen = () => (
  <BleedMain>
    <PosterSlab
      id='not-found'
      className='min-h-[calc(100svh-var(--header-height))] content-start lg:content-center'
    >
      <DecorCircles avoid='[data-decor-keepout]' />

      <div className={SLAB_BODY}>
        <div
          data-decor-keepout=''
          className='grid w-fit max-w-full justify-items-start gap-6 sm:max-w-208'
        >
          <Typography
            variant='display'
            aria-hidden='true'
            className='[font-weight:900] text-accent-text'
          >
            <IntlText path='notFound.code' />
          </Typography>

          <Typography
            id='not-found-title'
            as='h1'
            variant='h1'
            className='[font-weight:800]'
          >
            <IntlText path='notFound.title' />
          </Typography>

          <Typography
            variant='lead'
            className='max-w-[34rem]'
          >
            <IntlText path='notFound.lead' />
          </Typography>

          <div className='pt-2'>
            <RunawayHome />
          </div>
        </div>
      </div>
    </PosterSlab>
  </BleedMain>
);
