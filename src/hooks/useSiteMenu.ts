import { useEffect, useRef, useState } from 'react';

import { usePathname } from '@/contexts/intl';

import { FOCUSABLE_SELECTOR, getTrapTarget } from '@/lib/focusTrap';
import { isLocaleSwitching, readLocaleState } from '@/lib/localeSwitch';
import { pauseSmoothScroll, resumeSmoothScroll } from '@/lib/smoothScroll';

import { useLocaleState } from '@/hooks/useLocaleState';
import { useMediaQuery } from '@/hooks/useMediaQuery';

import { HEADER_MENU_ID, RAIL_QUERY } from '@/constants/header';

const MAX_FOCUS_FRAMES = 12;

const MENU_STATE_KEY = 'site-menu-open';

const getPanel = () => document.getElementById(HEADER_MENU_ID);

const getPanelItems = () =>
  Array.from(
    getPanel()?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []
  ).filter((item) => item.getClientRects().length > 0);

const makeBackgroundInert = (panel: HTMLElement) => {
  const inerted: HTMLElement[] = [];
  let node: HTMLElement | null = panel;

  while (node && node !== document.body) {
    const current: HTMLElement = node;

    Array.from(current.parentElement?.children ?? []).forEach((sibling) => {
      if (
        sibling === current ||
        !(sibling instanceof HTMLElement) ||
        sibling.inert
      )
        return;

      sibling.inert = true;
      inerted.push(sibling);
    });

    node = current.parentElement;
  }

  return () => inerted.forEach((item) => (item.inert = false));
};

const lockScroll = () => {
  const root = document.documentElement;
  const gap = window.innerWidth - root.clientWidth;
  const previous = {
    rootOverflow: root.style.overflow,
    bodyOverflow: document.body.style.overflow,
    bodyPadding: document.body.style.paddingRight
  };

  root.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  if (gap > 0) document.body.style.paddingRight = `${gap}px`;
  pauseSmoothScroll();

  return () => {
    root.style.overflow = previous.rootOverflow;
    document.body.style.overflow = previous.bodyOverflow;
    document.body.style.paddingRight = previous.bodyPadding;
    resumeSmoothScroll();
  };
};

export const useSiteMenu = () => {
  const pathname = usePathname();
  const isDesktop = useMediaQuery(RAIL_QUERY);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState(() => ({
    path: pathname,
    isOpen: readLocaleState<boolean>(MENU_STATE_KEY) ?? false
  }));

  if (state.path !== pathname || (isDesktop && state.isOpen))
    setState({ path: pathname, isOpen: false });

  const [wasDesktop, setWasDesktop] = useState(isDesktop);
  const [isInstant, setInstant] = useState(isLocaleSwitching);

  if (wasDesktop !== isDesktop) {
    setWasDesktop(isDesktop);
    setInstant(true);
  }

  const isOpen = state.path === pathname && state.isOpen && !isDesktop;

  useLocaleState(MENU_STATE_KEY, isOpen);

  const close = () => setState({ path: pathname, isOpen: false });

  const toggle = () => setState({ path: pathname, isOpen: !isOpen });

  useEffect(() => {
    if (!isInstant) return;

    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setInstant(false));
    });

    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [isInstant]);

  useEffect(() => {
    if (!isOpen) return;

    const panel = getPanel();

    if (!panel) return;

    const restoreInert = makeBackgroundInert(panel);
    const restoreScroll = lockScroll();
    const button = buttonRef.current;

    return () => {
      restoreInert();
      restoreScroll();
      button?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    let frame = 0;
    let attempts = 0;

    const focusFirst = () => {
      const first =
        getPanel()?.querySelector<HTMLElement>('[data-menu-initial-focus]') ??
        getPanelItems()[0];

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
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setState({ path: pathname, isOpen: false });

        return;
      }

      if (event.key !== 'Tab') return;

      const target = getTrapTarget(
        getPanelItems(),
        document.activeElement,
        event.shiftKey
      );

      if (!target) return;

      event.preventDefault();
      target.focus();
    };

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, pathname]);

  return {
    buttonRef,
    isOpen,
    isDesktop,
    isInstant,
    isPanelOpen: isOpen || isDesktop,
    close,
    toggle
  };
};
