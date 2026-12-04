'use client';

import Link from 'next/link';

import type { ReactNode } from 'react';

import { useIntl, useLocalePath } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { Typography } from '@/components/ui';

import { Header } from './Header';
import { LanguageSwitch } from './LanguageSwitch';
import { SiteNav } from './SiteNav';
import { ThemeToggle } from './ThemeToggle';

interface ISiteHeaderProps {
  actions?: ReactNode;
}

export const SiteHeader = ({ actions }: ISiteHeaderProps) => {
  const { t } = useIntl();
  const localize = useLocalePath();

  return (
    <Header>
      <Link
        href={localize(ROUTES.home)}
        aria-label={t('layout.brand')}
        className='inline-flex min-h-11 items-center rounded-pill text-text no-underline'
      >
        <Typography
          as='span'
          variant='h3'
        >
          {SITE_NAME}
        </Typography>
      </Link>

      <div className='flex items-center gap-2'>
        <SiteNav
          label='nav.label'
          className='hidden md:block'
          hideSecondaryBelowLg
          listClassName='items-center'
        />

        <LanguageSwitch />

        <ThemeToggle />

        {actions}
      </div>
    </Header>
  );
};
