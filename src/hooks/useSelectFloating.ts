import { useEffect } from 'react';

import {
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating
} from '@floating-ui/react-dom';

const VIEWPORT_PADDING_PX = 8;

const GAP_PX = 8;

export const useSelectFloating = (isOpen: boolean) => {
  const { refs, elements, floatingStyles, placement, update } = useFloating({
    strategy: 'fixed',
    placement: 'bottom-start',
    middleware: [
      offset(GAP_PX),
      flip({ padding: VIEWPORT_PADDING_PX }),
      shift({ padding: VIEWPORT_PADDING_PX }),
      size({
        padding: VIEWPORT_PADDING_PX,
        apply: ({ availableHeight, rects, elements: floatingElements }) => {
          floatingElements.floating.style.width = `${rects.reference.width}px`;
          floatingElements.floating.style.maxHeight = `${Math.max(availableHeight, 0)}px`;
        }
      })
    ]
  });

  const { reference, floating } = elements;

  useEffect(() => {
    if (!isOpen || !(reference instanceof Element) || !floating) return;

    return autoUpdate(reference, floating, update);
  }, [isOpen, reference, floating, update]);

  return {
    setReference: refs.setReference,
    setFloating: refs.setFloating,
    floatingStyles,
    side: placement.startsWith('top') ? 'top' : 'bottom'
  };
};
