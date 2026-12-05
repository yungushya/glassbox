import type { TMessagePath } from '@/types/intl';

import { ROUTES } from './routes';

export const MAIN_ID = 'main';

export const SECTION_IDS = {
  intro: 'intro',
  glass: 'glass',
  how: 'how',
  proof: 'proof'
} as const;

export const LANDING_SECTION_IDS = [
  SECTION_IDS.intro,
  SECTION_IDS.glass,
  SECTION_IDS.how,
  SECTION_IDS.proof
] as const;

interface INavItem {
  id: string;
  href: string;
  label: TMessagePath;
}

export const NAV_ITEMS = [
  { id: 'orders', href: ROUTES.orders, label: 'nav.orders' },
  { id: 'workflow', href: ROUTES.workflow, label: 'nav.workflow' },
  { id: 'stack', href: ROUTES.stack, label: 'nav.stack' }
] as const satisfies readonly INavItem[];
