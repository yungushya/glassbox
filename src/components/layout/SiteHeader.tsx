'use client';

import { Menu, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { Link, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { useSiteMenu } from '@/hooks/useSiteMenu';

import { HEADER_MENU_ID, MENU_SCRIM_ATTRIBUTE } from '@/constants/header';
import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { BrandMark } from '@/components/layout/BrandMark';
import { Header } from '@/components/layout/Header';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { SiteNav } from '@/components/layout/SiteNav';
import { Collapse, IconButton, Typography } from '@/components/ui';

interface ISiteHeaderProps {
  actions?: ReactNode;
}

export const SiteHeader = ({ actions }: ISiteHeaderProps) => {
  const { t } = useIntl();
  const { buttonRef, isOpen, isDesktop, isPanelOpen, close, toggle } =
    useSiteMenu();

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

        <button
          type='button'
          tabIndex={-1}
          aria-hidden='true'
          {...{ [MENU_SCRIM_ATTRIBUTE]: '' }}
          className={cn(
            'fixed inset-0 z-1 cursor-default bg-scrim transition-opacity duration-(--duration-base) ease-base rail:hidden',
            isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
          onClick={close}
        />

        <Collapse
          id={HEADER_MENU_ID}
          isOpen={isPanelOpen}
          role={isDesktop ? undefined : 'dialog'}
          aria-modal={isDesktop ? undefined : true}
          aria-label={isDesktop ? undefined : t('layout.menu')}
          className='max-rail:fixed max-rail:inset-y-0 max-rail:right-0 max-rail:z-2 max-rail:w-[min(86vw,22.5rem)] max-rail:grid-rows-[1fr] max-rail:border-l-(length:--border-width-control) max-rail:border-accent max-rail:bg-bg max-rail:transition-[translate,opacity,visibility] max-rail:data-[collapse=closed]:translate-x-full motion-reduce:max-rail:translate-x-0 rail:visible rail:contents'
          innerClassName='max-rail:overflow-y-auto rail:contents'
        >
          <div className='max-rail:grid max-rail:content-start max-rail:gap-5 max-rail:p-(--gutter) rail:contents'>
            <IconButton
              aria-label={t('layout.menuClose')}
              className='justify-self-end rail:hidden'
              onClick={close}
            >
              <X
                aria-hidden='true'
                className='size-5'
              />
            </IconButton>

            <SiteNav
              label='nav.label'
              variant='header'
              className='rail:order-2 rail:self-center'
              onNavigate={close}
            />

            <div className='flex items-center gap-2 rail:order-4 rail:flex-col'>
              <LanguageSwitch />
            </div>
          </div>
        </Collapse>
      </div>
    </Header>
  );
};
