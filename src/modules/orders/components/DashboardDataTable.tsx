import { Typography } from '@/components/ui';

interface IDashboardDataTableProps {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

export const DashboardDataTable = ({
  caption,
  columns,
  rows
}: IDashboardDataTableProps) => (
  <div
    role='region'
    tabIndex={0}
    aria-label={caption}
    className='max-w-full min-w-0 overflow-x-auto rounded-sm border border-border bg-raised'
  >
    <table className='w-full border-collapse text-left'>
      <caption className='sr-only'>{caption}</caption>

      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column}
              scope='col'
              className='border-b border-border-strong bg-surface px-4 py-2 whitespace-nowrap'
            >
              <Typography
                as='span'
                variant='label'
              >
                {column}
              </Typography>
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {rows.map((row) => (
          <tr
            key={row.join('|')}
            className='border-b border-border last:border-b-0'
          >
            {row.map((cell, index) => (
              <td
                key={columns[index]}
                className='px-4 py-2 whitespace-nowrap tabular-nums'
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
  </div>
);
