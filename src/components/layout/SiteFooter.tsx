'use client';

import { Link, useIntl } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { BrandMark } from '@/components/layout/BrandMark';
import { Container } from '@/components/layout/Container';
import { SiteNav } from '@/components/layout/SiteNav';
import { Typography } from '@/components/ui';

export const SiteFooter = () => {
  const { t } = useIntl();

  return (
    <Container
      as='footer'
      className='border-t-(length:--border-width-control) border-accent bg-bg px-(--pad) py-5'
      innerClassName='flex flex-wrap items-center justify-between gap-x-8 gap-y-3 max-w-(--poster-max)'
    >
      <Link
        href={ROUTES.home}
        aria-label={t('layout.brand')}
        className='inline-flex min-h-11 items-center gap-3 rounded-pill text-text no-underline'
      >
        <BrandMark className='size-9' />

        <Typography
          as='span'
          variant='h3'
        >
          {SITE_NAME}
        </Typography>
      </Link>

      <SiteNav
        label='nav.footerLabel'
        className='-mr-3'
        listClassName='flex-wrap'
      />
    </Container>
  );
};
