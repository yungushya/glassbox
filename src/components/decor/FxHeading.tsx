'use client';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { TextFx } from '@/components/decor/TextFx';
import { Typography } from '@/components/ui';

interface IFxHeadingProps {
  id?: string;
  path: TMessagePath;
  className?: string;
}

export const FxHeading = ({ id, path, className }: IFxHeadingProps) => {
  const { t } = useIntl();
  const text = t(path);

  return (
    <Typography
      id={id}
      as='h2'
      variant='h2'
      aria-label={text}
      className={cn('font-extrabold', className)}
    >
      <TextFx text={text} />
    </Typography>
  );
};
