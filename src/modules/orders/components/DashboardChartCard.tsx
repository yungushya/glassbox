import { useId } from 'react';

import type { ReactNode } from 'react';

import { useIntl } from '@/contexts/intl';

import { DashboardDataTable } from '@/modules/orders/components/DashboardDataTable';
import { useDashboardChartCard } from '@/modules/orders/hooks/useDashboardChartCard';

import { Button, Card, Collapse, Typography } from '@/components/ui';

interface IDashboardChartCardProps {
  title: string;
  description: string;
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  testId: string;
  children: ReactNode;
}

export const DashboardChartCard = ({
  title,
  description,
  caption,
  columns,
  rows,
  testId,
  children
}: IDashboardChartCardProps) => {
  const { t } = useIntl();
  const id = useId();
  const { isOpen, onToggle } = useDashboardChartCard();

  return (
    <Card
      tone='paper'
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-desc`}
      data-testid={testId}
      className='min-w-0 gap-4'
    >
      <Typography
        as='h3'
        variant='item'
        id={`${id}-title`}
      >
        {title}
      </Typography>

      <Typography
        variant='caption'
        id={`${id}-desc`}
      >
        {description}
      </Typography>

      <div className='min-w-0'>{children}</div>

      <div className='grid justify-items-start'>
        <Button
          variant='ink'
          size='compact'
          hasMagnet={false}
          aria-expanded={isOpen}
          aria-controls={`${id}-data`}
          onClick={onToggle}
        >
          {isOpen
            ? t('orders.dashboard.data.hide')
            : t('orders.dashboard.data.show')}
        </Button>

        <Collapse
          id={`${id}-data`}
          isOpen={isOpen}
          className='w-full min-w-0'
          contentClassName='pt-3'
        >
          <DashboardDataTable
            caption={caption}
            columns={columns}
            rows={rows}
          />
        </Collapse>
      </div>
    </Card>
  );
};
