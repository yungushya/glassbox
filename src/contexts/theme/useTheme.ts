'use client';

import { useTheme as useNextTheme } from 'next-themes';

import { getAppliedTheme, getOppositeTheme } from '@/lib/theme';
import { type IThemeOrigin, runThemeTransition } from '@/lib/themeTransition';

export const useTheme = () => {
  const { setTheme } = useNextTheme();

  const toggleTheme = (origin?: IThemeOrigin) =>
    runThemeTransition(() => {
      setTheme(getOppositeTheme(getAppliedTheme()));
    }, origin);

  return { toggleTheme };
};
