'use client';

import { ArrowRight } from 'lucide-react';

import { IntlText, Link, useIntl, usePathname } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { HOME_NAV_ITEM, NAV_ITEMS } from '@/constants/navigation';
import { ROUTES } from '@/constants/routes';

import { Typography } from '@/components/ui';

interface ISiteNavProps {
  label: TMessagePath;
  variant?: 'inline' | 'header';
  className?: string;
  listClassName?: string;
  onNavigate?: () => void;
}

export const SiteNav = ({
  label,
  variant = 'inline',
  className,
  listClassName,
  onNavigate
}: ISiteNavProps) => {
  const { t } = useIntl();
  const pathname = usePathname();
  const isHeader = variant === 'header';
  const items = isHeader ? [HOME_NAV_ITEM, ...NAV_ITEMS] : NAV_ITEMS;

  return (
    <nav
      aria-label={t(label)}
      className={className}
    >
      <ul
        className={cn(
          'm-0 flex list-none gap-1 p-0',
          isHeader &&
            'max-rail:grid max-rail:gap-0 max-rail:border-t-(length:--border-width-control) max-rail:border-border-strong',
          listClassName
        )}
      >
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(item.id === HOME_NAV_ITEM.id && 'rail:hidden')}
          >
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={
                pathname === item.href ||
                (item.href !== ROUTES.home &&
                  pathname.startsWith(`${item.href}/`))
                  ? 'page'
                  : undefined
              }
              className={cn(
                'group/nav inline-flex min-h-11 items-center rounded-pill text-text no-underline transition-colors duration-(--duration-fast) ease-base',
                isHeader
                  ? 'gap-3 max-rail:flex max-rail:w-full max-rail:justify-between max-rail:rounded-none max-rail:border-b-(length:--border-width-control) max-rail:border-border-strong max-rail:py-5 rail:grid rail:justify-items-center rail:gap-1'
                  : 'px-3 hover:text-accent-text aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4'
              )}
            >
              {isHeader && (
                <span className='grid size-11 place-items-center rounded-full frame-control border-text transition-pop group-hover/nav:scale-112 group-hover/nav:border-inverse group-hover/nav:bg-inverse group-hover/nav:text-on-inverse group-aria-[current=page]/nav:border-accent-fill group-aria-[current=page]/nav:bg-accent-fill group-aria-[current=page]/nav:text-on-accent-fill max-rail:hidden rail:border-(length:--border-width-rail)'>
                  <item.icon
                    aria-hidden='true'
                    className='size-5'
                  />
                </span>
              )}

              <Typography
                as='span'
                variant={isHeader ? 'caption' : 'label'}
                tone={isHeader ? 'text' : 'inherit'}
                className={cn(
                  isHeader &&
                    'text-body font-semibold max-rail:font-heading max-rail:text-h3 rail:text-caption'
                )}
              >
                <IntlText path={item.label} />
              </Typography>

              {isHeader && (
                <ArrowRight
                  aria-hidden='true'
                  className='size-6 shrink-0 rail:hidden'
                />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
