'use client';

import type { ReactNode } from 'react';

import { useHeaderVisibility } from '@/hooks/useHeaderVisibility';

import { Container } from '@/components/layout/Container';

interface IHeaderProps {
  children: ReactNode;
}

export const Header = ({ children }: IHeaderProps) => {
  const isHidden = useHeaderVisibility();

  return (
    <Container
      as='header'
      data-site-header=''
      data-hidden={isHidden}
      className='sticky top-0 z-(--z-header) h-(--header-height) border-b border-border bg-surface transition-[translate] duration-(--duration-base) ease-base data-[hidden=true]:-translate-y-full data-[hidden=true]:has-[:focus-visible]:translate-y-0'
      innerClassName='flex h-full items-center justify-between gap-4'
    >
      {children}
    </Container>
  );
};
