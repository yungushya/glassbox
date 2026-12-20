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
    className='max-w-full min-w-0 overflow-x-auto rounded-md frame-card border-border-strong bg-raised'
  >
    <table className='w-full border-collapse text-left'>
      <caption className='sr-only'>{caption}</caption>

      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column}
              scope='col'
              className='bg-text px-3 py-2 whitespace-nowrap text-bg sm:px-4'
            >
              <Typography
                as='span'
                variant='label'
                className='font-heading text-caption text-current'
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
            className='border-t-2 border-border'
          >
            {row.map((cell, index) => (
              <td
                key={columns[index]}
                className='px-3 py-2 whitespace-nowrap tabular-nums sm:px-4'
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
