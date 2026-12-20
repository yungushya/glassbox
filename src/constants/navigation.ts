import { ClipboardList, type LucideIcon } from 'lucide-react';

import type { TMessagePath } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

export const MAIN_ID = 'main';

export const SECTION_IDS = {
  intro: 'intro',
  glass: 'glass',
  how: 'how'
} as const;

interface INavItem {
  id: string;
  href: string;
  label: TMessagePath;
  icon: LucideIcon;
}

export const NAV_ITEMS = [
  {
    id: 'orders',
    href: ROUTES.orders,
    label: 'nav.orders',
    icon: ClipboardList
  }
] as const satisfies readonly INavItem[];
