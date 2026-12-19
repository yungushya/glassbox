import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

import { Typography } from '@/components/ui/Typography';

type TCodeBlockProps = ComponentProps<'code'>;

export const CodeBlock = ({ className, ...props }: TCodeBlockProps) => (
  <Typography
    as='code'
    variant='code'
    tone='text'
    className={cn(
      'block rounded-sm frame-card border-border bg-bg px-4 py-3 leading-normal whitespace-pre-wrap',
      className
    )}
    {...props}
  />
);
