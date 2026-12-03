'use client';

import { SECTION_IDS } from '@/constants/navigation';

import { HeroSection, HowSection } from '@/modules/landing';

import { RouteMain } from '@/components/layout';

import { useHomeScreen } from './hooks/useHomeScreen';

export const HomeScreen = () => {
  const { rootRef, activeId } = useHomeScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <HeroSection
          id={SECTION_IDS.intro}
          isActive={activeId === SECTION_IDS.intro}
        />

        <HowSection
          id={SECTION_IDS.how}
          isActive={activeId === SECTION_IDS.how}
        />
      </RouteMain>
    </div>
  );
};
