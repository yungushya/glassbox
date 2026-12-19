import { useEffect, useId, useRef, useState } from 'react';

const CLAMP_PROPERTY = 'max-height';

const hasTransition = (element: HTMLElement) =>
  parseFloat(getComputedStyle(element).transitionDuration) > 0;

export const useClampedField = () => {
  const ref = useRef<HTMLElement>(null);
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

  const onToggle = () => {
    const element = ref.current;
    const next = !isExpanded;

    setIsExpanded(next);

    if (!element) return;

    if (!hasTransition(element)) {
      element.style.maxHeight = next ? 'none' : '';

      return;
    }

    const onEnd = (event: TransitionEvent) => {
      if (event.target !== element || event.propertyName !== CLAMP_PROPERTY)
        return;

      element.removeEventListener('transitionend', onEnd);
      element.style.maxHeight = next ? 'none' : '';
    };

    const from = element.offsetHeight;

    element.style.maxHeight = '';

    const to = next
      ? `${element.scrollHeight}px`
      : getComputedStyle(element).maxHeight;

    element.style.maxHeight = `${from}px`;
    void element.offsetHeight;
    element.addEventListener('transitionend', onEnd);
    element.style.maxHeight = to;
  };

  return {
    ref,
    bodyId,
    isExpanded,
    canToggle: isClamped || isExpanded,
    onToggle
  };
};
