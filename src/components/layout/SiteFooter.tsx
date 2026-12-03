'use client';

import { IntlText } from '@/contexts/intl';

import { SITE_NAME } from '@/constants/site';

import { AUTHOR } from '@/data/author';

import { TextLink, Typography } from '@/components/ui';

import { Container } from './Container';
import { SiteNav } from './SiteNav';

export const SiteFooter = () => (
  <Container
    as='footer'
    className='mt-16 border-t border-border bg-surface py-10'
    innerClassName='grid gap-8 md:grid-cols-[1fr_auto] md:items-end'
  >
    <div className='grid gap-3'>
      <Typography
        as='p'
        variant='h3'
      >
        {SITE_NAME}
      </Typography>
      <Typography
        variant='body'
        tone='muted'
      >
        <IntlText path='layout.footerAbout' />
      </Typography>
      <Typography variant='body'>
        <TextLink href={AUTHOR.repositoryUrl}>
          <IntlText path='layout.repository' />
        </TextLink>
      </Typography>
    </div>
    <SiteNav
      label='nav.footerLabel'
      listClassName='flex-wrap'
    />
  </Container>
);
