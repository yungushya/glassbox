import { IntlText, useIntl } from '@/contexts/intl';

import { STACK_GROUPS } from '@/data/stack';

import type { IStackRow } from '@/modules/stack/types/stack.types';

import { TableScroll, Typography } from '@/components/ui';

interface IStackTableProps {
  rows: readonly IStackRow[];
}

const COLUMNS = [
  'stack.columns.name',
  'stack.columns.version',
  'stack.columns.where',
  'stack.columns.why'
] as const;

const HEAD_CELL =
  'border-b border-border-strong bg-surface px-4 py-2 whitespace-nowrap';
const BODY_CELL = 'px-4 py-2 align-top';

export const StackTable = ({ rows }: IStackTableProps) => {
  const { t } = useIntl();

  return (
    <TableScroll label={t('stack.caption')}>
      <table
        data-stack-table
        className='w-full min-w-176 border-collapse text-left'
      >
        <caption className='sr-only'>
          <IntlText path='stack.caption' />
        </caption>

        <thead>
          <tr>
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

        {STACK_GROUPS.map((group) => (
          <tbody key={group}>
            <tr>
              <th
                scope='rowgroup'
                colSpan={COLUMNS.length}
                className='border-b border-border bg-surface px-4 py-2 text-left'
              >
                <Typography
                  as='span'
                  variant='eyebrow'
                >
                  <IntlText path={`stack.groups.${group}`} />
                </Typography>
              </th>
            </tr>

            {rows
              .filter((row) => row.group === group)
              .map((row) => (
                <tr
                  key={row.id}
                  data-stack-row={row.id}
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
                      {row.name}
                    </Typography>
                  </th>

                  <td className={BODY_CELL}>
                    {row.version ? (
                      <Typography
                        as='span'
                        variant='code'
                        className='whitespace-nowrap tabular-nums'
                      >
                        {row.version}
                      </Typography>
                    ) : (
                      <Typography
                        as='span'
                        variant='caption'
                      >
                        <IntlText path='stack.noVersion' />
                      </Typography>
                    )}
                  </td>

                  <td className={BODY_CELL}>
                    <Typography
                      as='span'
                      variant='body'
                    >
                      <IntlText path={row.where} />
                    </Typography>
                  </td>

                  <td className={BODY_CELL}>
                    <Typography
                      as='span'
                      variant='body'
                    >
                      <IntlText path={row.why} />
                    </Typography>
                  </td>
                </tr>
              ))}
          </tbody>
        ))}
      </table>
    </TableScroll>
  );
};
