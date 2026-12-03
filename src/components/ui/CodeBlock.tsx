import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { Typography } from './Typography';

type TCodeBlockProps = ComponentPropsWithoutRef<'code'>;

export const CodeBlock = ({ className, ...props }: TCodeBlockProps) => (
  <Typography
    variant='code'
    tone='text'
    className={cn(
      'block rounded-sm border border-border bg-bg px-4 py-3 leading-normal whitespace-pre-wrap',
      className
    )}
    {...props}
  />
);
