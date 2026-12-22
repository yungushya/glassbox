'use client';

import { ScanLine } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { useGlassStore } from '@/modules/glass/store/glassStore';

import { useSiteMenuControls } from '@/components/layout';
import { Button } from '@/components/ui';

export const GlassMenuToggle = () => {
  const { t } = useIntl();
  const { close } = useSiteMenuControls();
  const isActive = useGlassStore((state) => state.isActive);
  const setActive = useGlassStore((state) => state.setActive);

  return (
    <Button
      variant={isActive ? 'secondary' : 'primary'}
      aria-pressed={isActive}
      hasMagnet={false}
      className='w-full'
      onClick={() => {
        setActive(!isActive);
        close();
      }}
    >
      <ScanLine
        aria-hidden='true'
        className='size-5'
      />

      {t('glass.switch.label')}
    </Button>
  );
};
