import { useEffect, useRef } from 'react';

import { usePathname } from 'next/navigation';

import { restoreScroll } from '@/lib/restoreScroll';
import {
  getRouteKey,
  readScrollPosition,
  saveScrollPosition
} from '@/lib/scrollMemory';
import { scrollToTop } from '@/lib/smoothScroll';

const PENDING_RESET_MS = 1500;

const isRestoreNavigation = () => {
  const entry = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined;

  return entry?.type === 'reload' || entry?.type === 'back_forward';
};

const isInternalNavigation = (event: MouseEvent) => {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }

  if (!(event.target instanceof Element)) return false;

  const link = event.target.closest('a[href]');

  if (!(link instanceof HTMLAnchorElement)) return false;
  if (link.target && link.target !== '_self') return false;
  if (link.origin !== window.location.origin) return false;

  return link.pathname !== window.location.pathname;
};

export const useRouteScroll = () => {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const isHistoryNavigation = useRef(false);
  const cancelRestore = useRef<(() => void) | null>(null);
  const isPending = useRef(false);
  const memory = useRef({ key: '', top: 0 });
  const pendingTimer = useRef(0);

  useEffect(() => {
    const previous = window.history.scrollRestoration;

    window.history.scrollRestoration = 'manual';
    memory.current = {
      key: getRouteKey(window.location),
      top: window.scrollY
    };

    if (isRestoreNavigation()) {
      const saved = readScrollPosition(memory.current.key);

      if (saved !== null) cancelRestore.current = restoreScroll(saved);
    }

    const markPending = () => {
      isPending.current = true;
      window.clearTimeout(pendingTimer.current);
      pendingTimer.current = window.setTimeout(() => {
        isPending.current = false;
      }, PENDING_RESET_MS);
    };

    const onScroll = () => {
      if (isPending.current) return;

      memory.current = {
        key: getRouteKey(window.location),
        top: window.scrollY
      };
    };

    const onClick = (event: MouseEvent) => {
      if (!isInternalNavigation(event)) return;

      saveScrollPosition(getRouteKey(window.location), window.scrollY);
      markPending();
    };

    const onPopState = () => {
      if (window.location.pathname === previousPathname.current) return;

      saveScrollPosition(memory.current.key, memory.current.top);
      isHistoryNavigation.current = true;
      markPending();
    };

    const onPageHide = () =>
      saveScrollPosition(getRouteKey(window.location), window.scrollY);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPopState);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('click', onClick, true);

    return () => {
      window.history.scrollRestoration = previous;
      window.clearTimeout(pendingTimer.current);
      cancelRestore.current?.();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;

    previousPathname.current = pathname;
    isPending.current = false;
    window.clearTimeout(pendingTimer.current);
    cancelRestore.current?.();
    cancelRestore.current = null;

    const key = getRouteKey(window.location);

    if (isHistoryNavigation.current) {
      isHistoryNavigation.current = false;
      cancelRestore.current = restoreScroll(readScrollPosition(key) ?? 0);
      memory.current = { key, top: readScrollPosition(key) ?? 0 };

      return;
    }

    scrollToTop();
    memory.current = { key, top: 0 };
  }, [pathname]);
};
