import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';
import { formatMoscowDateTime } from '@/lib/formatDateTime';

import { TableScroll } from '@/components/ui';

import { TYPE_LABELS } from '../constants/timeline';
import { sortCommits } from '../lib/summarizeCommits';
import type { ICommit } from '../types/timeline.types';

interface ICommitTableProps {
  commits: readonly ICommit[];
}

const HEAD_CELL =
  'sticky top-0 border-b border-border-strong bg-surface px-4 py-2';
const BODY_CELL = 'px-4 py-2 align-top';

export const CommitTable = ({ commits }: ICommitTableProps) => {
  const { t } = useIntl();

  return (
    <TableScroll
      label={t('timeline.table.scrollLabel')}
      className='max-h-96'
    >
      <table className='w-full border-collapse text-left'>
        <caption className='sr-only'>
          <IntlText path='timeline.table.caption' />
        </caption>

        <thead>
          <tr>
            <th
              scope='col'
              className={HEAD_CELL}
            >
              <IntlText path='timeline.details.time' />
            </th>

            <th
              scope='col'
              className={HEAD_CELL}
            >
              <IntlText path='timeline.details.type' />
            </th>

            <th
              scope='col'
              className={HEAD_CELL}
            >
              <IntlText path='timeline.details.scope' />
            </th>

            <th
              scope='col'
              className={HEAD_CELL}
            >
              <IntlText path='timeline.details.subject' />
            </th>
          </tr>
        </thead>

        <tbody>
          {sortCommits(commits).map((commit) => (
            <tr
              key={commit.hash}
              className='border-b border-border last:border-b-0'
            >
              <td className={cn(BODY_CELL, 'whitespace-nowrap tabular-nums')}>
                {formatMoscowDateTime(commit.time)}
              </td>

              <td className={cn(BODY_CELL, 'whitespace-nowrap')}>
                <IntlText path={TYPE_LABELS[commit.type]} />
              </td>

              <td className={BODY_CELL}>
                {commit.scope ?? <IntlText path='timeline.noScope' />}
              </td>

              <td className={BODY_CELL}>
                {commit.subject ?? <IntlText path='timeline.noSubject' />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
};
