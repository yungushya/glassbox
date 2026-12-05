'use client';

import { IntlText } from '@/contexts/intl';

import { useGlassStore } from '@/modules/glass/store/glassStore';

import { Button } from '@/components/ui';

export const HeroGlassButton = () => {
  const isActive = useGlassStore((state) => state.isActive);
  const setActive = useGlassStore((state) => state.setActive);

  return (
    <Button
      variant={isActive ? 'secondary' : 'primary'}
      aria-pressed={isActive}
      onClick={() => setActive(!isActive)}
    >
      <IntlText
        path={isActive ? 'landing.hero.glassOff' : 'landing.hero.glassOn'}
      />
    </Button>
  );
};
