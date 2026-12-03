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
  const titleId = useId();
  const bodyId = useId();
  const isCollapsed = useGlassStore((state) =>
    state.collapsedIds.includes(groupId)
  );
  const toggleCollapsed = useGlassStore((state) => state.toggleCollapsed);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    const observer = new ResizeObserver(() =>
      onHeight(groupId, element.offsetHeight)
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [groupId, onHeight]);

  const onToggle = () => toggleCollapsed(groupId);

  const onToBlock = () => {
    const target = Array.from(
      document.querySelectorAll<HTMLElement>(XRAY_SELECTOR)
    ).find((element) => element.dataset.xrayId === firstBlockId);

    if (target) scrollToTarget(target);
  };

  return { ref, titleId, bodyId, isCollapsed, onToggle, onToBlock };
};
