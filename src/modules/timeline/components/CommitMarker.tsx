import type { ReactElement } from 'react';

import { cn } from '@/lib/cn';

import { KIND_TONE } from '../constants/timeline';
import type { TCommitKind } from '../types/timeline.types';

interface ICommitMarkerProps {
  kind: TCommitKind;
  className?: string;
}

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
} as const;

const SHAPES = {
  feat: (
    <circle
      cx='8'
      cy='8'
      r='6'
      fill='currentColor'
    />
  ),
  fix: (
    <path
      d='M8 1.5 14.5 8 8 14.5 1.5 8Z'
      fill='currentColor'
    />
  ),
  test: (
    <path
      d='M8 2 14.5 14H1.5Z'
      fill='currentColor'
    />
  ),
  docs: (
    <rect
      x='2.5'
      y='2.5'
      width='11'
      height='11'
      fill='currentColor'
    />
  ),
  refactor: (
    <path
      d='M8 1.8 13.4 4.9v6.2L8 14.2 2.6 11.1V4.9Z'
      {...STROKE}
    />
  ),
  chore: (
    <circle
      cx='8'
      cy='8'
      r='5.4'
      {...STROKE}
    />
  ),
  other: (
    <path
      d='M3.2 3.2 12.8 12.8M12.8 3.2 3.2 12.8'
      {...STROKE}
    />
  )
} as const satisfies Record<TCommitKind, ReactElement>;

export const CommitMarker = ({ kind, className }: ICommitMarkerProps) => (
  <svg
    viewBox='0 0 16 16'
    aria-hidden='true'
    focusable='false'
    className={cn('block size-full', KIND_TONE[kind], className)}
  >
    {SHAPES[kind]}
  </svg>
);
