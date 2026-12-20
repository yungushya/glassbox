import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { useClampedField } from '@/modules/glass/hooks/useClampedField';

import { Button, CodeBlock } from '@/components/ui';

interface IClampedCodeProps {
  term: TMessagePath;
  children: string;
}

export const ClampedCode = ({ term, children }: IClampedCodeProps) => {
  const { t } = useIntl();
  const { ref, bodyId, isExpanded, canToggle, onToggle } = useClampedField();

  return (
    <div className='grid w-full justify-items-start gap-2'>
      <CodeBlock
        ref={ref}
        id={bodyId}
        data-expanded={isExpanded}
        className={cn(
          'max-h-[calc(var(--glass-clamp-lines)*1lh+1.5rem+2px)] w-full overflow-hidden transition-[max-height] duration-(--duration-base) ease-base'
        )}
        {...JOURNAL_ORIGINAL}
      >
        {children}
      </CodeBlock>

      {canToggle && (
        <Button
          variant='inline'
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
