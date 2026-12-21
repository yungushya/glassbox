import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { SLAB_BODY } from '@/constants/poster';
import { ROUTES } from '@/constants/routes';

import { DecorTexture } from '@/components/decor';
import { BleedMain, PosterSlab } from '@/components/layout';
import { ButtonLink, Typography } from '@/components/ui';

export const NotFoundScreen = () => (
  <BleedMain>
    <PosterSlab
      id='not-found'
      surface='cobalt'
      className='min-h-[calc(100svh-var(--header-height))] content-center'
    >
      <DecorTexture
        preset='ripple'
        low='cobalt'
        high='ink'
      />

      <div className={cn(SLAB_BODY, 'grid justify-items-start gap-6')}>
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

        <div className='flex flex-wrap gap-4 pt-2'>
          <ButtonLink
            href='/'
            variant='primary'
          >
            <IntlText path='notFound.home' />
          </ButtonLink>

          <ButtonLink
            href={ROUTES.orders}
            variant='secondary'
          >
            <IntlText path='notFound.orders' />
          </ButtonLink>
        </div>
      </div>
    </PosterSlab>
  </BleedMain>
);
