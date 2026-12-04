'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { IntlText, useIntl, useLocalePath } from '@/contexts/intl';

import { cn } from '@/lib/cn';
import { stripLocale } from '@/lib/localePath';

import type { MessagePath } from '@/types/intl';

import { NAV_ITEMS } from '@/constants/navigation';

import { Typography } from '@/components/ui';

interface ISiteNavProps {
  label: MessagePath;
  className?: string;
  listClassName?: string;
  hideSecondaryBelowLg?: boolean;
}

export const SiteNav = ({
  label,
  className,
  listClassName,
  hideSecondaryBelowLg = false
}: ISiteNavProps) => {
  const { t } = useIntl();
  const pathname = stripLocale(usePathname());
  const localize = useLocalePath();

  return (
    <nav
      aria-label={t(label)}
      className={className}
    >
      <ul className={cn('m-0 flex list-none gap-1 p-0', listClassName)}>
        {NAV_ITEMS.map((item) => (
          <li
            key={item.id}
            className={cn(
              hideSecondaryBelowLg && 'isSecondary' in item && 'hidden lg:block'
            )}
          >
            <Link
              href={localize(item.href)}
              aria-current={
                pathname === item.href || pathname.startsWith(`${item.href}/`)
                  ? 'page'
                  : undefined
              }
              className='inline-flex min-h-11 items-center rounded-pill px-3 text-text no-underline transition-colors duration-(--duration-fast) ease-base hover:text-accent-text aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4'
            >
              <Typography
                as='span'
                variant='label'
              >
                <IntlText path={item.label} />
              </Typography>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
