'use client';

import { useRef } from 'react';

import { Monitor, Moon, Sun } from 'lucide-react';

import { IntlText, useIntl } from '@/contexts/intl';
import { useTheme } from '@/contexts/theme';

import { useMounted } from '@/hooks/useMounted';

import { THEME_MODES, type TThemeMode } from '@/constants/theme';

import { SegmentedControl } from '@/components/ui';

const ICONS = {
  light: Sun,
  dark: Moon,
  system: Monitor
} as const;

const VIEW_TRANSITION_NAME = 'theme-switcher';

const OPTIONS = THEME_MODES.map((mode) => {
  const Icon = ICONS[mode];

  return {
    value: mode,
    label: (
      <>
        <Icon
          aria-hidden='true'
          className='size-4 shrink-0'
        />
        <IntlText path={`theme.${mode}`} />
      </>
    )
  };
});

export const ThemeSwitcher = () => {
  const { t } = useIntl();
  const { theme, setTheme } = useTheme();
  const isMounted = useMounted();
  const switcherRef = useRef<HTMLDivElement>(null);

  const onChange = async (mode: TThemeMode, element: HTMLButtonElement) => {
    const rect = element.getBoundingClientRect();
    const switcher = switcherRef.current;

    if (switcher) switcher.style.viewTransitionName = VIEW_TRANSITION_NAME;

    try {
      await setTheme(mode, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    } finally {
      if (switcher) switcher.style.viewTransitionName = '';
    }
  };

  return (
    <SegmentedControl
      ref={switcherRef}
      aria-label={t('theme.label')}
      options={OPTIONS}
      value={isMounted ? theme : undefined}
      onChange={(mode, element) => {
        void onChange(mode, element);
      }}
    />
  );
};
