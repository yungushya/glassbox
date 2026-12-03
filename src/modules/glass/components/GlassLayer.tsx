'use client';

import { useEffect, useRef } from 'react';

import { usePathname } from 'next/navigation';

import { useGlassStore } from '../store/glassStore';
import type { IAnnotation } from '../types/glass.types';
import { GlassOverlay } from './GlassOverlay';

interface IGlassLayerProps {
  annotations: Record<string, IAnnotation>;
}

export const GlassLayer = ({ annotations }: IGlassLayerProps) => {
  const isActive = useGlassStore((state) => state.isActive);
  const restartScan = useGlassStore((state) => state.restartScan);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) return;

    previousPathname.current = pathname;
    restartScan();
  }, [pathname, restartScan]);

  if (!isActive) return null;

  return (
    <GlassOverlay
      key={pathname}
      annotations={annotations}
    />
  );
};
