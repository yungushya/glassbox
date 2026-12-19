'use client';

import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import {
  SegmentedGroup,
  SegmentedItemContent,
  segmentedItemVariants
} from '@/components/ui/SegmentedParts';

interface ISegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
}

interface ISegmentedControlProps<T extends string> extends Omit<
  ComponentProps<'div'>,
  'onChange'
> {
  options: readonly ISegmentedOption<T>[];
  value: T | undefined;
  onChange: (value: T, element: HTMLButtonElement) => void;
}

export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  className,
  ...props
}: ISegmentedControlProps<T>) => (
  <SegmentedGroup>
    <div
      role='group'
      className={cn('inline-flex flex-wrap gap-2', className)}
      {...props}
    >
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type='button'
            aria-pressed={isActive}
            className={segmentedItemVariants({ isActive })}
            onClick={(event) => {
              onChange(option.value, event.currentTarget);
            }}
          >
            <SegmentedItemContent isActive={isActive}>
              {option.label}
            </SegmentedItemContent>
          </button>
        );
      })}
    </div>
  </SegmentedGroup>
);
