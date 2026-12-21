'use client';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { SLAB_BODY } from '@/constants/poster';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { DashboardChartCard } from '@/modules/orders/components/DashboardChartCard';
import {
  LazyChannelsChart,
  LazyTopicsChart,
  LazyVisitsChart
} from '@/modules/orders/components/DashboardCharts';
import { DashboardMetrics } from '@/modules/orders/components/DashboardMetrics';
import { OrderWorkSlab } from '@/modules/orders/components/OrderWorkSlab';
import { DASHBOARD_PERIODS } from '@/modules/orders/constants/dashboard';
import { useDashboardFormat } from '@/modules/orders/hooks/useDashboardFormat';
import { useOrderDashboard } from '@/modules/orders/hooks/useOrderDashboard';

import { DecorTexture } from '@/components/decor';
import { PosterSlab } from '@/components/layout';
import { SegmentedControl, Typography } from '@/components/ui';

export const OrderDashboard = () => {
  const { t } = useIntl();
  const { formatCount, formatShare } = useDashboardFormat();
  const { period, onPeriodChange, status, metrics, visits, topics, channels } =
    useOrderDashboard();

  const visitsTitle = t('orders.dashboard.charts.visits.title');
  const topicsTitle = t('orders.dashboard.charts.topics.title');
  const channelsTitle = t('orders.dashboard.charts.channels.title');

  return (
    <div data-testid='order-dashboard'>
      <OrderWorkSlab
        id='order-dashboard-work'
        title='orders.dashboard.work.title'
        className='pb-0'
        decor={
          <DecorTexture
            preset='calm'
            low='ink'
            high='cobalt'
          />
        }
      >
        <XRayBlock
          id={XRAY_IDS.orderDashboardMetrics}
          className='grid min-w-0 gap-6'
        >
          <div className='grid justify-items-start gap-2'>
            <Typography
              as='span'
              variant='label'
              id='dashboard-period-label'
            >
              {t('orders.dashboard.period.label')}
            </Typography>

            <SegmentedControl
              aria-labelledby='dashboard-period-label'
              value={String(period)}
              options={DASHBOARD_PERIODS.map((days) => ({
                value: String(days),
                label: t('orders.dashboard.period.option', { days })
              }))}
              onChange={(value) => {
                const next = DASHBOARD_PERIODS.find(
                  (days) => String(days) === value
                );

                if (next) onPeriodChange(next);
              }}
            />
          </div>

          <Typography
            variant='caption'
            role='status'
            data-testid='dashboard-status'
          >
            {status}
          </Typography>

          <DashboardMetrics metrics={metrics} />
        </XRayBlock>
      </OrderWorkSlab>

      <PosterSlab
        id='order-dashboard-charts'
        label={t('orders.dashboard.chartsLabel')}
        className='pt-3 sm:pt-4'
      >
        <div className={cn(SLAB_BODY, 'grid min-w-0 gap-6')}>
          <XRayBlock
            id={XRAY_IDS.orderDashboardVisits}
            className='min-w-0'
          >
            <DashboardChartCard
              testId='dashboard-chart-visits'
              title={visitsTitle}
              description={visits.description}
              caption={t('orders.dashboard.data.captionVisits')}
              columns={[
                t('orders.dashboard.data.period'),
                t('orders.dashboard.data.visits')
              ]}
              rows={visits.rows.map((row) => [
                row.range,
                formatCount(row.visits)
              ])}
            >
              <LazyVisitsChart
                rows={visits.rows}
                title={visitsTitle}
                description={visits.description}
              />
            </DashboardChartCard>
          </XRayBlock>

          <div className='grid min-w-0 items-start gap-6 lg:grid-cols-2'>
            <XRayBlock
              id={XRAY_IDS.orderDashboardTopics}
              className='min-w-0'
            >
              <DashboardChartCard
                testId='dashboard-chart-topics'
                title={topicsTitle}
                description={topics.description}
                caption={t('orders.dashboard.data.captionTopics')}
                columns={[
                  t('orders.dashboard.data.topic'),
                  t('orders.dashboard.data.orders')
                ]}
                rows={topics.rows.map((row) => [
                  row.name,
                  formatCount(row.value)
                ])}
              >
                <LazyTopicsChart
                  rows={topics.rows}
                  title={topicsTitle}
                  description={topics.description}
                />
              </DashboardChartCard>
            </XRayBlock>

            <XRayBlock
              id={XRAY_IDS.orderDashboardChannels}
              className='min-w-0'
            >
              <DashboardChartCard
                testId='dashboard-chart-channels'
                title={channelsTitle}
                description={channels.description}
                caption={t('orders.dashboard.data.captionChannels')}
                columns={[
                  t('orders.dashboard.data.channel'),
                  t('orders.dashboard.data.visits'),
                  t('orders.dashboard.data.share')
                ]}
                rows={channels.rows.map((row) => [
                  row.name,
                  formatCount(row.value),
                  formatShare(row.share)
                ])}
              >
                <LazyChannelsChart
                  rows={channels.rows}
                  total={channels.total}
                  title={channelsTitle}
                  description={channels.description}
                />
              </DashboardChartCard>
            </XRayBlock>
          </div>
        </div>
      </PosterSlab>
    </div>
  );
};
