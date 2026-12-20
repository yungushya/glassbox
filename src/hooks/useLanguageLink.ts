import { useRouter } from 'next/navigation';

import type { MouseEvent } from 'react';

import { getPathname, usePathname } from '@/contexts/intl';

import { useUrlSearch } from '@/hooks/useUrlSearch';

import type { TLocale } from '@/types/intl';

export const useLanguageLink = (target: TLocale) => {
  const router = useRouter();
  const pathname = usePathname();
  const search = useUrlSearch();
  const href = `${getPathname({ href: pathname, locale: target })}${search}`;

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    router.replace(`${href}${window.location.hash}`, { scroll: false });
  };

  return { href, onClick };
};
