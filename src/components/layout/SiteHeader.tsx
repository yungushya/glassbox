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
  const { buttonRef, isOpen, isPanelOpen, isInstant, close, toggle } =
    useSiteMenu();

  return (
    <SiteMenuContext value={{ close }}>
      <Header>
        <Link
          href={ROUTES.home}
          aria-label={t('layout.brand')}
          className='inline-flex min-h-11 items-center gap-3 rounded-pill text-text no-underline rail:order-1 rail:grid rail:justify-items-center rail:gap-4'
        >
          <BrandMark className='max-rail:size-8' />

          <Typography
            as='span'
            variant='h3'
            tone='accent'
            className='max-rail:text-item rail:rotate-180 rail:[writing-mode:vertical-rl] rail-short:hidden'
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
            isCompact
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
            data-instant={isInstant}
            role={isOpen ? 'dialog' : undefined}
            aria-modal={isOpen ? true : undefined}
            aria-label={isOpen ? t('layout.menu') : undefined}
            className='group/menu data-[instant=true]:transition-none data-[instant=true]:delay-0 max-rail:fixed max-rail:inset-0 max-rail:z-2 max-rail:grid-rows-[1fr] max-rail:bg-accent max-rail:opacity-100 max-rail:transition-[clip-path,visibility] max-rail:duration-(--duration-menu) max-rail:ease-hard max-rail:data-[collapse=closed]:delay-(--duration-fast) max-rail:data-[collapse=closed]:clip-menu-closed max-rail:data-[collapse=open]:clip-menu-open motion-reduce:max-rail:transition-none rail:visible rail:contents'
            innerClassName='max-rail:group-data-[instant=true]/menu:transition-none max-rail:group-data-[instant=true]/menu:delay-0 max-rail:overflow-y-auto max-rail:bg-bg max-rail:transition-[clip-path] max-rail:duration-(--duration-menu) max-rail:ease-hard max-rail:group-data-[collapse=closed]/menu:clip-menu-closed max-rail:group-data-[collapse=open]/menu:clip-menu-open max-rail:group-data-[collapse=open]/menu:delay-(--duration-fast) motion-reduce:max-rail:transition-none rail:contents'
          >
            <div className='max-rail:grid max-rail:min-h-full max-rail:grid-rows-[auto_1fr_auto] max-rail:gap-6 max-rail:px-(--gutter) max-rail:pb-(--gutter) rail:contents max-rail:[&>*]:transition-[opacity,translate] max-rail:[&>*]:duration-(--duration-slow) max-rail:[&>*]:ease-base max-rail:group-data-[collapse=closed]/menu:[&>*]:translate-y-6 max-rail:group-data-[collapse=closed]/menu:[&>*]:opacity-0 max-rail:group-data-[instant=true]/menu:[&>*]:transition-none motion-reduce:max-rail:[&>*]:transition-none max-rail:group-data-[collapse=open]/menu:[&>:nth-child(1)]:delay-(--delay-menu-1) max-rail:group-data-[collapse=open]/menu:[&>:nth-child(2)]:delay-(--delay-menu-2) max-rail:group-data-[collapse=open]/menu:[&>:nth-child(3)]:delay-(--delay-menu-3)'>
              <div className='flex items-center justify-between gap-3 max-rail:h-(--header-height) rail:hidden'>
                <Link
                  href={ROUTES.home}
                  aria-label={t('layout.brand')}
                  onClick={close}
                  className='inline-flex min-h-11 items-center gap-3 rounded-pill text-text no-underline'
                >
                  <BrandMark className='max-rail:size-8' />

                  <Typography
                    as='span'
                    variant='h3'
                    tone='accent'
                    className='text-item'
                  >
                    {SITE_NAME}
                  </Typography>
                </Link>

                <IconButton
                  isCompact
                  data-menu-initial-focus=''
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
