'use client';

import { useTheme as useNextTheme } from 'next-themes';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { Toaster as SonnerToaster } from 'sonner';

import { useIntl } from '@/contexts/intl';

const TOAST_DURATION_MS = 5000;

export const Toaster = () => {
  const { t } = useIntl();
  const { resolvedTheme } = useNextTheme();

  return (
    <SonnerToaster
      position='bottom-center'
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      duration={TOAST_DURATION_MS}
      visibleToasts={1}
      closeButton={false}
      offset='1rem'
      mobileOffset='1rem'
      containerAriaLabel={t('toast.label')}
      className='z-(--z-toast)!'
      icons={{
        success: (
          <CircleCheck
            aria-hidden='true'
            className='size-5 text-accent-text'
          />
        ),
        error: (
          <CircleAlert
            aria-hidden='true'
            className='size-5 text-error'
          />
        )
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'frame-card flex w-full items-center gap-3 rounded-md border-border-strong bg-raised p-4 font-body text-body text-text shadow-hard',
          icon: 'flex shrink-0',
          content: 'min-w-0 wrap-anywhere',
          error: 'border-error'
        }
      }}
    />
  );
};
