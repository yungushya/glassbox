import { IntlText, useIntl } from '@/contexts/intl';

import { formatMoscowDateTime, getMoscowParts } from '@/lib/formatDateTime';

import type { TMessagePath } from '@/types/intl';
import type { IUsageStats, IUsageTotals } from '@/types/usage.types';

import { AI_MODELS } from '@/data/tooling';

import { TableScroll, Typography } from '@/components/ui';

interface IUsageTablesProps {
  usage: IUsageStats | null;
}

const NUMBER_COLUMNS = [
  'messages',
  'input',
  'output',
  'cacheCreation',
  'cacheRead'
] as const satisfies readonly (keyof IUsageTotals)[];

const HEAD_CELL = 'border-b border-border-strong bg-surface px-4 py-2';
const BODY_CELL = 'px-4 py-2 whitespace-nowrap tabular-nums';

interface IUsageTableProps {
  name: string;
  caption: TMessagePath;
  firstColumn: TMessagePath;
  rows: readonly { key: string; label: string; totals: IUsageTotals }[];
  total: IUsageTotals;
}

const UsageTable = ({
  name,
  caption,
  firstColumn,
  rows,
  total
}: IUsageTableProps) => {
  const { t, locale } = useIntl();
  const number = new Intl.NumberFormat(locale);

  return (
    <TableScroll label={t(caption)}>
      <table
        data-usage-table={name}
        className='w-full min-w-160 border-collapse text-left'
      >
        <caption className='sr-only'>
          <IntlText path={caption} />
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
                <IntlText path={firstColumn} />
              </Typography>
            </th>

            {NUMBER_COLUMNS.map((column) => (
              <th
                key={column}
                scope='col'
                className={HEAD_CELL}
              >
                <Typography
                  as='span'
                  variant='label'
                >
                  <IntlText path={`workflow.tokens.columns.${column}`} />
                </Typography>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className='border-b border-border'
            >
              <th
                scope='row'
                className={BODY_CELL}
              >
                <Typography
                  as='span'
                  variant='label'
                >
                  {row.label}
                </Typography>
              </th>

              {NUMBER_COLUMNS.map((column) => (
                <td
                  key={column}
                  className={BODY_CELL}
                >
                  <Typography
                    as='span'
                    variant='body'
                  >
                    {number.format(row.totals[column])}
                  </Typography>
                </td>
              ))}
            </tr>
          ))}

          <tr data-usage-total>
            <th
              scope='row'
              className={BODY_CELL}
            >
              <Typography
                as='span'
                variant='label'
              >
                <IntlText path='workflow.tokens.total' />
              </Typography>
            </th>

            {NUMBER_COLUMNS.map((column) => (
              <td
                key={column}
                className={BODY_CELL}
              >
                <Typography
                  as='span'
                  variant='label'
                >
                  {number.format(total[column])}
                </Typography>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </TableScroll>
  );
};

const modelName = (id: string) =>
  AI_MODELS.find((model) => model.id === id)?.name ?? id;

export const UsageTables = ({ usage }: IUsageTablesProps) => {
  const { locale } = useIntl();

  if (!usage) {
    return (
      <div
        data-usage-unavailable
        className='grid gap-2'
      >
        <Typography variant='label'>
          <IntlText path='workflow.tokens.unavailable' />
        </Typography>

        <Typography variant='body'>
          <IntlText path='workflow.tokens.unavailableReason' />
        </Typography>
      </div>
    );
  }

  const date =
    formatMoscowDateTime(usage.computedAt, locale) ?? usage.computedAt;

  return (
    <div className='grid gap-8'>
      <div className='grid gap-3'>
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.tokens.daysTitle' />
        </Typography>

        <UsageTable
          name='days'
          caption='workflow.tokens.daysCaption'
          firstColumn='workflow.tokens.columns.date'
          rows={usage.days.map((day) => ({
            key: day.date,
            label:
              getMoscowParts(`${day.date}T12:00`, locale)?.date ?? day.date,
            totals: day
          }))}
          total={usage.total}
        />
      </div>

      <div className='grid gap-3'>
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.tokens.modelsTitle' />
        </Typography>

        <UsageTable
          name='models'
          caption='workflow.tokens.modelsCaption'
          firstColumn='workflow.tokens.columns.model'
          rows={usage.models.map((item) => ({
            key: item.model,
            label: modelName(item.model),
            totals: item
          }))}
          total={usage.total}
        />
      </div>

      <Typography
        variant='caption'
        className='max-w-(--measure)'
      >
        <IntlText path='workflow.tokens.cacheNote' />
      </Typography>

      <Typography
        variant='caption'
        className='max-w-(--measure)'
      >
        <IntlText
          path='workflow.tokens.method'
          values={{ date }}
        />
      </Typography>
    </div>
  );
};
