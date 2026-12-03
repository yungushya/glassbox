import type { MessagePath } from '@/types/intl';

export const XRAY_IDS = {
  hero: 'hero',
  howSteps: 'how-steps',
  designStart: 'design-start',
  designTokens: 'design-tokens',
  designType: 'design-type',
  designUi: 'design-ui',
  designGlass: 'design-glass',
  ordersList: 'orders-list',
  orderBrief: 'order-brief',
  orderForm: 'order-form',
  orderTableBrief: 'order-table-brief',
  orderTableWork: 'order-table-work',
  orderDashboardBrief: 'order-dashboard-brief',
  orderDashboardMetrics: 'order-dashboard-metrics',
  orderDashboardVisits: 'order-dashboard-visits',
  orderDashboardTopics: 'order-dashboard-topics',
  orderDashboardChannels: 'order-dashboard-channels'
} as const;

export const BLOCK_LABELS: Record<string, MessagePath> = {
  [XRAY_IDS.hero]: 'glass.blocks.hero',
  [XRAY_IDS.howSteps]: 'glass.blocks.howSteps',
  [XRAY_IDS.designStart]: 'glass.blocks.designStart',
  [XRAY_IDS.designTokens]: 'glass.blocks.designTokens',
  [XRAY_IDS.designType]: 'glass.blocks.designType',
  [XRAY_IDS.designUi]: 'glass.blocks.designUi',
  [XRAY_IDS.designGlass]: 'glass.blocks.designGlass',
  [XRAY_IDS.ordersList]: 'glass.blocks.ordersList',
  [XRAY_IDS.orderBrief]: 'glass.blocks.orderBrief',
  [XRAY_IDS.orderForm]: 'glass.blocks.orderForm',
  [XRAY_IDS.orderTableBrief]: 'glass.blocks.orderTableBrief',
  [XRAY_IDS.orderTableWork]: 'glass.blocks.orderTableWork',
  [XRAY_IDS.orderDashboardBrief]: 'glass.blocks.orderDashboardBrief',
  [XRAY_IDS.orderDashboardMetrics]: 'glass.blocks.orderDashboardMetrics',
  [XRAY_IDS.orderDashboardVisits]: 'glass.blocks.orderDashboardVisits',
  [XRAY_IDS.orderDashboardTopics]: 'glass.blocks.orderDashboardTopics',
  [XRAY_IDS.orderDashboardChannels]: 'glass.blocks.orderDashboardChannels'
};
