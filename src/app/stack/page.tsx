import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { STACK_ITEMS } from '@/data/stack';

import { buildStackRows } from '@/modules/stack/lib/buildStackRows';
import type { IPackageManifest } from '@/modules/stack/types/stack.types';

import { StackScreen } from '@/screens';

import manifest from '../../../package.json';

export const generateMetadata = async (): Promise<Metadata> => {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return {
    title: messages.meta.stackTitle,
    description: messages.meta.stackDescription,
    alternates: { canonical: ROUTES.stack }
  };
};

export default function StackPage() {
  const rows = buildStackRows(STACK_ITEMS, manifest as IPackageManifest);

  return <StackScreen rows={rows} />;
}
