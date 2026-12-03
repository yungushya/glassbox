import { useRef, useState } from 'react';

import { Pencil } from 'lucide-react';

import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { useScanSequence } from '@/hooks/useScanSequence';

import { DURATION_MS } from '@/constants/motion';

import {
  CodeBlock,
  Field,
  StatusBadge,
  Switch,
  Typography
} from '@/components/ui';

import { STATUSES } from '../constants';

const ROWS = [
  { term: 'design.demo.author', value: 'design.demo.authorValue' },
  { term: 'design.demo.prompt', value: 'design.type.code', isCode: true },
  { term: 'design.demo.time', value: 'design.demo.timeValue' },
  { term: 'design.demo.mistakes', value: 'design.demo.mistakesValue' },
  { term: 'design.demo.fixes', value: 'design.demo.fixesValue' }
] as const;

export const GlassDemo = () => {
  const { t } = useIntl();
  const [isGlass, setIsGlass] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  useScanSequence(stageRef, isGlass);

  return (
    <div className='grid gap-6'>
      <div
        className='flex flex-wrap items-center justify-between gap-4'
        data-reveal-target
      >
        <Typography variant='body'>
          <IntlText path='design.demo.hint' />
        </Typography>
        <Switch
          checked={isGlass}
          onCheckedChange={setIsGlass}
          label={t('design.ui.switchLabel')}
        />
      </div>

      <div
        ref={stageRef}
        data-reveal-target
        className={cn(
          'group/stage grid gap-6 rounded-md p-6 transition-colors duration-(--duration-base) ease-base md:grid-cols-2 md:items-start',
          isGlass && 'bg-scrim'
        )}
      >
        <div
          data-scan-block
          className={cn(
            'relative grid content-start gap-2 overflow-hidden rounded-md border-2 border-border bg-surface p-6',
            isGlass && 'border-dashed border-fixed'
          )}
        >
          {isGlass && (
            <span
              aria-hidden='true'
              data-scan-line
              className='pointer-events-none absolute inset-0 opacity-0 group-data-[scan=run]/stage:animate-scan'
            >
              <span className='absolute inset-x-0 top-0 h-(--scan-thickness) bg-accent shadow-scan' />
              <Typography
                as='span'
                variant='caption'
                tone='onAccentFill'
                weight='bold'
                className='absolute top-2 right-4 rounded-pill bg-accent-fill px-3 leading-relaxed text-on-accent-fill'
              >
                <IntlText path='glass.scan' />
              </Typography>
            </span>
          )}
          {isGlass && (
            <Typography
              variant='caption'
              tone='text'
              className='flex items-center gap-2'
            >
              <Pencil
                aria-hidden='true'
                className='size-4 shrink-0 text-fixed'
              />
              <IntlText path='design.demo.blockLabel' />
            </Typography>
          )}
          <Field
            label={t('design.field.label')}
            placeholder={t('design.field.placeholder')}
            defaultValue={t('design.field.invalidValue')}
            error={t('design.field.error')}
            type='email'
          />
        </div>

        {isGlass && (
          <aside className='grid content-start gap-3 rounded-md border-2 border-accent bg-raised p-6 shadow-annotation group-data-[scan=run]/stage:invisible group-data-[scan=run]/stage:animate-none group-data-[scan=wait]/stage:invisible group-data-[scan=wait]/stage:animate-none motion-safe:animate-enter md:motion-safe:animate-enter-x'>
            <StatusBadge status='fixed' />
            <dl className='m-0 grid'>
              {ROWS.map((row, index) => (
                <div
                  key={row.term}
                  style={{ animationDelay: `${index * DURATION_MS.step}ms` }}
                  className='border-t border-border py-3 group-data-[scan=run]/stage:animate-none group-data-[scan=wait]/stage:animate-none first:border-t-0 motion-safe:animate-row'
                >
                  <Typography
                    as='dt'
                    variant='caption'
                  >
                    <IntlText path={row.term} />
                  </Typography>
                  <Typography
                    as='dd'
                    variant='caption'
                    tone='text'
                  >
                    {'isCode' in row ? (
                      <CodeBlock>
                        <IntlText path={row.value} />
                      </CodeBlock>
                    ) : (
                      <IntlText path={row.value} />
                    )}
                  </Typography>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </div>

      <div
        className='grid justify-items-start gap-3'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.demo.legend' />
        </Typography>
        <ul className='m-0 flex list-none flex-wrap gap-3 p-0'>
          {STATUSES.map((status) => (
            <li key={status}>
              <StatusBadge status={status} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
