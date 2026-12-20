import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { SectionMark } from '@/components/ui';

const slabVariants = cva(
  'relative isolate grid gap-[clamp(2rem,4vw,3.5rem)] px-(--pad) py-[clamp(3rem,7vw,7rem)] text-text before:absolute before:inset-0 before:-z-10 before:bg-bg before:content-[""]',
  {
    variants: {
      surface: {
        cobalt: '',
        dark: '',
        lime: ''
      }
    }
  }
);

interface IPosterSlabProps extends VariantProps<typeof slabVariants> {
  id: string;
  mark: number;
  heading: ReactNode;
  isActive: boolean;
  isMarkAtTop?: boolean;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

export const PosterSlab = ({
  id,
  mark,
  heading,
  isActive,
  isMarkAtTop = false,
  surface,
  children,
  className,
  innerClassName
}: IPosterSlabProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    data-surface={surface}
    className={cn(slabVariants({ surface }), className)}
  >
    <div
      data-reveal-target
      className={cn(
        'mx-auto flex w-full max-w-(--poster-max) items-start gap-5',
        innerClassName
      )}
    >
      <div
        data-xray-ignore
        className={cn(
          'pointer-events-none flex shrink-0 items-center max-md:hidden',
          isMarkAtTop
            ? 'absolute top-[clamp(1.5rem,3vw,2.5rem)] left-(--pad) h-(--mark-size)'
            : 'h-[1lh] text-h2'
        )}
      >
        <SectionMark isActive={isActive}>{mark}</SectionMark>
      </div>

      <div className='min-w-0 flex-1'>{heading}</div>
    </div>

    {children}
  </section>
);
