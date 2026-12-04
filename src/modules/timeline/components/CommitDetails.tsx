import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import type { ICommitText } from '../hooks/useCommitTimeline';
import type { TCommitKind } from '../types/timeline.types';
import { CommitMarker } from './CommitMarker';

interface ICommitDetailsProps {
  kind: TCommitKind | null;
  text: ICommitText | null;
}

export const CommitDetails = ({ kind, text }: ICommitDetailsProps) => (
  <div
    data-timeline-details
    className='min-h-28 border-t border-border p-4'
  >
    {text && kind ? (
      <dl className='m-0 grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]'>
        <Typography
          as='dt'
          variant='caption'
        >
          <IntlText path='timeline.details.time' />
        </Typography>

        <Typography
          as='dd'
          variant='body'
          className='tabular-nums'
        >
          {text.time}
        </Typography>

        <Typography
          as='dt'
          variant='caption'
        >
          <IntlText path='timeline.details.type' />
        </Typography>

        <dd className='m-0 flex items-center gap-2'>
          <span className='size-4 shrink-0'>
            <CommitMarker kind={kind} />
          </span>

          <Typography
            as='span'
            variant='body'
          >
            {text.type}
          </Typography>
        </dd>

        <Typography
          as='dt'
          variant='caption'
        >
          <IntlText path='timeline.details.scope' />
        </Typography>

        <Typography
          as='dd'
          variant='body'
        >
          {text.scope ?? <IntlText path='timeline.noScope' />}
        </Typography>

        <Typography
          as='dt'
          variant='caption'
        >
          <IntlText path='timeline.details.subject' />
        </Typography>

        <Typography
          as='dd'
          variant='body'
        >
          {text.subject ?? <IntlText path='timeline.noSubject' />}
        </Typography>
      </dl>
    ) : (
      <Typography variant='caption'>
        <IntlText path='timeline.hint' />
      </Typography>
    )}
  </div>
);
