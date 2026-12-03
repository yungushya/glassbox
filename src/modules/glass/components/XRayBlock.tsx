'use client';

import type { HTMLAttributes } from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { DESKTOP_QUERY } from '@/constants/glass';

import { getNoteId } from '../lib/noteId';
import { useGlassStore } from '../store/glassStore';

interface IXRayBlockProps extends Omit<HTMLAttributes<HTMLElement>, 'id'> {
  id: string;
  as?: 'div' | 'li';
}

export const XRayBlock = ({
  id,
  as: Tag = 'div',
  children,
  ...props
}: IXRayBlockProps) => {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const hasNote = useGlassStore(
    (state) =>
      state.isActive && state.phase === 'ready' && state.areNotesVisible
  );

  return (
    <Tag
      {...props}
      data-xray-id={id}
      aria-describedby={hasNote && isDesktop ? getNoteId(id) : undefined}
    >
      {children}
    </Tag>
  );
};
