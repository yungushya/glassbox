'use client';

import { IntlText } from '@/contexts/intl';

import { ButtonLink } from '@/components/ui';

import { useRunaway } from '@/screens/not-found/hooks/useRunaway';

export const RunawayHome = () => {
  const { wrapperRef } = useRunaway();

  return (
    <div
      ref={wrapperRef}
      data-testid='runaway-home'
      className='will-change-transform'
    >
      <ButtonLink
        href='/'
        variant='primary'
      >
        <IntlText path='notFound.home' />
      </ButtonLink>
    </div>
  );
};
