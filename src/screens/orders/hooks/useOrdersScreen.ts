import { useRef } from 'react';

import { useReveal } from '@/hooks/useReveal';

export const useOrdersScreen = () => {
  const rootRef = useRef<HTMLDivElement>(null);

  useReveal(rootRef);

  return { rootRef };
};
