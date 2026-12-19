import { useId, useState } from 'react';

import { IntlText } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { ExpandToggle } from '@/modules/glass/components/ExpandToggle';

import { AnnotationRow, Collapse, Typography } from '@/components/ui';

const LIST_PREVIEW_COUNT = 2;

interface IAnnotationListProps {
  term: TMessagePath;
  items: string[];
  index: number;
}

export const AnnotationList = ({
  term,
  items,
  index
}: IAnnotationListProps) => {
  const bodyId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const canToggle = items.length > LIST_PREVIEW_COUNT;
  const preview = items.slice(0, LIST_PREVIEW_COUNT);
  const rest = items.slice(LIST_PREVIEW_COUNT);

  return (
    <AnnotationRow
      term={<IntlText path={term} />}
      index={index}
      data-expanded={isExpanded}
      className='col-span-2 py-2'
      action={
        canToggle && (
          <ExpandToggle
            term={term}
            controls={bodyId}
            isExpanded={isExpanded}
            expandPath='glass.note.showAll'
            expandLabelPath='glass.note.showAllLabel'
            onToggle={() => setIsExpanded((prev) => !prev)}
          />
        )
      }
    >
      {items.length === 0 ? (
        <IntlText path='glass.note.empty' />
      ) : (
        <div id={bodyId}>
          <ul
            className='m-0 grid list-disc gap-1 pl-4'
            {...JOURNAL_ORIGINAL}
          >
            {preview.map((item, index) => (
              <Typography
                as='li'
                variant='caption'
                tone='text'
                key={`${index + 0}-${item}`}
              >
                {item}
              </Typography>
            ))}
          </ul>

          {rest.length > 0 && (
            <Collapse isOpen={isExpanded}>
              <ul
                className='m-0 grid list-disc gap-1 pt-1 pl-4'
                {...JOURNAL_ORIGINAL}
              >
                {rest.map((item, index) => (
                  <Typography
                    as='li'
                    variant='caption'
                    tone='text'
                    key={`${index + LIST_PREVIEW_COUNT}-${item}`}
                  >
                    {item}
                  </Typography>
                ))}
              </ul>
            </Collapse>
          )}
        </div>
      )}
    </AnnotationRow>
  );
};
