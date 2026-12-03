export const ROUTES = {
  home: '/',
  design: '/design',
  orders: '/orders',
  orderForm: '/orders/form',
  orderTable: '/orders/table'
} as const;

export const SITEMAP_ROUTES = [
  ROUTES.home,
  ROUTES.orders,
  ROUTES.orderForm,
  ROUTES.orderTable,
  ROUTES.design
] as const;
