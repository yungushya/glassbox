'use client';

import { useTheme as useNextTheme } from 'next-themes';

import { type IThemeOrigin, runThemeTransition } from '@/lib/themeTransition';

import type { TThemeMode } from '@/constants/theme';

export const useTheme = () => {
  const { theme, resolvedTheme, setTheme } = useNextTheme();

  const changeTheme = (mode: TThemeMode, origin?: IThemeOrigin) => {
    runThemeTransition(() => {
      setTheme(mode);
    }, origin);
  };

  return {
    theme: theme as TThemeMode | undefined,
    resolvedTheme: resolvedTheme as 'light' | 'dark' | undefined,
    setTheme: changeTheme
  };
};
