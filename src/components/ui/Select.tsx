'use client';

import { useId } from 'react';

import { Check, ChevronDown } from 'lucide-react';
import type { MouseEvent, Ref } from 'react';

import { cn } from '@/lib/cn';

import { type ISelectOption, useSelect } from '@/hooks/useSelect';

import { fieldControlClassName } from './fieldControl';
import { Typography } from './Typography';

interface ISelectProps {
  id: string;
  options: readonly ISelectOption[];
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  ref?: Ref<HTMLButtonElement>;
  name?: string;
  disabled?: boolean;
  className?: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

export const Select = ({
  id,
  options,
  value,
  placeholder,
  onChange,
  onBlur,
  ref,
  name,
  disabled,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy
}: ISelectProps) => {
  const listId = useId();
  const {
    isOpen,
    activeIndex,
    selectedIndex,
    rootRef,
    onToggle,
    onSelect,
    onKeyDown,
    onTriggerBlur,
    onHover
  } = useSelect({ options, value, onChange, onBlur });

  const onListClick = (event: MouseEvent<HTMLUListElement>) => {
    const item =
      event.target instanceof Element
        ? event.target.closest('[role="option"]')
        : null;
    const index = Number(item?.getAttribute('data-index'));

    if (item && Number.isInteger(index)) onSelect(index);
  };
  const selected = options[selectedIndex];
  const optionId = (index: number) => `${listId}-option-${index}`;

  return (
    <div
      ref={rootRef}
      className={cn('relative grid', className)}
    >
      <button
        ref={ref}
        id={id}
        name={name}
        type='button'
        role='combobox'
        aria-haspopup='listbox'
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={
          isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined
        }
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        disabled={disabled}
        onClick={onToggle}
        onKeyDown={onKeyDown}
        onBlur={onTriggerBlur}
        className={cn(
          fieldControlClassName,
          'flex cursor-pointer items-center justify-between gap-3 pr-3 text-left aria-expanded:border-accent',
          !selected && 'text-muted'
        )}
      >
        <span className='min-w-0 truncate'>
          {selected ? selected.label : placeholder}
        </span>

        <ChevronDown
          aria-hidden='true'
          className={cn(
            'size-5 shrink-0 text-muted transition-swap',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <div
        inert={!isOpen}
        data-collapse={isOpen ? 'open' : 'closed'}
        className={cn(
          'absolute top-full right-0 left-0 z-(--z-popover) grid pt-2 transition-[grid-template-rows,opacity,visibility] duration-(--duration-base) ease-base',
          isOpen
            ? '[visibility:inherit] grid-rows-[1fr] opacity-100'
            : 'invisible grid-rows-[0fr] opacity-0'
        )}
      >
        <div className='min-h-0 overflow-hidden rounded-sm'>
          <ul
            id={listId}
            role='listbox'
            aria-labelledby={id}
            onMouseDown={(event) => event.preventDefault()}
            onMouseUp={onListClick}
            className='m-0 grid list-none gap-1 rounded-sm border border-border-strong bg-raised p-1 shadow-hard'
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                id={optionId(index)}
                role='option'
                aria-selected={index === selectedIndex}
                data-index={index}
                onMouseEnter={() => onHover(index)}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-sm px-3 transition-swap',
                  index === activeIndex && 'bg-surface text-accent-text'
                )}
              >
                <Typography
                  as='span'
                  variant='body'
                  tone='inherit'
                  className='min-w-0'
                >
                  {option.label}
                </Typography>

                {index === selectedIndex && (
                  <Check
                    aria-hidden='true'
                    className='size-4 shrink-0'
                  />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
