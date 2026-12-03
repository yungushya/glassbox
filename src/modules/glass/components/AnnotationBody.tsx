import { IntlText, useIntl } from '@/contexts/intl';

import { CodeBlock, StatusBadge, Typography } from '@/components/ui';

import { getEntryTime } from '../lib/formatEntryTime';
import type { IAnnotation } from '../types/glass.types';
import { AnnotationList } from './AnnotationList';
import { AnnotationRow } from './AnnotationRow';
import { NoDataBadge } from './NoDataBadge';

interface IAnnotationBodyProps {
  annotation: IAnnotation | undefined;
}

export const AnnotationBody = ({ annotation }: IAnnotationBodyProps) => {
  const { t } = useIntl();

  if (!annotation) {
    return (
      <div className='grid gap-3'>
        <NoDataBadge />

        <Typography
          variant='caption'
          tone='text'
        >
          <IntlText path='glass.note.noEntry' />
        </Typography>
      </div>
    );
  }

  const time = getEntryTime(annotation.startedAt, annotation.endedAt);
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

      <dl className='m-0 grid'>
        <AnnotationRow term='glass.note.author'>
          <IntlText path={`glass.note.authors.${annotation.author}`} />
        </AnnotationRow>

        <AnnotationRow term='glass.note.prompt'>
          {annotation.prompt ? (
            <CodeBlock>{annotation.prompt}</CodeBlock>
          ) : (
            <IntlText path='glass.note.empty' />
          )}
        </AnnotationRow>

        <AnnotationRow term='glass.note.time'>{timeText}</AnnotationRow>

        <AnnotationRow term='glass.note.mistakes'>
          <AnnotationList items={annotation.aiMistakes} />
        </AnnotationRow>

        <AnnotationRow term='glass.note.fixes'>
          <AnnotationList items={annotation.ownerFixes} />
        </AnnotationRow>

        <AnnotationRow term='glass.note.checks'>
          <AnnotationList items={annotation.checks} />
        </AnnotationRow>
      </dl>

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
