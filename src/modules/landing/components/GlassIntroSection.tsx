import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { GLASS_INTRO_ITEMS } from '@/modules/landing/constants/glassIntro';

import { Section } from '@/components/layout';
import { Typography } from '@/components/ui';

interface IGlassIntroSectionProps {
  id: string;
  isActive: boolean;
}

export const GlassIntroSection = ({
  id,
  isActive
}: IGlassIntroSectionProps) => (
  <Section
    id={id}
    mark={2}
    title='landing.glass.title'
    isActive={isActive}
  >
    <Typography variant='lead'>
      <IntlText path='landing.glass.lead' />
    </Typography>

    <XRayBlock id={XRAY_IDS.glassIntro}>
      <ul
        data-testid='glass-intro-items'
        className='m-0 grid max-w-(--measure) list-none gap-6 p-0'
      >
        {GLASS_INTRO_ITEMS.map((item) => (
          <li
            key={item.id}
            data-reveal-target
            className='grid gap-1'
          >
            <Typography
              variant='eyebrow'
              as='h3'
            >
              <IntlText path={item.title} />
            </Typography>

            <Typography variant='body'>
              <IntlText path={item.text} />
            </Typography>
          </li>
        ))}
      </ul>
    </XRayBlock>
  </Section>
);
