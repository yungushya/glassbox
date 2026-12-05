export const SCHEMES = ['light', 'dark'] as const;

export const LOCALES = [
  { name: 'ru', prefix: '' },
  { name: 'en', prefix: '/en' }
] as const;

export const BEHAVIOR_WIDTHS = [375, 1024, 1440] as const;

export const TABLE_WIDTHS = [375, 768, 1024, 1440] as const;

export const THRESHOLD_BELOW_PX = 1023;

export const THRESHOLD_PX = 1024;

export const GLASS_PATHS = ['/', '/orders/table', '/ai-workflow'] as const;

export const SITE_PATHS = [
  '/',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow',
  '/stack',
  '/design'
] as const;

export const toLocalePath = (prefix: string, path: string) =>
  path === '/' ? prefix || '/' : `${prefix}${path}`;

export interface IGlassCase {
  colorScheme: (typeof SCHEMES)[number];
  locale: (typeof LOCALES)[number];
  path: string;
  width: number;
}

const [RU, EN] = LOCALES;

export const GLASS_CASES: IGlassCase[] = [
  ...BEHAVIOR_WIDTHS.map((width) => ({
    colorScheme: 'light' as const,
    locale: RU,
    path: '/',
    width
  })),
  { colorScheme: 'light', locale: RU, path: '/orders/table', width: 375 },
  { colorScheme: 'light', locale: RU, path: '/orders/table', width: 1440 },
  { colorScheme: 'light', locale: RU, path: '/ai-workflow', width: 1024 },
  { colorScheme: 'dark', locale: RU, path: '/', width: 1440 },
  { colorScheme: 'light', locale: EN, path: '/', width: 1440 }
];

export const NARROW_PX = 375;

export const WIDE_PX = 1440;

export const DESKTOP_WIDTHS = [THRESHOLD_PX, WIDE_PX] as const;

export const MOBILE_WIDTHS = [NARROW_PX, WIDE_PX] as const;
