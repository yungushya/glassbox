import { useEffect, useRef } from 'react';

import { usePathname } from 'next/navigation';

import { scrollToTop } from '@/lib/smoothScroll';

export const useRouteScroll = () => {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const isHistoryNavigation = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname === previousPathname.current) return;

      isHistoryNavigation.current = true;
    };

    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;

    previousPathname.current = pathname;

    if (isHistoryNavigation.current) {
      isHistoryNavigation.current = false;
      return;
    }

    scrollToTop();
  }, [pathname]);
};
