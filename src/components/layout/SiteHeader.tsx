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
import { LanguagePills } from '@/components/layout/LanguagePills';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { SiteMenuContext } from '@/components/layout/SiteMenuContext';
import { SiteNav } from '@/components/layout/SiteNav';
import { Collapse, IconButton, Typography } from '@/components/ui';

interface ISiteHeaderProps {
  actions?: ReactNode;
  menuActions?: ReactNode;
}

export const SiteHeader = ({ actions, menuActions }: ISiteHeaderProps) => {
  const { t } = useIntl();
  const { buttonRef, isOpen, isPanelOpen, close, toggle } = useSiteMenu();

  return (
    <SiteMenuContext value={{ close }}>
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
            role={isOpen ? 'dialog' : undefined}
            aria-modal={isOpen ? true : undefined}
            aria-label={isOpen ? t('layout.menu') : undefined}
            className='max-rail:fixed max-rail:inset-y-0 max-rail:right-0 max-rail:z-2 max-rail:w-[min(86vw,22.5rem)] max-rail:grid-rows-[1fr] max-rail:border-l-(length:--border-width-control) max-rail:border-accent max-rail:bg-bg max-rail:transition-[translate,opacity,visibility] max-rail:data-[collapse=closed]:translate-x-full motion-reduce:max-rail:translate-x-0 rail:visible rail:contents'
            innerClassName='max-rail:overflow-y-auto rail:contents'
          >
            <div className='max-rail:grid max-rail:min-h-full max-rail:grid-rows-[auto_1fr_auto] max-rail:gap-6 max-rail:p-(--gutter) rail:contents'>
              <div className='flex items-center justify-between gap-3 rail:hidden'>
                <div className='flex items-center gap-3'>
                  <BrandMark />

                  <Typography
                    as='span'
                    variant='h3'
                    tone='accent'
                  >
                    {SITE_NAME}
                  </Typography>
                </div>

                <IconButton
                  aria-label={t('layout.menuClose')}
                  onClick={close}
                >
                  <X
                    aria-hidden='true'
                    className='size-5'
                  />
                </IconButton>
              </div>

              <SiteNav
                label='nav.label'
                variant='header'
                className='rail:order-2 rail:self-center'
                onNavigate={close}
              />

              <div className='grid gap-3 rail:order-4 rail:flex rail:flex-col rail:items-center'>
                <div className='rail:hidden'>{menuActions}</div>

                <LanguagePills />

                <div className='max-rail:hidden'>
                  <LanguageSwitch />
                </div>
              </div>
            </div>
          </Collapse>
        </div>
      </Header>
    </SiteMenuContext>
  );
};
