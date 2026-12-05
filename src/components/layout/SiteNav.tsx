'use client';

import { IntlText, Link, useIntl, usePathname } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { NAV_ITEMS } from '@/constants/navigation';

import { Typography } from '@/components/ui';

interface ISiteNavProps {
  label: TMessagePath;
  className?: string;
  listClassName?: string;
  onNavigate?: () => void;
}

export const SiteNav = ({
  label,
  className,
  listClassName,
  onNavigate
}: ISiteNavProps) => {
  const { t } = useIntl();
  const pathname = usePathname();

  return (
    <nav
      aria-label={t(label)}
      className={className}
    >
      <ul className={cn('m-0 flex list-none gap-1 p-0', listClassName)}>
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              onClick={onNavigate}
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
