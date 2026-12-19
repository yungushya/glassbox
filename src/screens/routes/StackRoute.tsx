import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { TLocale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { STACK_ITEMS } from '@/data/stack';

import { buildStackRows } from '@/modules/stack/lib/buildStackRows';
import type { IPackageManifest } from '@/modules/stack/types/stack.types';

import { StackScreen } from '@/screens/stack/StackScreen';

import manifest from '../../../package.json';

export const buildStackMetadata = async (
  locale: TLocale
): Promise<Metadata> => {
  const messages = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: ROUTES.stack,
    title: messages.meta.stackTitle,
    description: messages.meta.stackDescription,
    noIndex: true
  });
};

export const StackRoute = () => {
  const rows = buildStackRows(STACK_ITEMS, manifest as IPackageManifest);

  return <StackScreen rows={rows} />;
};
