import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

const slabVariants = cva(
  'relative isolate grid gap-[clamp(2rem,4vw,3.5rem)] px-(--pad) py-[clamp(3rem,7vw,7rem)] text-text before:absolute before:inset-0 before:-z-10 before:bg-bg before:content-[""]',
  {
    variants: {
      surface: {
        cobalt: '',
        lime: '',
        paper: ''
      }
    }
  }
);

interface IPosterSlabProps extends VariantProps<typeof slabVariants> {
  id: string;
  heading?: ReactNode;
  label?: string;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

export const PosterSlab = ({
  id,
  heading,
  label,
  surface,
  children,
  className,
  innerClassName
}: IPosterSlabProps) => (
  <section
    id={id}
    aria-labelledby={label ? undefined : `${id}-title`}
    aria-label={label}
    data-surface={surface}
    className={cn(slabVariants({ surface }), className)}
  >
    {heading && (
      <div
        data-reveal-target
        className={cn(
          'mx-auto flex w-full max-w-(--poster-max) items-start gap-5',
          innerClassName
        )}
      >
        <div className='min-w-0 flex-1'>{heading}</div>
      </div>
    )}

    {children}
  </section>
);
