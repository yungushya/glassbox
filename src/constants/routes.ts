export const ROUTES = {
  home: '/',
  design: '/design',
  orders: '/orders',
  orderForm: '/orders/form',
  orderTable: '/orders/table',
  orderDashboard: '/orders/dashboard',
  workflow: '/ai-workflow',
  workflowEntries: '/ai-workflow/entries',
  stack: '/stack'
} as const;

export const SITEMAP_ROUTES = [
  ROUTES.home,
  ROUTES.orders,
  ROUTES.orderForm,
  ROUTES.orderTable,
  ROUTES.orderDashboard,
  ROUTES.workflow,
  ROUTES.stack,
  ROUTES.design
] as const;
