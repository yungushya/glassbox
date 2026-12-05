import { IntlText } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { Typography } from '@/components/ui';

interface ICountItem {
  key: string;
  label: TMessagePath;
  value: number;
}

interface ICountListProps {
  title: TMessagePath;
  name: string;
  items: readonly ICountItem[];
}

export const CountList = ({ title, name, items }: ICountListProps) => (
  <div
    data-count-list={name}
    className='grid content-start gap-2'
  >
    <Typography variant='label'>
      <IntlText path={title} />
    </Typography>

    <dl className='m-0 grid max-w-80 gap-1'>
      {items.map((item) => (
        <div
          key={item.key}
          data-count={item.key}
          className='flex justify-between gap-4 border-b border-border py-1'
        >
          <Typography
            as='dt'
            variant='body'
          >
            <IntlText path={item.label} />
          </Typography>

          <Typography
            as='dd'
            variant='body'
            className='tabular-nums'
          >
            {item.value}
          </Typography>
        </div>
      ))}
    </dl>
  </div>
);
