import {
  GLASS_CARDS_MIN_PX,
  GLASS_CONTENT_MIN_PX
} from '../src/constants/glass';
import { NAV_RAIL_MIN_PX, RAIL_WIDTH_PX } from '../src/constants/header';

export const SCHEMES = ['light', 'dark'] as const;

export const LOCALES = [
  { name: 'ru', prefix: '' },
  { name: 'en', prefix: '/en' }
] as const;

export const RAIL_MIN_PX = NAV_RAIL_MIN_PX;

export const RAIL_PX = RAIL_WIDTH_PX;

export const GLASS_CONTENT_PX = GLASS_CONTENT_MIN_PX;

export const BEHAVIOR_WIDTHS = [375, 1108, 1440] as const;

export const OVERFLOW_WIDTHS = [320, 375, 768, 1024, 1280, 1920] as const;

export const TABLE_WIDTHS = [375, 768, 1024, 1440] as const;

export const THRESHOLD_BELOW_PX = GLASS_CARDS_MIN_PX - 1;

export const THRESHOLD_PX = GLASS_CARDS_MIN_PX;

export const GLASS_PATHS = ['/', '/orders/table'] as const;

export const SITE_PATHS = [
  '/',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard'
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
  { colorScheme: 'dark', locale: RU, path: '/', width: 1440 },
  { colorScheme: 'light', locale: EN, path: '/', width: 1440 }
];

export const NARROW_PX = 375;

export const WIDE_PX = 1440;

export const DESKTOP_WIDTHS = [THRESHOLD_PX, WIDE_PX] as const;

export const MOBILE_WIDTHS = [NARROW_PX, WIDE_PX] as const;

export const HIDDEN_PATHS = ['/stack', '/ai-workflow', '/design'] as const;
