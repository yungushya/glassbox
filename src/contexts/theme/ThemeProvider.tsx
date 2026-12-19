'use client';

import { type ReactNode, useEffect } from 'react';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

import { startThemeGuard } from '@/lib/themeGuard';

import { THEME_MODES } from '@/constants/theme';

interface IThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider = ({ children }: IThemeProviderProps) => {
  useEffect(() => {
    startThemeGuard();
  }, []);

  return (
    <NextThemesProvider
      attribute='class'
      defaultTheme='system'
      themes={[...THEME_MODES]}
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
};
