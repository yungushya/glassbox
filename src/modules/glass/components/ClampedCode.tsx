import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { MessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { Button, CodeBlock } from '@/components/ui';

import { useClampedField } from '../hooks/useClampedField';

interface IClampedCodeProps {
  term: MessagePath;
  children: string;
}

export const ClampedCode = ({ term, children }: IClampedCodeProps) => {
  const { t } = useIntl();
  const { ref, bodyId, isExpanded, canToggle, onToggle } = useClampedField();

  return (
    <div className='grid justify-items-start gap-1'>
      <CodeBlock
        ref={ref}
        id={bodyId}
        data-expanded={isExpanded}
        className={cn(
          'w-full',
          !isExpanded &&
            'max-h-[calc(var(--glass-clamp-lines)*1lh+1.5rem+2px)] overflow-hidden'
        )}
        {...JOURNAL_ORIGINAL}
      >
        {children}
      </CodeBlock>

      {canToggle && (
        <Button
          variant='link'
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
