import { IntlText, useIntl } from '@/contexts/intl';

import { getEntryTime } from '@/modules/glass/lib/formatEntryTime';
import type { IAnnotation } from '@/modules/glass/types/glass.types';

import {
  AnnotationRow,
  JournalNote,
  StatusBadge,
  Typography
} from '@/components/ui';

import { AnnotationList } from './AnnotationList';
import { ClampedCode } from './ClampedCode';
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
        <AnnotationRow
          term={<IntlText path='glass.note.author' />}
          index={0}
          className='border-t-0 pt-0 pb-3'
        >
          <IntlText path={`glass.note.authors.${annotation.author}`} />
        </AnnotationRow>

        <AnnotationRow
          term={<IntlText path='glass.note.time' />}
          index={1}
          className='border-t-0 pt-0 pb-3'
        >
          {timeText}
        </AnnotationRow>

        {annotation.promptShort ? (
          <PromptField
            short={annotation.promptShort}
            full={annotation.prompt}
            index={2}
          />
        ) : (
          <AnnotationRow
            term={<IntlText path='glass.note.prompt' />}
            index={2}
            className='col-span-2 py-2'
          >
            {annotation.prompt ? (
              <ClampedCode term='glass.note.prompt'>
                {annotation.prompt}
              </ClampedCode>
            ) : (
              <IntlText path='glass.note.empty' />
            )}
          </AnnotationRow>
        )}

        <AnnotationList
          term='glass.note.mistakes'
          index={3}
          items={annotation.aiMistakes}
        />

        <AnnotationList
          term='glass.note.fixes'
          index={4}
          items={annotation.ownerFixes}
        />

        <AnnotationList
          term='glass.note.checks'
          index={5}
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
