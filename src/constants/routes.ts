export const ROUTES = {
  home: '/',
  design: '/design',
  orders: '/orders',
  orderForm: '/orders/form',
  orderTable: '/orders/table',
  orderDashboard: '/orders/dashboard'
} as const;

export const SITEMAP_ROUTES = [
  ROUTES.home,
  ROUTES.orders,
  ROUTES.orderForm,
  ROUTES.orderTable,
  ROUTES.orderDashboard,
  ROUTES.design
] as const;
