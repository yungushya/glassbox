'use client';

import { IntlText } from '@/contexts/intl';

import { Switch } from '@/components/ui';

import { useGlassStore } from '../store/glassStore';

export const GlassSwitch = () => {
  const isActive = useGlassStore((state) => state.isActive);
  const setActive = useGlassStore((state) => state.setActive);

  return (
    <Switch
      checked={isActive}
      label={<IntlText path='glass.switch.label' />}
      onCheckedChange={setActive}
    />
  );
};
