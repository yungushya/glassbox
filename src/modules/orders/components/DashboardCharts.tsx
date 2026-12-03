'use client';

import dynamic from 'next/dynamic';

import { DashboardChartPlaceholder } from './DashboardChartPlaceholder';

export const LazyVisitsChart = dynamic(
  () =>
    import('./DashboardVisitsChart').then(
      (module) => module.DashboardVisitsChart
    ),
  { ssr: false, loading: () => <DashboardChartPlaceholder /> }
);

export const LazyTopicsChart = dynamic(
  () =>
    import('./DashboardTopicsChart').then(
      (module) => module.DashboardTopicsChart
    ),
  { ssr: false, loading: () => <DashboardChartPlaceholder /> }
);

export const LazyChannelsChart = dynamic(
  () =>
    import('./DashboardChannelsChart').then(
      (module) => module.DashboardChannelsChart
    ),
  { ssr: false, loading: () => <DashboardChartPlaceholder /> }
);
