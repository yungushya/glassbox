'use client';

import { usePathname } from 'next/navigation';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';
import { getAlternatePath } from '@/lib/localePath';

import { useUrlSearch } from '@/hooks/useUrlSearch';

import { buttonVariants, Typography } from '@/components/ui';

export const LanguageSwitch = () => {
  const { t } = useIntl();
  const pathname = usePathname();
  const search = useUrlSearch();
  const target = getAlternatePath(pathname, search);

  return (
    <a
      href={target.href}
      hrefLang={target.locale}
      onClick={(event) => {
        event.currentTarget.hash = window.location.hash;
      }}
      aria-label={t(
        target.locale === 'en'
          ? 'layout.language.switchToEn'
          : 'layout.language.switchToRu'
      )}
      className={cn(
        buttonVariants({ variant: 'secondary' }),
        'min-w-11 shrink-0 px-2 no-underline'
      )}
    >
      <Typography
        as='span'
        variant='label'
      >
        {t(`layout.language.short.${target.locale}`)}
      </Typography>
    </a>
  );
};
