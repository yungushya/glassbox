'use client';

import { MAIN_ID, SECTION_IDS } from '@/constants/navigation';

import { AuthorSection, HeroSection, HowSection } from '@/modules/landing';

import { Container } from '@/components/layout';

import { useHomeScreen } from './hooks/useHomeScreen';

export const HomeScreen = () => {
  const { rootRef, activeId } = useHomeScreen();

  return (
    <div
      ref={rootRef}
      className='min-h-dvh'
    >
      <Container
        as='main'
        id={MAIN_ID}
        innerClassName='relative pl-(--indent) before:absolute before:inset-y-0 before:left-[calc(var(--line-x)-var(--line)/2)] before:w-(--line) before:rounded-pill before:bg-accent before:content-[""]'
      >
        <HeroSection
          id={SECTION_IDS.intro}
          isActive={activeId === SECTION_IDS.intro}
        />
        <HowSection
          id={SECTION_IDS.how}
          isActive={activeId === SECTION_IDS.how}
        />
        <AuthorSection
          id={SECTION_IDS.author}
          isActive={activeId === SECTION_IDS.author}
        />
      </Container>
    </div>
  );
};
