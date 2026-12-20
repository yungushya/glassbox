'use client';

import { SECTION_IDS } from '@/constants/navigation';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import {
  GlassIntroSection,
  HeroSection,
  HowSection,
  Marquee
} from '@/modules/landing';

import { BleedMain } from '@/components/layout';

import { useHomeScreen } from '@/screens/home/hooks/useHomeScreen';

export const HomeScreen = () => {
  const { rootRef, activeId } = useHomeScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <BleedMain>
        <XRayBlock id={XRAY_IDS.hero}>
          <HeroSection
            id={SECTION_IDS.intro}
            isActive={activeId === SECTION_IDS.intro}
          />
        </XRayBlock>

        <Marquee />

        <GlassIntroSection
          id={SECTION_IDS.glass}
          isActive={activeId === SECTION_IDS.glass}
        />

        <HowSection
          id={SECTION_IDS.how}
          isActive={activeId === SECTION_IDS.how}
        />
      </BleedMain>
    </div>
  );
};
