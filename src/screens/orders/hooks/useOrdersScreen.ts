import { useRef } from 'react';

import { useActiveSection } from '@/hooks/useActiveSection';
import { useReveal } from '@/hooks/useReveal';

export const useOrdersScreen = (sectionIds: readonly string[]) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const activeId = useActiveSection(sectionIds);

  useReveal(rootRef);

  return { rootRef, activeId };
};
