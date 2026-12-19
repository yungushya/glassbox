'use client';

import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { DEFAULT_LOCALE } from '@/constants/intl';

import { Typography } from '@/components/ui/Typography';

interface IJournalNoteProps {
  className?: string;
}

export const JournalNote = ({ className }: IJournalNoteProps) => {
  const { locale } = useIntl();

  if (locale === DEFAULT_LOCALE) return null;

  return (
    <Typography
      variant='caption'
      data-journal-note
      className={cn('max-w-(--measure)', className)}
    >
      <IntlText path='layout.journalNote' />
    </Typography>
  );
};
