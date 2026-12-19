'use client';

import { useEffect, useRef } from 'react';

import { usePathname } from '@/contexts/intl';

import { GlassOverlay } from '@/modules/glass/components/GlassOverlay';
import { useGlassClosing } from '@/modules/glass/hooks/useGlassClosing';
import { useGlassStore } from '@/modules/glass/store/glassStore';
import type { IAnnotation } from '@/modules/glass/types/glass.types';

interface IGlassLayerProps {
  annotations: Record<string, IAnnotation>;
}

export const GlassLayer = ({ annotations }: IGlassLayerProps) => {
  const isActive = useGlassStore((state) => state.isActive);
  const isClosing = useGlassClosing();
  const restartScan = useGlassStore((state) => state.restartScan);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) return;

    previousPathname.current = pathname;
    restartScan();
  }, [pathname, restartScan]);

  if (!isActive && !isClosing) return null;

  return (
    <GlassOverlay
      key={pathname}
      isLeaving={!isActive}
      annotations={annotations}
    />
  );
};
