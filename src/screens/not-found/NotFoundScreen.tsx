import { IntlText } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';

import { RouteMain } from '@/components/layout';
import { ButtonLink, Typography } from '@/components/ui';

export const NotFoundScreen = () => (
  <RouteMain>
    <section className='flex flex-col items-start gap-6 pt-16 md:pt-24'>
      <Typography
        variant='eyebrow'
        aria-hidden='true'
      >
        <IntlText path='notFound.code' />
      </Typography>

      <Typography
        as='h1'
        variant='h1'
      >
        <IntlText path='notFound.title' />
      </Typography>

      <Typography variant='lead'>
        <IntlText path='notFound.lead' />
      </Typography>

      <div className='flex flex-wrap gap-4 pb-2'>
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
    </section>
  </RouteMain>
);
