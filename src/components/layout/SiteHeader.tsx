'use client';

import { Menu, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { Link, useIntl } from '@/contexts/intl';

import { useSiteMenu } from '@/hooks/useSiteMenu';

import { HEADER_MENU_ID } from '@/constants/header';
import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { Header } from '@/components/layout/Header';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { SiteNav } from '@/components/layout/SiteNav';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Collapse, IconButton, Typography } from '@/components/ui';

interface ISiteHeaderProps {
  actions?: ReactNode;
}

export const SiteHeader = ({ actions }: ISiteHeaderProps) => {
  const { t } = useIntl();
  const { buttonRef, isOpen, isPanelOpen, close, toggle } = useSiteMenu();

  return (
    <Header>
      <Link
        href={ROUTES.home}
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
        <div className='lg:order-last'>{actions}</div>

        <IconButton
          ref={buttonRef}
          aria-label={t('layout.menu')}
          aria-expanded={isOpen}
          aria-controls={HEADER_MENU_ID}
          className='lg:hidden'
          onClick={toggle}
        >
          {isOpen ? (
            <X
              aria-hidden='true'
              className='size-5'
            />
          ) : (
            <Menu
              aria-hidden='true'
              className='size-5'
            />
          )}
        </IconButton>

        <Collapse
          id={HEADER_MENU_ID}
          isOpen={isPanelOpen}
          className='max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:border-b max-lg:border-border max-lg:bg-surface lg:contents'
          innerClassName='lg:contents'
        >
          <div className='max-lg:grid max-lg:gap-4 max-lg:px-(--gutter) max-lg:py-4 lg:contents'>
            <SiteNav
              label='nav.label'
              listClassName='max-lg:flex-col lg:items-center'
              onNavigate={close}
            />

            <div className='flex items-center gap-2 lg:contents'>
              <LanguageSwitch />

              <ThemeToggle />
            </div>
          </div>
        </Collapse>
      </div>
    </Header>
  );
};
