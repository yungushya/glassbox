import type { Locale } from '@/types/intl';

import { LOCALE_PREFIXES, OTHER_LOCALE } from '@/constants/intl';

const EN_PREFIX = LOCALE_PREFIXES.en;

const splitSuffix = (path: string) => {
  const index = path.search(/[?#]/);

  if (index === -1) return { pathname: path, suffix: '' };

  return { pathname: path.slice(0, index), suffix: path.slice(index) };
};

export const getPathLocale = (pathname: string): Locale =>
  pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? 'en' : 'ru';

export const stripLocale = (pathname: string) => {
  if (getPathLocale(pathname) !== 'en') return pathname;

  return pathname.slice(EN_PREFIX.length) || '/';
};

export const isInternalPath = (href: string) =>
  href.startsWith('/') && !href.startsWith('//');

export const localizePath = (path: string, locale: Locale) => {
  if (!isInternalPath(path)) return path;

  const { pathname, suffix } = splitSuffix(path);
  const bare = stripLocale(pathname);
  const prefix = LOCALE_PREFIXES[locale];

  if (!prefix) return `${bare}${suffix}`;

  return `${bare === '/' ? prefix : `${prefix}${bare}`}${suffix}`;
};

export const getAlternatePath = (pathname: string, search = '') => {
  const target = OTHER_LOCALE[getPathLocale(pathname)];

  return {
    locale: target,
    href: `${localizePath(pathname, target)}${search}`
  };
};
