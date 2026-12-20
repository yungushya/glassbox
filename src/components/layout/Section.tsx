import type { ReactNode } from 'react';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { Typography } from '@/components/ui';

type TTitleVariant = 'h1' | 'h2';

interface ISectionProps {
  id: string;
  title: TMessagePath;
  titleVariant?: TTitleVariant;
  children: ReactNode;
  className?: string;
}

const TITLE_SIZE = {
  h1: 'text-h1',
  h2: 'text-h2'
} as const satisfies Record<TTitleVariant, string>;

export const Section = ({
  id,
  title,
  titleVariant = 'h2',
  children,
  className
}: ISectionProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className={cn('relative grid gap-8 py-12', className)}
  >
    <div
      data-reveal-target
      className={cn('relative', TITLE_SIZE[titleVariant])}
    >
      <Typography
        id={`${id}-title`}
        variant={titleVariant}
      >
        <IntlText path={title} />
      </Typography>
    </div>

    {children}
  </section>
);
