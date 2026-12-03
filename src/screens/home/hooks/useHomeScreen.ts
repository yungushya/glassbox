import { useRef } from 'react';

import { useActiveSection } from '@/hooks/useActiveSection';
import { useReveal } from '@/hooks/useReveal';

import { LANDING_SECTION_IDS } from '@/constants/navigation';

export const useHomeScreen = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const activeId = useActiveSection(LANDING_SECTION_IDS);

  useReveal(rootRef);

  return { rootRef, activeId };
};
