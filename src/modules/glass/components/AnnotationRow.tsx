import type { ReactNode } from 'react';

import { IntlText } from '@/contexts/intl';

import type { MessagePath } from '@/types/intl';

import { Typography } from '@/components/ui';

import { ClampedField } from './ClampedField';

interface IAnnotationRowProps {
  term: MessagePath;
  isClamped?: boolean;
  isExpanded?: boolean;
  action?: ReactNode;
  children: ReactNode;
}

export const AnnotationRow = ({
  term,
  isClamped = false,
  isExpanded,
  action,
  children
}: IAnnotationRowProps) => (
  <div
    data-expanded={isExpanded}
    className='col-span-2 border-t border-border py-2'
  >
    <Typography
      as='dt'
      variant='caption'
      className='flex items-center justify-between gap-2'
    >
      <span>
        <IntlText path={term} />
      </span>

      {action}
    </Typography>

    <Typography
      as='dd'
      variant='caption'
      tone='text'
      className='mt-1'
    >
      {isClamped ? (
        <ClampedField term={term}>{children}</ClampedField>
      ) : (
        children
      )}
    </Typography>
  </div>
);
