import { useEffect, useId, useRef } from 'react';

import { scrollToTarget } from '@/lib/smoothScroll';

import { useSettleScroll } from '@/hooks/useSettleScroll';

import { XRAY_SELECTOR } from '@/modules/glass/constants/layout';
import { useGlassStore } from '@/modules/glass/store/glassStore';

export const useGlassCard = (
  groupId: string,
  firstBlockId: string,
  onHeight: (id: string, height: number) => void,
  isVisible: boolean
) => {
  const ref = useRef<HTMLElement>(null);
  const collapseRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const isCollapsed = useGlassStore((state) =>
    state.collapsedIds.includes(groupId)
  );
  const toggleCollapsed = useGlassStore((state) => state.toggleCollapsed);

  useEffect(() => {
    const element = ref.current;
    const collapse = collapseRef.current;
    const scroller = scrollRef.current;

    if (!element || !collapse || !scroller) return;

    const report = () => {
      const chrome = element.offsetHeight - collapse.offsetHeight;

      onHeight(groupId, isCollapsed ? chrome : chrome + scroller.scrollHeight);
    };

    const observer = new ResizeObserver(report);

    report();
    observer.observe(element);
    observer.observe(scroller);

    if (scroller.firstElementChild)
      observer.observe(scroller.firstElementChild);

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.target === collapse) report();
    };

    collapse.addEventListener('transitionend', onTransitionEnd);

    return () => {
      observer.disconnect();
      collapse.removeEventListener('transitionend', onTransitionEnd);
    };
  }, [groupId, isCollapsed, onHeight]);

  useSettleScroll(scrollRef, `${isVisible}-${isCollapsed}`);

  const onToggle = () => toggleCollapsed(groupId);

  const onCollapse = () => {
    toggleCollapsed(groupId);
    toggleRef.current?.focus();
  };

  const onToBlock = () => {
    const target = Array.from(
      document.querySelectorAll<HTMLElement>(XRAY_SELECTOR)
    ).find((element) => element.dataset.xrayId === firstBlockId);

    if (target) scrollToTarget(target);
  };

  return {
    ref,
    collapseRef,
    scrollRef,
    toggleRef,
    titleId,
    bodyId,
    isCollapsed,
    onToggle,
    onCollapse,
    onToBlock
  };
};
