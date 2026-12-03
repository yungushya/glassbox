import type { ReactNode } from 'react';

import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { MessagePath } from '@/types/intl';

import { Button } from '@/components/ui';

import { useClampedField } from '../hooks/useClampedField';

interface IClampedFieldProps {
  term: MessagePath;
  isShort?: boolean;
  children: ReactNode;
}

export const ClampedField = ({
  term,
  isShort = false,
  children
}: IClampedFieldProps) => {
  const { t } = useIntl();
  const { ref, bodyId, isExpanded, canToggle, onToggle } = useClampedField();

  return (
    <div className='grid justify-items-start'>
      <div
        ref={ref}
        id={bodyId}
        className={cn(
          'w-full',
          !isExpanded &&
            (isShort
              ? 'max-h-[calc(var(--glass-clamp-lines-short)*1lh)] overflow-hidden'
              : 'max-h-[calc(var(--glass-clamp-lines)*1lh)] overflow-hidden')
        )}
      >
        {children}
      </div>

      {canToggle && (
        <Button
          variant='ghost'
          className='px-0'
          aria-label={t(
            isExpanded
              ? 'glass.note.showLessLabel'
              : 'glass.note.showMoreLabel',
            { field: t(term) }
          )}
          aria-expanded={isExpanded}
          aria-controls={bodyId}
          onClick={onToggle}
        >
          <IntlText
            path={isExpanded ? 'glass.note.showLess' : 'glass.note.showMore'}
          />
        </Button>
      )}
    </div>
  );
};
