import { cva } from 'class-variance-authority';

export const segmentedItemVariants = cva(
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-pill frame-control px-1.5 font-heading text-button font-semibold transition-swap min-[360px]:px-3 min-[400px]:px-5',
  {
    variants: {
      isActive: {
        true: 'border-accent-fill bg-accent-fill text-on-accent-fill hover:border-hover-fill hover:bg-hover-fill hover:text-on-hover-fill',
        false:
          'border-border-strong bg-transparent text-text hover:border-hover-fill hover:bg-hover-fill hover:text-on-hover-fill'
      }
    },
    defaultVariants: {
      isActive: false
    }
  }
);
