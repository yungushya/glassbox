'use client';

import { useRouteScroll } from '@/hooks/useRouteScroll';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export const SmoothScroll = () => {
  useSmoothScroll();
  useRouteScroll();

  return null;
};
