'use client';

import Link from 'next/link';

import { routing, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { useLanguageLink } from '@/hooks/useLanguageLink';

import type { TLocale } from '@/types/intl';

import {
  buttonFaceVariants,
  buttonShellVariants,
  Typography
} from '@/components/ui';

interface ILanguagePillProps {
  target: TLocale;
  isCurrent: boolean;
}

const LanguagePill = ({ target, isCurrent }: ILanguagePillProps) => {
  const { t } = useIntl();
  const { href, onClick } = useLanguageLink(target);
  const label = (
    <Typography
      as='span'
      variant='label'
      tone='inherit'
      className='font-heading text-button tracking-wide'
    >
      {t(`layout.language.short.${target}`)}
    </Typography>
  );

  if (isCurrent) {
    return (
      <span
        aria-current='true'
        className={cn(buttonShellVariants({ size: 'compact' }))}
      >
        <span
          data-button-face=''
          className={cn(buttonFaceVariants({ variant: 'primary' }))}
        >
          {label}
        </span>
      </span>
    );
  }

  return (
    <Link
      href={href}
      hrefLang={target}
      replace
      scroll={false}
      onClick={onClick}
      aria-label={t(`layout.language.switchTo.${target}`)}
      className={cn(
        buttonShellVariants({ variant: 'secondary', size: 'compact' }),
        'no-underline'
      )}
    >
      <span
        data-button-face=''
        className={cn(buttonFaceVariants({ variant: 'secondary' }))}
      >
        {label}
      </span>
    </Link>
  );
};

export const LanguagePills = () => {
  const { locale } = useIntl();

  return (
    <div
      data-language-pills=''
      className='grid grid-cols-2 gap-2 rail:hidden'
    >
      {routing.locales.map((target) => (
        <LanguagePill
          key={target}
          target={target}
          isCurrent={target === locale}
        />
      ))}
    </div>
  );
};
