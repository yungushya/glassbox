export const ROUTES = {
  home: '/',
  design: '/design',
  orders: '/orders',
  orderForm: '/orders/form'
} as const;

export const SITEMAP_ROUTES = [
  ROUTES.home,
  ROUTES.orders,
  ROUTES.orderForm,
  ROUTES.design
] as const;
