import type { ReactNode } from 'react';

import { IntlText } from '@/contexts/intl';

import type { MessagePath } from '@/types/intl';

import { Typography } from '@/components/ui';

import { ClampedField } from './ClampedField';

interface IAnnotationRowProps {
  term: MessagePath;
  isClamped?: boolean;
  isShort?: boolean;
  children: ReactNode;
}

export const AnnotationRow = ({
  term,
  isClamped = false,
  isShort = false,
  children
}: IAnnotationRowProps) => (
  <div className='border-t border-border py-3 first:border-t-0 first:pt-0'>
    <Typography
      as='dt'
      variant='caption'
    >
      <IntlText path={term} />
    </Typography>

    <Typography
      as='dd'
      variant='caption'
      tone='text'
      className='mt-1'
    >
      {isClamped ? (
        <ClampedField
          term={term}
          isShort={isShort}
        >
          {children}
        </ClampedField>
      ) : (
        children
      )}
    </Typography>
  </div>
);
