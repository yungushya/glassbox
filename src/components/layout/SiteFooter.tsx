import { SITE_NAME } from '@/constants/site';

import { Typography } from '@/components/ui';

import { Container } from './Container';
import { SiteNav } from './SiteNav';

export const SiteFooter = () => (
  <Container
    as='footer'
    className='border-t border-border bg-surface py-10'
    innerClassName='grid gap-8 md:grid-cols-[1fr_auto] md:items-center'
  >
    <Typography
      as='p'
      variant='h3'
    >
      {SITE_NAME}
    </Typography>

    <SiteNav
      label='nav.footerLabel'
      listClassName='flex-wrap'
    />
  </Container>
);
