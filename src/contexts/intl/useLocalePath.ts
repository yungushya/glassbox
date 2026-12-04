import { localizePath } from '@/lib/localePath';

import { useIntl } from './useIntl';

export const useLocalePath = () => {
  const { locale } = useIntl();

  return (path: string) => localizePath(path, locale);
};
