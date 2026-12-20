import type { TMessagePath } from '@/types/intl';

export const XRAY_IDS = {
  hero: 'hero',
  glassIntro: 'glass-intro',
  howSteps: 'how-steps',
  ordersList: 'orders-list',
  orderBrief: 'order-brief',
  orderForm: 'order-form',
  orderTableBrief: 'order-table-brief',
  orderTableWork: 'order-table-work',
  orderDashboardBrief: 'order-dashboard-brief',
  orderDashboardMetrics: 'order-dashboard-metrics',
  orderDashboardVisits: 'order-dashboard-visits',
  orderDashboardTopics: 'order-dashboard-topics',
  orderDashboardChannels: 'order-dashboard-channels',
  landingProof: 'landing-proof'
} as const;

export const BLOCK_LABELS: Record<string, TMessagePath> = {
  [XRAY_IDS.hero]: 'glass.blocks.hero',
  [XRAY_IDS.glassIntro]: 'glass.blocks.glassIntro',
  [XRAY_IDS.howSteps]: 'glass.blocks.howSteps',
  [XRAY_IDS.ordersList]: 'glass.blocks.ordersList',
  [XRAY_IDS.orderBrief]: 'glass.blocks.orderBrief',
  [XRAY_IDS.orderForm]: 'glass.blocks.orderForm',
  [XRAY_IDS.orderTableBrief]: 'glass.blocks.orderTableBrief',
  [XRAY_IDS.orderTableWork]: 'glass.blocks.orderTableWork',
  [XRAY_IDS.orderDashboardBrief]: 'glass.blocks.orderDashboardBrief',
  [XRAY_IDS.orderDashboardMetrics]: 'glass.blocks.orderDashboardMetrics',
  [XRAY_IDS.orderDashboardVisits]: 'glass.blocks.orderDashboardVisits',
  [XRAY_IDS.orderDashboardTopics]: 'glass.blocks.orderDashboardTopics',
  [XRAY_IDS.orderDashboardChannels]: 'glass.blocks.orderDashboardChannels',
  [XRAY_IDS.landingProof]: 'glass.blocks.landingProof'
};
