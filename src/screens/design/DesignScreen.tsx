'use client';

import { IntlText } from '@/contexts/intl';

import { ThemeSwitcher } from '@/components/layout';
import { Button, Typography } from '@/components/ui';

import { DesignSection } from './components/DesignSection';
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
      <header className='mx-auto flex w-full max-w-(--container) flex-wrap items-center justify-between gap-4 border-b border-border px-(--gutter) py-4'>
        <Typography
          variant='eyebrow'
          tone='muted'
        >
          <IntlText path='design.eyebrow' />
        </Typography>
        <ThemeSwitcher />
      </header>

      <main className='relative mx-auto w-full max-w-(--container) pr-(--gutter) pl-[calc(var(--gutter)+var(--indent))] before:absolute before:inset-y-0 before:left-[calc(var(--gutter)+var(--line-x)-var(--line)/2)] before:w-(--line) before:rounded-pill before:bg-accent before:content-[""]'>
        <RouteNav activeId={activeId} />

        <DesignSection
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
        </DesignSection>

        <DesignSection
          id='design-tokens'
          mark={2}
          title='design.sections.tokens'
          isActive={activeId === 'design-tokens'}
        >
          <TokensSection />
        </DesignSection>

        <DesignSection
          id='design-type'
          mark={3}
          title='design.sections.type'
          isActive={activeId === 'design-type'}
        >
          <TypeSection />
        </DesignSection>

        <DesignSection
          id='design-ui'
          mark={4}
          title='design.sections.ui'
          isActive={activeId === 'design-ui'}
        >
          <UiSection />
        </DesignSection>

        <DesignSection
          id='design-glass'
          mark={5}
          title='design.sections.glass'
          isActive={activeId === 'design-glass'}
        >
          <GlassDemo />
        </DesignSection>
      </main>
    </div>
  );
};
