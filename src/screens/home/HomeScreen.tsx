'use client';

import { SECTION_IDS } from '@/constants/navigation';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import {
  GlassIntroSection,
  HeroSection,
  HowSection,
  ProofSection
} from '@/modules/landing';
import type { IWorkflowStats } from '@/modules/workflow';

import { RouteMain } from '@/components/layout';

import { useHomeScreen } from './hooks/useHomeScreen';

interface IHomeScreenProps {
  stats: IWorkflowStats;
}

export const HomeScreen = ({ stats }: IHomeScreenProps) => {
  const { rootRef, activeId } = useHomeScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.hero}>
          <HeroSection
            id={SECTION_IDS.intro}
            isActive={activeId === SECTION_IDS.intro}
          />
        </XRayBlock>

        <GlassIntroSection
          id={SECTION_IDS.glass}
          isActive={activeId === SECTION_IDS.glass}
        />

        <HowSection
          id={SECTION_IDS.how}
          isActive={activeId === SECTION_IDS.how}
        />

        <ProofSection
          id={SECTION_IDS.proof}
          isActive={activeId === SECTION_IDS.proof}
          stats={stats}
        />
      </RouteMain>
    </div>
  );
};
