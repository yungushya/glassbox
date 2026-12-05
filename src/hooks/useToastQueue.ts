import { useEffect, useRef, useState } from 'react';

import { TOAST_DURATION_MS, TOAST_EXIT_MS } from '@/constants/toast';

export interface IToastItem {
  id: number;
  message: string;
}

export const useToastQueue = () => {
  const [toast, setToast] = useState<IToastItem | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const idRef = useRef(0);

  useEffect(() => {
    if (!isOpen || isPaused) return;

    const timer = window.setTimeout(() => {
      setIsOpen(false);
    }, TOAST_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [isOpen, isPaused, toast]);

  useEffect(() => {
    if (isOpen || !toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, TOAST_EXIT_MS);

    return () => window.clearTimeout(timer);
  }, [isOpen, toast]);

  const show = (message: string) => {
    idRef.current += 1;
    setToast({ id: idRef.current, message });
    setIsPaused(false);
    setIsOpen(true);
  };

  const hide = () => {
    setIsOpen(false);
  };

  return {
    toast,
    isOpen,
    show,
    hide,
    onPause: () => setIsPaused(true),
    onResume: () => setIsPaused(false)
  };
};
