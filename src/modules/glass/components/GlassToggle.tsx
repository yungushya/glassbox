'use client';

import { ScanLine } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { IconButton } from '@/components/ui';

import { useGlassStore } from '../store/glassStore';

export const GlassToggle = () => {
  const { t } = useIntl();
  const isActive = useGlassStore((state) => state.isActive);
  const setActive = useGlassStore((state) => state.setActive);

  return (
    <IconButton
      aria-label={t('glass.switch.label')}
      isPressed={isActive}
      onClick={() => setActive(!isActive)}
    >
      <ScanLine
        aria-hidden='true'
        className='size-5'
      />
    </IconButton>
  );
};
