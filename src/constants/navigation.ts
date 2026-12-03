import type { MessagePath } from '@/types/intl';

import { ROUTES } from './routes';

export const MAIN_ID = 'main';

export const SECTION_IDS = {
  intro: 'intro',
  how: 'how',
  proof: 'proof'
} as const;

export const LANDING_SECTION_IDS = [
  SECTION_IDS.intro,
  SECTION_IDS.how,
  SECTION_IDS.proof
] as const;

interface INavItem {
  id: string;
  href: string;
  label: MessagePath;
  isSecondary?: true;
}

export const NAV_ITEMS = [
  {
    id: SECTION_IDS.how,
    href: `${ROUTES.home}#${SECTION_IDS.how}`,
    label: 'nav.how',
    isSecondary: true
  },
  { id: 'orders', href: ROUTES.orders, label: 'nav.orders' },
  { id: 'workflow', href: ROUTES.workflow, label: 'nav.workflow' },
  { id: 'stack', href: ROUTES.stack, label: 'nav.stack' },
  { id: 'design', href: ROUTES.design, label: 'nav.design', isSecondary: true }
] as const satisfies readonly INavItem[];
