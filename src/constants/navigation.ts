import type { TMessagePath } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

export const MAIN_ID = 'main';

export const SECTION_IDS = {
  intro: 'intro',
  glass: 'glass',
  how: 'how'
} as const;

export const LANDING_SECTION_IDS = [
  SECTION_IDS.intro,
  SECTION_IDS.glass,
  SECTION_IDS.how
] as const;

interface INavItem {
  id: string;
  href: string;
  label: TMessagePath;
}

export const NAV_ITEMS = [
  { id: 'orders', href: ROUTES.orders, label: 'nav.orders' }
] as const satisfies readonly INavItem[];
