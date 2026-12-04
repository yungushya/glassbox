import { IntlText, useIntl } from '@/contexts/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import {
  CodeBlock,
  JournalNote,
  StatusBadge,
  Typography
} from '@/components/ui';

import { getEntryTime } from '../lib/formatEntryTime';
import type { IAnnotation } from '../types/glass.types';
import { AnnotationList } from './AnnotationList';
import { AnnotationRow } from './AnnotationRow';
import { GroupBlocks } from './GroupBlocks';
import { NoDataBadge } from './NoDataBadge';
import { PromptField } from './PromptField';

interface IAnnotationBodyProps {
  annotation: IAnnotation | null;
  blockIds: string[];
}

export const AnnotationBody = ({
  annotation,
  blockIds
}: IAnnotationBodyProps) => {
  const { t, locale } = useIntl();

  if (!annotation) {
    return (
      <div className='grid gap-3'>
        <NoDataBadge />

        <GroupBlocks blockIds={blockIds} />

        <Typography
          variant='caption'
          tone='text'
        >
          <IntlText path='glass.note.noEntry' />
        </Typography>
      </div>
    );
  }

  const time = getEntryTime(annotation.startedAt, annotation.endedAt, locale);
  const timeText = time
    ? t(time.endDate ? 'glass.note.timeValueSpan' : 'glass.note.timeValue', {
        date: time.date,
        start: time.startTime,
        end: time.endTime,
        endDate: time.endDate ?? '',
        minutes: time.minutes
      })
    : t('glass.note.noTime');

  return (
    <div className='grid gap-3'>
      <StatusBadge status={annotation.status} />

      <GroupBlocks blockIds={blockIds} />

      <dl className='m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6'>
        <div className='pb-3'>
          <Typography
            as='dt'
            variant='caption'
          >
            <IntlText path='glass.note.author' />
          </Typography>

          <Typography
            as='dd'
            variant='caption'
            tone='text'
            className='m-0 mt-1'
          >
            <IntlText path={`glass.note.authors.${annotation.author}`} />
          </Typography>
        </div>

        <div className='pb-3'>
          <Typography
            as='dt'
            variant='caption'
          >
            <IntlText path='glass.note.time' />
          </Typography>

          <Typography
            as='dd'
            variant='caption'
            tone='text'
            className='m-0 mt-1'
          >
            {timeText}
          </Typography>
        </div>

        {annotation.promptShort ? (
          <PromptField
            short={annotation.promptShort}
            full={annotation.prompt}
          />
        ) : (
          <AnnotationRow
            term='glass.note.prompt'
            isClamped
          >
            {annotation.prompt ? (
              <CodeBlock {...JOURNAL_ORIGINAL}>{annotation.prompt}</CodeBlock>
            ) : (
              <IntlText path='glass.note.empty' />
            )}
          </AnnotationRow>
        )}

        <AnnotationList
          term='glass.note.mistakes'
          items={annotation.aiMistakes}
        />

        <AnnotationList
          term='glass.note.fixes'
          items={annotation.ownerFixes}
        />

        <AnnotationList
          term='glass.note.checks'
          items={annotation.checks}
        />
      </dl>

      <JournalNote />

      {annotation.entriesCount > 1 && (
        <Typography variant='caption'>
          <IntlText
            path='glass.note.entriesCount'
            values={{ count: annotation.entriesCount }}
          />
        </Typography>
      )}
    </div>
  );
};
