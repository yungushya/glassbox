import { IntlText, useIntl } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import { TYPE_LABELS } from '../constants/timeline';
import type { TCommitKind } from '../types/timeline.types';
import { CommitMarker } from './CommitMarker';

interface ICommitLegendProps {
  items: readonly { kind: TCommitKind; count: number }[];
}

export const CommitLegend = ({ items }: ICommitLegendProps) => {
  const { t } = useIntl();

  return (
    <ul
      aria-label={t('timeline.legend')}
      className='m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0'
    >
      {items.map((item) => (
        <li
          key={item.kind}
          className='flex items-center gap-2'
        >
          <span className='size-4 shrink-0'>
            <CommitMarker kind={item.kind} />
          </span>

          <Typography
            as='span'
            variant='caption'
            tone='text'
          >
            <IntlText
              path='timeline.legendItem'
              values={{ type: t(TYPE_LABELS[item.kind]), count: item.count }}
            />
          </Typography>
        </li>
      ))}
    </ul>
  );
};
