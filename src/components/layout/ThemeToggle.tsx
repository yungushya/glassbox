'use client';

import { Moon, Sun } from 'lucide-react';

import { useIntl } from '@/contexts/intl';
import { useTheme } from '@/contexts/theme';

import { Button } from '@/components/ui';

export const ThemeToggle = () => {
  const { t } = useIntl();
  const { toggleTheme } = useTheme();

  return (
    <Button
      variant='secondary'
      aria-label={t('theme.toggle')}
      className='size-11 shrink-0 px-0'
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();

        void toggleTheme({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        });
      }}
    >
      <Sun
        aria-hidden='true'
        className='hidden size-5 dark:block'
      />

      <Moon
        aria-hidden='true'
        className='size-5 dark:hidden'
      />
    </Button>
  );
};
