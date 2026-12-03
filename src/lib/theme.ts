import type { TAppliedTheme } from '@/types/theme.types';

export const getOppositeTheme = (current: TAppliedTheme): TAppliedTheme =>
  current === 'dark' ? 'light' : 'dark';

export const getAppliedTheme = (): TAppliedTheme =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';
