'use client';

import { ScanLine } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { useGlassStore } from '@/modules/glass/store/glassStore';

import { IconButton } from '@/components/ui';

export const GlassToggle = () => {
  const { t } = useIntl();
  const isActive = useGlassStore((state) => state.isActive);
  const setActive = useGlassStore((state) => state.setActive);

  return (
    <IconButton
      aria-label={t('glass.switch.label')}
      isCompact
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
