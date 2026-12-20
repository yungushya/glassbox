import { SITE_NAME } from '@/constants/site';

import { Container } from '@/components/layout/Container';
import { SiteNav } from '@/components/layout/SiteNav';
import { Typography } from '@/components/ui';

export const SiteFooter = () => (
  <Container
    as='footer'
    className='border-t-(length:--border-width-control) border-accent bg-bg py-10'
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
