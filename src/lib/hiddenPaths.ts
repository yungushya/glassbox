import { routing } from '@/contexts/intl/routing';

import type { TLocale } from '@/types/intl';

import { HIDDEN_ROOTS } from '@/config/hiddenPages';

export const MISSING_SEGMENT = '__missing';

const splitLocale = (pathname: string) => {
  const [, first = '', ...rest] = pathname.split('/');
  const locale = routing.locales.find((item) => item === first);

  return {
    locale: locale ?? routing.defaultLocale,
    path: `/${(locale ? rest : [first, ...rest]).join('/')}`
  };
};

export const getPathLocale = (pathname: string): TLocale =>
  splitLocale(pathname).locale;

export const isHiddenPath = (pathname: string) => {
  const { path } = splitLocale(pathname);

  return HIDDEN_ROOTS.some(
    (root) => path === root || path.startsWith(`${root}/`)
  );
};
