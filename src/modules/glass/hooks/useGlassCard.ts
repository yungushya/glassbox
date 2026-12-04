import { useEffect, useId, useRef } from 'react';

import { scrollToTarget } from '@/lib/smoothScroll';

import { XRAY_SELECTOR } from '../constants/layout';
import { useGlassStore } from '../store/glassStore';

export const useGlassCard = (
  groupId: string,
  firstBlockId: string,
  onHeight: (id: string, height: number) => void
) => {
  const ref = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const isCollapsed = useGlassStore((state) =>
    state.collapsedIds.includes(groupId)
  );
  const toggleCollapsed = useGlassStore((state) => state.toggleCollapsed);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    const scroller = scrollRef.current;

    const report = () => {
      if (!scroller) return;

      onHeight(
        groupId,
        element.offsetHeight - scroller.clientHeight + scroller.scrollHeight
      );
    };

    const observer = new ResizeObserver(report);

    observer.observe(element);

    if (scroller) observer.observe(scroller);
    element.addEventListener('transitionend', report);

    return () => {
      observer.disconnect();
      element.removeEventListener('transitionend', report);
    };
  }, [groupId, onHeight]);

  const onToggle = () => toggleCollapsed(groupId);

  const onToBlock = () => {
    const target = Array.from(
      document.querySelectorAll<HTMLElement>(XRAY_SELECTOR)
    ).find((element) => element.dataset.xrayId === firstBlockId);

    if (target) scrollToTarget(target);
  };

  return { ref, scrollRef, titleId, bodyId, isCollapsed, onToggle, onToBlock };
};
