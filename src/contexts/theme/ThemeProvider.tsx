'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

import type { ReactNode } from 'react';

import { THEME_MODES } from '@/constants/theme';

interface IThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider = ({ children }: IThemeProviderProps) => (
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
