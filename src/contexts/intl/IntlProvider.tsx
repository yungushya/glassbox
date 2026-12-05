'use client';

import { NextIntlClientProvider } from 'next-intl';

import type { ReactNode } from 'react';

import type { TLocale } from '@/types/intl';

import { DEFAULT_TIME_ZONE } from '@/constants/intl';

import type ru from '@/messages/ru.json';

interface IIntlProviderProps {
  locale: TLocale;
  messages: typeof ru;
  children: ReactNode;
}

export const IntlProvider = ({
  locale,
  messages,
  children
}: IIntlProviderProps) => (
  <NextIntlClientProvider
    locale={locale}
    messages={messages}
    timeZone={DEFAULT_TIME_ZONE}
  >
    {children}
  </NextIntlClientProvider>
);
