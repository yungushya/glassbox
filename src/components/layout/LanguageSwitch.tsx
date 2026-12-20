'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { getPathname, routing, useIntl, usePathname } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { useUrlSearch } from '@/hooks/useUrlSearch';

import {
  buttonFaceVariants,
  buttonShellVariants,
  iconButtonClassName,
  iconButtonFaceClassName,
  Typography
} from '@/components/ui';

export const LanguageSwitch = () => {
  const { t, locale } = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const search = useUrlSearch();
  const index = routing.locales.indexOf(locale);
  const target =
    routing.locales[(index + 1) % routing.locales.length] ??
    routing.defaultLocale;
  const href = `${getPathname({ href: pathname, locale: target })}${search}`;

  return (
    <Link
      href={href}
      hrefLang={target}
      replace
      scroll={false}
      onClick={(event) => {
        event.preventDefault();
        router.replace(`${href}${window.location.hash}`, { scroll: false });
      }}
      aria-label={t(`layout.language.switchTo.${target}`)}
      className={cn(buttonShellVariants(), iconButtonClassName, 'no-underline')}
    >
      <span
        data-button-face=''
        className={cn(
          buttonFaceVariants({ variant: 'secondary' }),
          iconButtonFaceClassName,
          'overflow-hidden rounded-full'
        )}
      >
        <Typography
          as='span'
          variant='label'
          className='text-caption leading-none tracking-wide'
        >
          {t(`layout.language.short.${target}`)}
        </Typography>
      </span>
    </Link>
  );
};
