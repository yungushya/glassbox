import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { TLocale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { DesignScreen } from '@/screens/design/DesignScreen';

export const buildDesignMetadata = async (
  locale: TLocale
): Promise<Metadata> => {
  const messages = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: ROUTES.design,
    title: messages.meta.designTitle,
    noIndex: true
  });
};

export const DesignRoute = () => <DesignScreen />;
