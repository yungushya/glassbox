import type { TAppliedTheme } from '@/types/theme.types';

import { THEME_STORAGE_KEY } from '@/constants/theme';

export const resolveStoredTheme = (
  stored: string | null,
  isSystemDark: boolean
): TAppliedTheme => {
  if (stored === 'dark' || stored === 'light') return stored;

  return isSystemDark ? 'dark' : 'light';
};

const readTheme = (): TAppliedTheme => {
  let stored: string | null = null;

  try {
    stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    stored = null;
  }

  return resolveStoredTheme(
    stored,
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
};

const syncTheme = () => {
  const root = document.documentElement;
  const theme = readTheme();
  const opposite = theme === 'dark' ? 'light' : 'dark';

  if (!root.classList.contains(theme)) root.classList.add(theme);
  if (root.classList.contains(opposite)) root.classList.remove(opposite);
  if (root.style.colorScheme !== theme) root.style.colorScheme = theme;
};

let isGuarding = false;

export const startThemeGuard = () => {
  if (isGuarding) return;

  isGuarding = true;

  new MutationObserver(syncTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style']
  });
};
