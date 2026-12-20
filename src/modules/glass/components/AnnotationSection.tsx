'use client';

import { createContext, useContext, useId, useState } from 'react';

import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { DURATION_MS } from '@/constants/motion';

import { Collapse, Typography } from '@/components/ui';

export const AnnotationTitleContext = createContext<string | undefined>(
  undefined
);

interface IAnnotationSectionProps {
  number: number;
  term: ReactNode;
  children: ReactNode;
}

export const AnnotationSection = ({
  number,
  term,
  children
}: IAnnotationSectionProps) => {
  const cardTitleId = useContext(AnnotationTitleContext);
  const triggerId = useId();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li
      data-open={isOpen}
      style={{ animationDelay: `${(number - 1) * DURATION_MS.step}ms` }}
      className='border-t-(length:--border-width-card) border-border-strong group-data-pending/annotation:animate-none motion-safe:animate-row'
    >
      <h3 className='m-0'>
        <button
          id={triggerId}
          type='button'
          aria-expanded={isOpen}
          aria-controls={panelId}
          className='group/section flex min-h-11 w-full cursor-pointer items-center gap-4 py-3 text-left'
          onClick={() => setIsOpen((value) => !value)}
        >
          <Typography
            as='span'
            variant='caption'
            aria-hidden='true'
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-pill font-heading font-semibold text-bg transition-pop motion-safe:group-hover/section:scale-120 motion-safe:group-hover/section:-rotate-12',
              isOpen ? 'bg-accent' : 'bg-inverse'
            )}
          >
            {number}
          </Typography>

          <Typography
            as='span'
            variant='caption'
            tone='text'
            className='font-heading font-semibold'
          >
            {term}
          </Typography>
        </button>
      </h3>

      <Collapse
        id={panelId}
        role='region'
        aria-labelledby={
          cardTitleId ? `${triggerId} ${cardTitleId}` : triggerId
        }
        isOpen={isOpen}
      >
        <div className='grid justify-items-start gap-2 pb-4 pl-12'>
          {children}
        </div>
      </Collapse>
    </li>
  );
};
