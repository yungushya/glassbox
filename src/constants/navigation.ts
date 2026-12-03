import type { MessagePath } from '@/types/intl';

import { ROUTES } from './routes';

export const MAIN_ID = 'main';

interface INavItem {
  id: string;
  href: string;
  label: MessagePath;
}

export const NAV_ITEMS = [
  { id: 'design', href: ROUTES.design, label: 'nav.design' }
] as const satisfies readonly INavItem[];
