'use client';

import { useId, useState } from 'react';

import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { Collapse } from '@/components/ui/Collapse';

type TAccordionProps = ComponentPropsWithoutRef<'div'>;

export const Accordion = ({ className, ...props }: TAccordionProps) => (
  <div
    className={cn('grid gap-3', className)}
    {...props}
  />
);

interface IAccordionItemProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

export const AccordionItem = ({
  summary,
  children,
  defaultOpen = false,
  className,
  ...props
}: IAccordionItemProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const triggerId = useId();
  const panelId = useId();

  return (
    <div
      data-open={isOpen}
      className={cn(
        'group/accordion rounded-md frame-card border-border bg-surface transition-swap data-[open=true]:border-accent data-[open=true]:bg-raised data-[open=true]:shadow-edge',
        className
      )}
      {...props}
    >
      <button
        id={triggerId}
        type='button'
        aria-expanded={isOpen}
        aria-controls={panelId}
        className='flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md px-5 py-3 text-left'
        onClick={() => setIsOpen((value) => !value)}
      >
        <span className='min-w-0'>{summary}</span>

        <ChevronDown
          aria-hidden='true'
          className='size-5 shrink-0 transition-[rotate] duration-(--duration-base) ease-base group-data-[open=true]/accordion:rotate-180'
        />
      </button>

      <Collapse
        id={panelId}
        role='region'
        aria-labelledby={triggerId}
        isOpen={isOpen}
      >
        {children}
      </Collapse>
    </div>
  );
};
