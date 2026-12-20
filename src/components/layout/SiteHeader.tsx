'use client';

import { Menu, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { Link, useIntl } from '@/contexts/intl';

import { useSiteMenu } from '@/hooks/useSiteMenu';

import { HEADER_MENU_ID } from '@/constants/header';
import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { BrandMark } from '@/components/layout/BrandMark';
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
        className='inline-flex min-h-11 items-center gap-3 rounded-pill text-text no-underline rail:order-1 rail:grid rail:justify-items-center rail:gap-4'
      >
        <BrandMark />

        <Typography
          as='span'
          variant='h3'
          tone='accent'
          className='rail:rotate-180 rail:[writing-mode:vertical-rl] rail-short:hidden'
        >
          {SITE_NAME}
        </Typography>
      </Link>

      <div className='flex items-center gap-2 rail:contents'>
        <div className='rail:order-3'>{actions}</div>

        <IconButton
          ref={buttonRef}
          aria-label={t('layout.menu')}
          aria-expanded={isOpen}
          aria-controls={HEADER_MENU_ID}
          className='rail:hidden'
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
          className='max-rail:absolute max-rail:inset-x-0 max-rail:top-[calc(100%+var(--border-width-control))] max-rail:border-b-(length:--border-width-control) max-rail:border-accent max-rail:bg-bg rail:visible rail:contents'
          innerClassName='rail:contents'
        >
          <div className='max-rail:grid max-rail:gap-5 max-rail:px-(--gutter) max-rail:py-5 rail:contents'>
            <SiteNav
              label='nav.label'
              variant='header'
              className='rail:order-2 rail:self-center'
              onNavigate={close}
            />

            <div className='flex items-center gap-2 rail:order-4 rail:flex-col'>
              <LanguageSwitch />

              <ThemeToggle />
            </div>
          </div>
        </Collapse>
      </div>
    </Header>
  );
};
