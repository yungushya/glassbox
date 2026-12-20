import { useRef } from 'react';

import { useReveal } from '@/hooks/useReveal';

export const useHomeScreen = () => {
  const rootRef = useRef<HTMLDivElement>(null);

  useReveal(rootRef);

  return { rootRef };
};
