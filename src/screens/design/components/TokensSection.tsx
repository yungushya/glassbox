import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { DURATION_MS } from '@/constants/motion';

import { Button, Typography } from '@/components/ui';

import {
  COLOR_SWATCHES,
  RADII,
  SHADOWS,
  SPACING_STEPS
} from '@/screens/design/constants';

export const TokensSection = () => (
  <div className='grid gap-12'>
    <div
      className='grid gap-4'
      data-reveal-target
    >
      <Typography variant='h3'>
        <IntlText path='design.tokens.colorsTitle' />
      </Typography>

      <Typography variant='body'>
        <IntlText path='design.tokens.colorsHint' />
      </Typography>

      <ul className='m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3 p-0'>
        {COLOR_SWATCHES.map((swatch) => (
          <li
            key={swatch.name}
            className='grid gap-2'
          >
            <span
              aria-hidden='true'
              className={cn(
                'h-12 rounded-sm border border-border',
                swatch.className
              )}
            />

            <Typography
              variant='caption'
              tone='text'
            >
              <IntlText path={swatch.label} />
            </Typography>

            <Typography variant='code'>{swatch.name}</Typography>
          </li>
        ))}
      </ul>
    </div>

    <div
      className='grid gap-4'
      data-reveal-target
    >
      <Typography variant='h3'>
        <IntlText path='design.tokens.spacingTitle' />
      </Typography>

      <Typography variant='body'>
        <IntlText path='design.tokens.spacingHint' />
      </Typography>

      <ul className='m-0 grid list-none gap-2 p-0'>
        {SPACING_STEPS.map((step) => (
          <li
            key={step.px}
            className='flex items-center gap-4'
          >
            <span
              aria-hidden='true'
              className={cn('h-3 rounded-pill bg-accent', step.className)}
            />

            <Typography
              variant='code'
              tone='muted'
            >
              <IntlText
                path='design.tokens.px'
                values={{ value: step.px }}
              />
            </Typography>
          </li>
        ))}
      </ul>
    </div>

    <div
      className='grid gap-4'
      data-reveal-target
    >
      <Typography variant='h3'>
        <IntlText path='design.tokens.radiusTitle' />
      </Typography>

      <ul className='m-0 flex list-none flex-wrap gap-4 p-0'>
        {RADII.map((radius) => (
          <li
            key={radius.name}
            className='grid justify-items-start gap-2'
          >
            <span
              aria-hidden='true'
              className={cn(
                'h-16 w-24 border-2 border-border-strong bg-surface',
                radius.className
              )}
            />

            <Typography variant='code'>{radius.name}</Typography>
          </li>
        ))}
      </ul>
    </div>

    <div
      className='grid gap-4'
      data-reveal-target
    >
      <Typography variant='h3'>
        <IntlText path='design.tokens.shadowTitle' />
      </Typography>

      <Typography variant='body'>
        <IntlText path='design.tokens.shadowHint' />
      </Typography>

      <ul className='m-0 flex list-none flex-wrap gap-8 p-0 pb-2'>
        {SHADOWS.map((shadow) => (
          <li
            key={shadow.name}
            className='grid justify-items-start gap-3'
          >
            <span
              aria-hidden='true'
              className={cn(
                'h-16 w-28 rounded-sm border border-border bg-raised',
                shadow.className
              )}
            />

            <Typography variant='code'>{shadow.name}</Typography>
          </li>
        ))}

        <li className='grid content-start gap-3'>
          <span
            aria-hidden='true'
            className='relative h-16 w-28 overflow-hidden rounded-sm border border-border bg-raised'
          >
            <span className='absolute inset-x-0 top-1/2 h-(--scan-thickness) bg-accent shadow-scan' />
          </span>

          <Typography variant='code'>scan</Typography>
        </li>
      </ul>
    </div>

    <div
      className='grid gap-4'
      data-reveal-target
    >
      <Typography variant='h3'>
        <IntlText path='design.tokens.motionTitle' />
      </Typography>

      <Typography variant='body'>
        <IntlText path='design.tokens.motionHint' />
      </Typography>

      <ul className='m-0 flex list-none flex-wrap gap-x-8 gap-y-2 p-0'>
        {Object.entries(DURATION_MS).map(([name, value]) => (
          <li key={name}>
            <Typography
              variant='code'
              tone='text'
            >
              {name}{' '}
            </Typography>

            <Typography
              as='span'
              variant='code'
              tone='muted'
            >
              <IntlText
                path='design.tokens.ms'
                values={{ value }}
              />
            </Typography>
          </li>
        ))}
      </ul>
    </div>

    <div
      className='grid justify-items-start gap-4'
      data-reveal-target
    >
      <Typography variant='h3'>
        <IntlText path='design.tokens.focusTitle' />
      </Typography>

      <Typography variant='body'>
        <IntlText path='design.tokens.focusHint' />
      </Typography>

      <Button variant='secondary'>
        <IntlText path='design.buttons.secondary' />
      </Button>
    </div>
  </div>
);
