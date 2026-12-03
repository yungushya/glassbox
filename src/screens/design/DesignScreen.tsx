'use client';

import { IntlText } from '@/contexts/intl';

import { MAIN_ID } from '@/constants/navigation';

import { Container, Section } from '@/components/layout';
import { Button, Typography } from '@/components/ui';

import { GlassDemo } from './components/GlassDemo';
import { RouteNav } from './components/RouteNav';
import { TokensSection } from './components/TokensSection';
import { TypeSection } from './components/TypeSection';
import { UiSection } from './components/UiSection';
import { useDesignScreen } from './hooks/useDesignScreen';

export const DesignScreen = () => {
  const { rootRef, activeId } = useDesignScreen();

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
        <RouteNav activeId={activeId} />

        <Section
          id='design-start'
          mark={1}
          title='design.title'
          titleVariant='h1'
          isActive={activeId === 'design-start'}
        >
          <Typography variant='lead'>
            <IntlText path='design.lead' />
          </Typography>
          <div className='flex flex-wrap gap-4 pb-2'>
            <Button variant='primary'>
              <IntlText path='design.buttons.primary' />
            </Button>
            <Button variant='secondary'>
              <IntlText path='design.buttons.secondary' />
            </Button>
            <Button variant='ghost'>
              <IntlText path='design.buttons.ghost' />
            </Button>
          </div>
          <Typography
            variant='body'
            tone='muted'
            className='max-w-lead border-accent border-l-(--line) pl-4'
          >
            <IntlText path='design.mood' />
          </Typography>
        </Section>

        <Section
          id='design-tokens'
          mark={2}
          title='design.sections.tokens'
          isActive={activeId === 'design-tokens'}
        >
          <TokensSection />
        </Section>

        <Section
          id='design-type'
          mark={3}
          title='design.sections.type'
          isActive={activeId === 'design-type'}
        >
          <TypeSection />
        </Section>

        <Section
          id='design-ui'
          mark={4}
          title='design.sections.ui'
          isActive={activeId === 'design-ui'}
        >
          <UiSection />
        </Section>

        <Section
          id='design-glass'
          mark={5}
          title='design.sections.glass'
          isActive={activeId === 'design-glass'}
        >
          <GlassDemo />
        </Section>
      </Container>
    </div>
  );
};
