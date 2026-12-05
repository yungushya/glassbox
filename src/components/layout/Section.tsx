import type { ReactNode } from 'react';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { SectionMark, Typography } from '@/components/ui';

type TTitleVariant = 'h1' | 'h2';

interface ISectionProps {
  id: string;
  mark: number;
  title: TMessagePath;
  titleVariant?: TTitleVariant;
  isActive: boolean;
  children: ReactNode;
  className?: string;
}

const TITLE_SIZE = {
  h1: 'text-h1',
  h2: 'text-h2'
} as const satisfies Record<TTitleVariant, string>;

export const Section = ({
  id,
  mark,
  title,
  titleVariant = 'h2',
  isActive,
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
      <div
        data-xray-ignore
        className='pointer-events-none absolute top-0 left-[calc(var(--line-x)-var(--indent)-var(--mark-size)/2)] flex h-[1lh] items-center max-md:hidden'
      >
        <SectionMark isActive={isActive}>{mark}</SectionMark>
      </div>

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
