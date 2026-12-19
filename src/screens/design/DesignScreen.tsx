'use client';

import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';

import { RouteMain, Section } from '@/components/layout';
import { Button, Typography } from '@/components/ui';

import { GlassDemo } from '@/screens/design/components/GlassDemo';
import { RouteNav } from '@/screens/design/components/RouteNav';
import { TokensSection } from '@/screens/design/components/TokensSection';
import { TypeSection } from '@/screens/design/components/TypeSection';
import { UiSection } from '@/screens/design/components/UiSection';
import { useDesignScreen } from '@/screens/design/hooks/useDesignScreen';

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

              <Button variant='link'>
                <IntlText path='design.buttons.link' />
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
