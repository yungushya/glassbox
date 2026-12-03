export const ROUTES = {
  home: '/',
  design: '/design'
} as const;

export const SITEMAP_ROUTES = [ROUTES.home, ROUTES.design] as const;
