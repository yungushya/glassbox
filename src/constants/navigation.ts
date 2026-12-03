import type { MessagePath } from '@/types/intl';

import { ROUTES } from './routes';

export const MAIN_ID = 'main';

export const SECTION_IDS = {
  intro: 'intro',
  how: 'how',
  author: 'author'
} as const;

export const LANDING_SECTION_IDS = [
  SECTION_IDS.intro,
  SECTION_IDS.how,
  SECTION_IDS.author
] as const;

interface INavItem {
  id: string;
  href: string;
  label: MessagePath;
}

export const NAV_ITEMS = [
  {
    id: SECTION_IDS.how,
    href: `${ROUTES.home}#${SECTION_IDS.how}`,
    label: 'nav.how'
  },
  {
    id: SECTION_IDS.author,
    href: `${ROUTES.home}#${SECTION_IDS.author}`,
    label: 'nav.author'
  },
  { id: 'design', href: ROUTES.design, label: 'nav.design' }
] as const satisfies readonly INavItem[];
