import type { ReactNode } from 'react';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { MessagePath } from '@/types/intl';

import { SectionMark, Typography } from '@/components/ui';

interface IDesignSectionProps {
  id: string;
  mark: number;
  title: MessagePath;
  titleVariant?: 'h1' | 'h2';
  isActive: boolean;
  children: ReactNode;
  className?: string;
}

export const DesignSection = ({
  id,
  mark,
  title,
  titleVariant = 'h2',
  isActive,
  children,
  className
}: IDesignSectionProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className={cn('relative grid gap-8 py-12', className)}
  >
    <SectionMark
      isActive={isActive}
      className='absolute top-12 left-[calc(var(--line-x)-var(--indent)-var(--mark-size)/2)]'
    >
      {mark}
    </SectionMark>
    <Typography
      id={`${id}-title`}
      variant={titleVariant}
      data-reveal-target
    >
      <IntlText path={title} />
    </Typography>
    {children}
  </section>
);
