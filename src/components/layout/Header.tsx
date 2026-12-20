'use client';

import type { ReactNode } from 'react';

import { useHeaderVisibility } from '@/hooks/useHeaderVisibility';

interface IHeaderProps {
  children: ReactNode;
}

export const Header = ({ children }: IHeaderProps) => {
  const isHidden = useHeaderVisibility();

  return (
    <header
      data-site-header=''
      data-hidden={isHidden}
      className='sticky top-0 z-(--z-header) flex h-(--header-height) items-center justify-between gap-4 border-b-(length:--border-width-control) border-accent bg-bg px-(--gutter) transition-[translate] duration-(--duration-base) ease-base data-[hidden=true]:-translate-y-full data-[hidden=true]:has-[:focus-visible]:translate-y-0 max-rail:overflow-x-clip rail:fixed rail:inset-y-0 rail:left-0 rail:grid rail:h-auto rail:w-(--rail-width) rail:grid-rows-[auto_1fr_auto_auto] rail:justify-center rail:justify-items-center rail:gap-4 rail:overflow-x-hidden rail:overflow-y-auto rail:border-r-(length:--border-width-control) rail:border-b-0 rail:px-0 rail:py-5'
    >
      {children}
    </header>
  );
};
