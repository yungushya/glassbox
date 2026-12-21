'use client';

import { useIntl } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import type { TTextEffect } from '@/constants/decor';

import { TextFx } from '@/components/decor/TextFx';
import { Typography } from '@/components/ui';

interface IFxHeadingProps {
  id?: string;
  path: TMessagePath;
  effect: TTextEffect;
  className?: string;
}

export const FxHeading = ({ id, path, effect, className }: IFxHeadingProps) => {
  const { t } = useIntl();
  const text = t(path);

  return (
    <Typography
      id={id}
      as='h2'
      variant='h2'
      aria-label={text}
      className={className}
    >
      <TextFx
        text={text}
        effect={effect}
      />
    </Typography>
  );
};
