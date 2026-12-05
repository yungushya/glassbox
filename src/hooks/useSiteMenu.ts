import { useEffect, useRef, useState } from 'react';

import { usePathname } from '@/contexts/intl';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { DESKTOP_QUERY } from '@/constants/glass';

export const useSiteMenu = () => {
  const pathname = usePathname();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState({ path: pathname, isOpen: false });

  if (state.path !== pathname) setState({ path: pathname, isOpen: false });

  const isOpen = state.path === pathname && state.isOpen;

  const close = () => {
    setState({ path: pathname, isOpen: false });
    buttonRef.current?.focus();
  };

  const toggle = () => setState({ path: pathname, isOpen: !isOpen });

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      setState({ path: pathname, isOpen: false });
      buttonRef.current?.focus();
    };

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, pathname]);

  return { buttonRef, isOpen, isPanelOpen: isOpen || isDesktop, close, toggle };
};
