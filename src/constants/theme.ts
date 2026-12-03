export const THEME_MODES = ['light', 'dark', 'system'] as const;

export type TThemeMode = (typeof THEME_MODES)[number];
