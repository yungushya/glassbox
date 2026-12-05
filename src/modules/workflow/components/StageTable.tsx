import { IntlText, useIntl } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { useFormatDuration } from '@/modules/workflow/hooks/useFormatDuration';
import type { IStageStats } from '@/modules/workflow/types/workflow.types';

import { TableScroll, Typography } from '@/components/ui';

interface IStageTableProps {
  stages: readonly IStageStats[];
}

const COLUMNS = [
  'workflow.stages.columns.entries',
  'workflow.stages.columns.time',
  'workflow.stages.columns.aiMistakes',
  'workflow.stages.columns.ownerFixes',
  'workflow.stages.columns.checks'
] as const satisfies readonly TMessagePath[];

const HEAD_CELL = 'border-b border-border-strong bg-surface px-4 py-2';
const BODY_CELL = 'px-4 py-2 whitespace-nowrap tabular-nums';

export const StageTable = ({ stages }: IStageTableProps) => {
  const { t } = useIntl();
  const formatDuration = useFormatDuration();

  return (
    <TableScroll label={t('workflow.stages.caption')}>
      <table
        data-stage-table
        className='w-full border-collapse text-left'
      >
        <caption className='sr-only'>
          <IntlText path='workflow.stages.caption' />
        </caption>

        <thead>
          <tr>
            <th
              scope='col'
              className={HEAD_CELL}
            >
              <Typography
                as='span'
                variant='label'
              >
                <IntlText path='workflow.stages.columns.stage' />
              </Typography>
            </th>

            {COLUMNS.map((column) => (
              <th
                key={column}
                scope='col'
                className={HEAD_CELL}
              >
                <Typography
                  as='span'
                  variant='label'
                >
                  <IntlText path={column} />
                </Typography>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {stages.map((stage) => (
            <tr
              key={stage.stage}
              className='border-b border-border last:border-b-0'
            >
              <th
                scope='row'
                className={BODY_CELL}
              >
                <Typography
                  as='span'
                  variant='label'
                >
                  {stage.stage}
                </Typography>
              </th>

              {[
                stage.entries,
                formatDuration(stage.minutes),
                stage.aiMistakes,
                stage.ownerFixes,
                stage.checks
              ].map((cell, index) => (
                <td
                  key={COLUMNS[index]}
                  className={BODY_CELL}
                >
                  <Typography
                    as='span'
                    variant='body'
                  >
                    {cell}
                  </Typography>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
};
