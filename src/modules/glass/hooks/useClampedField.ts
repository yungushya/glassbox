import { useEffect, useId, useRef, useState } from 'react';

export const useClampedField = () => {
  const ref = useRef<HTMLDivElement>(null);
  const bodyId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element || isExpanded) return;

    const measure = () =>
      setIsClamped(element.scrollHeight > element.clientHeight + 1);
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(element);

    return () => observer.disconnect();
  }, [isExpanded]);

  const onToggle = () => setIsExpanded((prev) => !prev);

  return {
    ref,
    bodyId,
    isExpanded,
    canToggle: isClamped || isExpanded,
    onToggle
  };
};
