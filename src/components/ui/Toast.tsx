'use client';

import { createContext, use } from 'react';

import { X } from 'lucide-react';
import type { ReactNode } from 'react';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { useHeldValue } from '@/hooks/useHeldValue';
import { useToastQueue } from '@/hooks/useToastQueue';

import { IconButton } from './IconButton';
import { Typography } from './Typography';

interface IToastContext {
  show: (message: string) => void;
}

const ToastContext = createContext<IToastContext | null>(null);

export const useToast = () => {
  const context = use(ToastContext);

  if (!context) throw new Error('useToast requires ToastProvider');

  return context;
};

interface IToastProviderProps {
  children: ReactNode;
}

export const ToastProvider = ({ children }: IToastProviderProps) => {
  const { t } = useIntl();
  const { toast, isOpen, show, hide, onPause, onResume } = useToastQueue();
  const message = useHeldValue(toast?.message);

  return (
    <ToastContext value={{ show }}>
      {children}

      <div
        role='status'
        aria-live='polite'
        className='pointer-events-none fixed right-4 bottom-4 left-4 z-(--z-toast) grid justify-items-center sm:right-auto sm:left-6 sm:w-max sm:max-w-sm sm:justify-items-start'
      >
        {toast && (
          <div
            key={toast.id}
            data-testid='toast'
            data-state={isOpen ? 'open' : 'closed'}
            onMouseEnter={onPause}
            onMouseLeave={onResume}
            onFocus={onPause}
            onBlur={onResume}
            className={cn(
              'pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-md border border-border-strong bg-raised py-2 pr-2 pl-4 shadow-hard',
              isOpen ? 'animate-toast-in' : 'animate-toast-out'
            )}
          >
            <Typography
              variant='body'
              tone='text'
              className='min-w-0 flex-1 wrap-anywhere'
            >
              {message}
            </Typography>

            <IconButton
              aria-label={t('toast.close')}
              onClick={hide}
            >
              <X
                aria-hidden='true'
                className='size-5'
              />
            </IconButton>
          </div>
        )}
      </div>
    </ToastContext>
  );
};
