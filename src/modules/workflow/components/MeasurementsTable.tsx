import { IntlText, useIntl } from '@/contexts/intl';

import { formatMoscowDateTime } from '@/lib/formatDateTime';

import type { IMeasurements } from '@/types/measurements.types';

import { TableScroll, Typography } from '@/components/ui';

interface IMeasurementsTableProps {
  measurements: IMeasurements;
}

const SCORE_COLUMNS = [
  'performance',
  'accessibility',
  'bestPractices',
  'seo'
] as const;

const HEAD_CELL = 'border-b border-border-strong bg-surface px-4 py-2';
const BODY_CELL = 'px-4 py-2 whitespace-nowrap tabular-nums';

export const MeasurementsTable = ({
  measurements
}: IMeasurementsTableProps) => {
  const { t, locale } = useIntl();
  const { lighthouse, bundle } = measurements;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const lighthouseDate =
    formatMoscowDateTime(lighthouse.measuredAt, locale) ??
    lighthouse.measuredAt;
  const bundleDate =
    formatMoscowDateTime(bundle.measuredAt, locale) ?? bundle.measuredAt;

  return (
    <div
      data-measurements
      className='grid gap-8'
    >
      <div className='grid gap-3'>
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.measurements.lighthouseTitle' />
        </Typography>

        <TableScroll label={t('workflow.measurements.lighthouseCaption')}>
          <table
            data-measurements-table='lighthouse'
            className='w-full min-w-160 border-collapse text-left'
          >
            <caption className='sr-only'>
              <IntlText path='workflow.measurements.lighthouseCaption' />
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
                    <IntlText path='workflow.measurements.columns.page' />
                  </Typography>
                </th>

                {SCORE_COLUMNS.map((column) => (
                  <th
                    key={column}
                    scope='col'
                    className={HEAD_CELL}
                  >
                    <Typography
                      as='span'
                      variant='label'
                    >
                      <IntlText
                        path={`workflow.measurements.columns.${column}`}
                      />
                    </Typography>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {lighthouse.rows.map((row) => (
                <tr
                  key={`${row.path}-${row.mode}`}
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
                      {`${row.path}, ${row.mode === 'mobile' ? t('workflow.measurements.mobile') : t('workflow.measurements.desktop')}`}
                    </Typography>
                  </th>

                  {SCORE_COLUMNS.map((column) => (
                    <td
                      key={column}
                      className={BODY_CELL}
                    >
                      <Typography
                        as='span'
                        variant='body'
                      >
                        {row.scores[column]}
                      </Typography>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>

        <Typography
          variant='caption'
          className='max-w-(--measure)'
        >
          <IntlText
            path='workflow.measurements.lighthouseMethod'
            values={{
              date: lighthouseDate,
              url: lighthouse.url,
              tool: lighthouse.tool,
              runs: lighthouse.runs
            }}
          />
        </Typography>
      </div>

      <div className='grid gap-3'>
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.measurements.bundleTitle' />
        </Typography>

        <TableScroll label={t('workflow.measurements.bundleCaption')}>
          <table
            data-measurements-table='bundle'
            className='w-full min-w-120 border-collapse text-left'
          >
            <caption className='sr-only'>
              <IntlText path='workflow.measurements.bundleCaption' />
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
                    <IntlText path='workflow.measurements.columns.route' />
                  </Typography>
                </th>

                <th
                  scope='col'
                  className={HEAD_CELL}
                >
                  <Typography
                    as='span'
                    variant='label'
                  >
                    <IntlText path='workflow.measurements.columns.files' />
                  </Typography>
                </th>

                <th
                  scope='col'
                  className={HEAD_CELL}
                >
                  <Typography
                    as='span'
                    variant='label'
                  >
                    <IntlText path='workflow.measurements.columns.gzip' />
                  </Typography>
                </th>
              </tr>
            </thead>

            <tbody>
              {bundle.routes.map((route) => (
                <tr
                  key={route.path}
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
                      {route.path}
                    </Typography>
                  </th>

                  <td className={BODY_CELL}>
                    <Typography
                      as='span'
                      variant='body'
                    >
                      {route.files}
                    </Typography>
                  </td>

                  <td className={BODY_CELL}>
                    <Typography
                      as='span'
                      variant='body'
                    >
                      {number.format(route.gzipKb)}
                    </Typography>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>

        <Typography
          variant='caption'
          className='max-w-(--measure)'
        >
          <IntlText
            path='workflow.measurements.bundleMethod'
            values={{
              date: bundleDate,
              recharts: number.format(bundle.rechartsChunkGzipKb),
              rechartsRaw: number.format(bundle.rechartsChunkKb),
              files: bundle.routes[0]?.files ?? 0
            }}
          />
        </Typography>
      </div>
    </div>
  );
};
