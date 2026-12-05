'use client';

import type { HTMLAttributes } from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { DESKTOP_QUERY } from '@/constants/glass';

import { useGlassStore } from '@/modules/glass/store/glassStore';

interface IXRayBlockProps extends Omit<HTMLAttributes<HTMLElement>, 'id'> {
  id: string;
  as?: 'div' | 'ol';
}

export const XRayBlock = ({
  id,
  as: Tag = 'div',
  children,
  ...props
}: IXRayBlockProps) => {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const noteId = useGlassStore((state) => state.noteIds[id]);
  const hasNote = useGlassStore(
    (state) =>
      state.isActive && state.phase === 'ready' && state.areNotesVisible
  );

  return (
    <Tag
      {...props}
      data-xray-id={id}
      aria-describedby={hasNote && isDesktop ? noteId : undefined}
    >
      {children}
    </Tag>
  );
};
