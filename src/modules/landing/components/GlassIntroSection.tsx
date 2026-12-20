import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { PosterSlab } from '@/modules/landing/components/PosterSlab';
import { GLASS_INTRO_ITEMS } from '@/modules/landing/constants/glassIntro';
import { SLAB_BODY } from '@/modules/landing/constants/poster';

import { Typography } from '@/components/ui';

interface IGlassIntroSectionProps {
  id: string;
  isActive: boolean;
}

export const GlassIntroSection = ({
  id,
  isActive
}: IGlassIntroSectionProps) => (
  <PosterSlab
    id={id}
    mark={2}
    surface='dark'
    isActive={isActive}
    heading={
      <div className='grid items-end gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-12'>
        <Typography
          id={`${id}-title`}
          as='h2'
          variant='h2'
          className='[font-weight:800]'
        >
          <IntlText path='landing.glass.title' />
        </Typography>

        <Typography
          variant='lead'
          className='max-w-[24rem]'
        >
          <IntlText path='landing.glass.lead' />
        </Typography>
      </div>
    }
  >
    <XRayBlock
      id={XRAY_IDS.glassIntro}
      className={cn(SLAB_BODY, '@container')}
    >
      <ol
        data-testid='glass-intro-items'
        className='m-0 grid list-none gap-y-2 p-0 @5xl:grid-cols-5'
      >
        {GLASS_INTRO_ITEMS.map((item, index) => (
          <li
            key={item.id}
            data-reveal-target
            className='grid grid-cols-[clamp(4rem,14vw,6rem)_1fr] content-start items-start gap-x-4 gap-y-2 border-l-(length:--border-width-control) border-numeral px-5 pt-2 pb-6 @5xl:grid-cols-1'
          >
            <Typography
              as='span'
              variant='numeral'
              aria-hidden='true'
              className='row-span-2 text-[length:clamp(3.5rem,6.5vw,6.5rem)] @5xl:row-span-1'
            >
              {index + 1}
            </Typography>

            <Typography
              as='h3'
              variant='item'
              className='mt-0 @5xl:mt-4'
            >
              <IntlText path={item.title} />
            </Typography>

            <Typography
              variant='body'
              className='text-muted @5xl:mt-1'
            >
              <IntlText path={item.text} />
            </Typography>
          </li>
        ))}
      </ol>
    </XRayBlock>
  </PosterSlab>
);
