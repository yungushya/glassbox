'use client';

import { useEffect, useId, useRef, useSyncExternalStore } from 'react';

import { Check, ChevronDown } from 'lucide-react';
import type { MouseEvent, Ref } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/cn';

import { type ISelectOption, useSelect } from '@/hooks/useSelect';
import { useSelectFloating } from '@/hooks/useSelectFloating';

import { fieldControlClassName } from '@/components/ui/fieldControl';
import { Typography } from '@/components/ui/Typography';

const subscribe = () => () => undefined;

const getContainer = () =>
  document.querySelector<HTMLElement>('main') ?? document.body;

const getServerContainer = () => null;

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
  const listRef = useRef<HTMLUListElement>(null);
  const {
    isOpen,
    activeIndex,
    selectedIndex,
    onToggle,
    onSelect,
    onKeyDown,
    onTriggerBlur,
    onHover
  } = useSelect({ options, value, onChange, onBlur });
  const { setReference, setFloating, floatingStyles, side } =
    useSelectFloating(isOpen);
  const container = useSyncExternalStore(
    subscribe,
    getContainer,
    getServerContainer
  );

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

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;

    const listElement = listRef.current;
    const item = document.getElementById(`${listId}-option-${activeIndex}`);

    if (!listElement || !item) return;

    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;

    if (top < listElement.scrollTop) listElement.scrollTop = top;
    else if (bottom > listElement.scrollTop + listElement.clientHeight) {
      listElement.scrollTop = bottom - listElement.clientHeight;
    }
  }, [isOpen, activeIndex, listId]);

  const list = (
    <div
      ref={setFloating}
      style={floatingStyles}
      inert={!isOpen}
      data-side={side}
      data-collapse={isOpen ? 'open' : 'closed'}
      className={cn(
        'z-(--z-popover) flex flex-col rounded-md transition-[opacity,translate,visibility] duration-(--duration-base) ease-base',
        isOpen
          ? 'translate-y-0 opacity-100'
          : 'invisible opacity-0 data-[side=bottom]:-translate-y-2 data-[side=top]:translate-y-2'
      )}
    >
      <ul
        ref={listRef}
        id={listId}
        role='listbox'
        data-surface='paper'
        aria-labelledby={id}
        onMouseDown={(event) => event.preventDefault()}
        onMouseUp={onListClick}
        className='relative m-0 grid min-h-0 list-none gap-1 overflow-y-auto overscroll-contain rounded-md frame-card border-border-strong bg-raised p-1.5 text-text shadow-hard-echo'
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
              'flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-sm px-3 transition-swap',
              index === activeIndex && 'bg-accent text-bg'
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
  );

  return (
    <div className={cn('grid', className)}>
      <button
        ref={(node) => {
          setReference(node);

          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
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
          'h-15',
          'flex cursor-pointer items-center justify-between gap-3 pr-4 text-left aria-expanded:border-accent',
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

      {container && createPortal(list, container)}
    </div>
  );
};
