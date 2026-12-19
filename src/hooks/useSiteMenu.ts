import { useEffect, useRef, useState } from 'react';

import { usePathname } from '@/contexts/intl';

import { FOCUSABLE_SELECTOR, getTrapTarget } from '@/lib/focusTrap';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { DESKTOP_QUERY } from '@/constants/glass';
import { HEADER_MENU_ID } from '@/constants/header';

const MAX_FOCUS_FRAMES = 12;

const getPanelItems = () =>
  Array.from(
    document
      .getElementById(HEADER_MENU_ID)
      ?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []
  );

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
    if (!isOpen || isDesktop) return;

    let frame = 0;
    let attempts = 0;

    const focusFirst = () => {
      const first = getPanelItems()[0];

      first?.focus();
      attempts += 1;

      if (
        first &&
        document.activeElement !== first &&
        attempts < MAX_FOCUS_FRAMES
      )
        frame = requestAnimationFrame(focusFirst);
    };

    frame = requestAnimationFrame(focusFirst);

    return () => cancelAnimationFrame(frame);
  }, [isOpen, isDesktop]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setState({ path: pathname, isOpen: false });
        buttonRef.current?.focus();

        return;
      }

      if (event.key !== 'Tab' || isDesktop || !buttonRef.current) return;

      const target = getTrapTarget(
        [buttonRef.current, ...getPanelItems()],
        document.activeElement,
        event.shiftKey
      );

      if (!target) return;

      event.preventDefault();
      target.focus();
    };

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isDesktop, pathname]);

  return { buttonRef, isOpen, isPanelOpen: isOpen || isDesktop, close, toggle };
};
