'use client';

import Link from 'next/link';

import { routing, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { useLanguageLink } from '@/hooks/useLanguageLink';

import {
  buttonFaceVariants,
  buttonShellVariants,
  iconButtonClassName,
  iconButtonFaceClassName,
  Typography
} from '@/components/ui';

export const LanguageSwitch = () => {
  const { t, locale } = useIntl();
  const index = routing.locales.indexOf(locale);
  const target =
    routing.locales[(index + 1) % routing.locales.length] ??
    routing.defaultLocale;
  const { href, onClick } = useLanguageLink(target);

  return (
    <Link
      href={href}
      hrefLang={target}
      replace
      scroll={false}
      onClick={onClick}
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
