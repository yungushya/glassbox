import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ElementType } from 'react';

import { cn } from '@/lib/cn';

const typographyVariants = cva('m-0', {
  variants: {
    variant: {
      display:
        'font-heading text-display [font-weight:var(--w,900)] tracking-display text-balance',
      numeral:
        'font-heading text-giant font-extrabold tracking-display text-numeral',
      item: 'font-heading text-item font-bold tracking-heading text-balance hyphens-auto',
      marquee: 'font-heading text-marquee font-bold',
      h1: 'font-heading text-h1 font-extrabold tracking-heading text-balance',
      h2: 'font-heading text-h2 font-bold tracking-heading text-balance',
      h3: 'font-heading text-h3 font-bold tracking-heading text-balance',
      lead: 'max-w-lead text-lead text-pretty',
      body: 'max-w-(--measure) text-body text-pretty',
      caption: 'text-caption text-muted',
      label: 'text-body font-semibold',
      eyebrow:
        'font-heading text-caption font-semibold tracking-eyebrow text-accent-text uppercase tabular-nums',
      metric:
        'font-heading text-metric font-extrabold tracking-heading tabular-nums',
      code: 'font-mono text-[0.875em]'
    },
    tone: {
      inherit: '',
      text: 'text-text',
      muted: 'text-muted',
      accent: 'text-accent-text',
      error: 'text-error',
      onError: 'text-on-error',
      onStatus: 'text-on-status',
      onAccentFill: 'text-on-accent-fill'
    },
    weight: {
      inherit: '',
      bold: 'font-bold'
    }
  },
  defaultVariants: {
    tone: 'inherit',
    weight: 'inherit'
  }
});

type TVariant = NonNullable<VariantProps<typeof typographyVariants>['variant']>;

const DEFAULT_TAGS = {
  display: 'p',
  numeral: 'p',
  item: 'h3',
  marquee: 'p',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  lead: 'p',
  body: 'p',
  caption: 'p',
  label: 'span',
  eyebrow: 'p',
  metric: 'p',
  code: 'code'
} as const satisfies Record<TVariant, ElementType>;

type TTypographyProps<T extends ElementType> = {
  as?: T;
  variant: TVariant;
} & Omit<VariantProps<typeof typographyVariants>, 'variant'> &
  Omit<ComponentProps<T>, 'as' | 'variant'>;

export const Typography = <T extends ElementType = 'p'>({
  as,
  variant,
  tone,
  weight,
  className,
  ...props
}: TTypographyProps<T>) => {
  const Component: ElementType = as ?? DEFAULT_TAGS[variant];

  return (
    <Component
      className={cn(typographyVariants({ variant, tone, weight }), className)}
      {...props}
    />
  );
};
