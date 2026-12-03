'use client';

import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';

import { RouteMain, Section } from '@/components/layout';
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
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <RouteNav activeId={activeId} />

        <XRayBlock id={XRAY_IDS.designStart}>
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
              className='max-w-lead'
            >
              <IntlText path='design.mood' />
            </Typography>
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.designTokens}>
          <Section
            id='design-tokens'
            mark={2}
            title='design.sections.tokens'
            isActive={activeId === 'design-tokens'}
          >
            <TokensSection />
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.designType}>
          <Section
            id='design-type'
            mark={3}
            title='design.sections.type'
            isActive={activeId === 'design-type'}
          >
            <TypeSection />
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.designUi}>
          <Section
            id='design-ui'
            mark={4}
            title='design.sections.ui'
            isActive={activeId === 'design-ui'}
          >
            <UiSection />
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.designGlass}>
          <Section
            id='design-glass'
            mark={5}
            title='design.sections.glass'
            isActive={activeId === 'design-glass'}
          >
            <GlassDemo />
          </Section>
        </XRayBlock>
      </RouteMain>
    </div>
  );
};
