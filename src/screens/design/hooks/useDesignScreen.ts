import { useRef } from 'react';

import { useActiveSection } from '@/hooks/useActiveSection';
import { useReveal } from '@/hooks/useReveal';

import { SECTION_IDS } from '@/screens/design/constants';

export const useDesignScreen = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const activeId = useActiveSection(SECTION_IDS);

  useReveal(rootRef);

  return { rootRef, activeId };
};
