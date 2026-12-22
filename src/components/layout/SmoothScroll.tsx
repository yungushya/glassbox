'use client';

import { useLocaleSwitchSettle } from '@/hooks/useLocaleSwitchSettle';
import { useRouteScroll } from '@/hooks/useRouteScroll';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export const SmoothScroll = () => {
  useSmoothScroll();
  useRouteScroll();
  useLocaleSwitchSettle();

  return null;
};
