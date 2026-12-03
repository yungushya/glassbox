'use client';

import { useId } from 'react';

import { cva } from 'class-variance-authority';
import { LayoutGroup, LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

import { DURATION_MS, EASE } from '@/constants/motion';

const loadFeatures = () =>
  import('@/lib/motionFeatures').then((module) => module.domMax);

const INDICATOR_TRANSITION = {
  duration: DURATION_MS.base / 1000,
  ease: EASE.base
} as const;

export const segmentedItemVariants = cva(
  'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border-(length:--border-width-segment) border-border-strong px-4 font-semibold transition-swap',
  {
    variants: {
      isActive: {
        true: 'border-accent-fill text-on-accent-fill',
        false: 'text-text'
      }
    },
    defaultVariants: {
      isActive: false
    }
  }
);

interface ISegmentedGroupProps {
  children: ReactNode;
}

export const SegmentedGroup = ({ children }: ISegmentedGroupProps) => {
  const id = useId();

  return (
    <MotionConfig reducedMotion='user'>
      <LazyMotion
        features={loadFeatures}
        strict
      >
        <LayoutGroup id={id}>{children}</LayoutGroup>
      </LazyMotion>
    </MotionConfig>
  );
};

export const SegmentedIndicator = () => (
  <m.span
    aria-hidden='true'
    layoutId='segmented-indicator'
    transition={INDICATOR_TRANSITION}
    className='absolute -inset-(--border-width-segment) rounded-pill bg-accent-fill'
  />
);

interface ISegmentedItemContentProps {
  isActive: boolean;
  children: ReactNode;
}

export const SegmentedItemContent = ({
  isActive,
  children
}: ISegmentedItemContentProps) => (
  <>
    {isActive && <SegmentedIndicator />}

    <span className='relative inline-flex items-center gap-2'>{children}</span>
  </>
);
