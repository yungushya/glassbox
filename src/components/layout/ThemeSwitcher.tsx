'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import type { MouseEvent } from 'react';

import { IntlText, useIntl } from '@/contexts/intl';
import { useTheme } from '@/contexts/theme';

import { cn } from '@/lib/cn';

import { useMounted } from '@/hooks/useMounted';

import { THEME_MODES, type TThemeMode } from '@/constants/theme';

const ICONS = {
  light: Sun,
  dark: Moon,
  system: Monitor
} as const;

export const ThemeSwitcher = () => {
  const { t } = useIntl();
  const { theme, setTheme } = useTheme();
  const isMounted = useMounted();

  const onSelect = (mode: TThemeMode, event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();

    setTheme(mode, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    });
  };

  return (
    <div
      role='group'
      aria-label={t('theme.label')}
      className='inline-flex flex-wrap gap-2'
    >
      {THEME_MODES.map((mode) => {
        const Icon = ICONS[mode];
        const isActive = isMounted && theme === mode;

        return (
          <button
            key={mode}
            type='button'
            aria-pressed={isActive}
            onClick={(event) => {
              onSelect(mode, event);
            }}
            className={cn(
              'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border-2 border-border-strong px-4 font-semibold text-text transition-colors duration-(--duration-fast) ease-base',
              isActive &&
                'border-accent-fill bg-accent-fill text-on-accent-fill'
            )}
          >
            <Icon
              aria-hidden='true'
              className='size-4 shrink-0'
            />
            <IntlText path={`theme.${mode}`} />
          </button>
        );
      })}
    </div>
  );
};
