'use client';

import { useId } from 'react';

import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';
import { formatMoscowDateTime, getMoscowParts } from '@/lib/formatDateTime';

import { Accordion, AccordionItem, Typography } from '@/components/ui';

import type { TTimelineScale } from '../constants/timeline';
import { AXIS_LABEL_HOURS, HOURS_IN_DAY } from '../constants/timeline';
import { TIMELINE_SCALES } from '../constants/timeline';
import { useCommitTimeline } from '../hooks/useCommitTimeline';
import type { ICommit } from '../types/timeline.types';
import { CommitDetails } from './CommitDetails';
import { CommitLegend } from './CommitLegend';
import { CommitMarker } from './CommitMarker';
import { CommitTable } from './CommitTable';

interface ICommitTimelineProps {
  commits: readonly ICommit[];
  scale?: TTimelineScale;
  withTable?: boolean;
}

const HEADER_HEIGHT = 'h-16';
const AXIS_HEIGHT = 'h-8';
const SIDE_PADDING = 16;

const hourLabel = (dayKey: string, hour: number) =>
  getMoscowParts(`${dayKey}T${String(hour).padStart(2, '0')}:00:00+03:00`)
    ?.time ?? '';

export const CommitTimeline = ({
  commits,
  scale = 'full',
  withTable = false
}: ICommitTimelineProps) => {
  const { t } = useIntl();
  const {
    layout,
    summary,
    kindCounts,
    shown,
    tabIndexAt,
    buttons,
    describe,
    onKeyDown,
    onHover,
    onFocusMarker,
    onBlurMarker
  } = useCommitTimeline(commits, scale);

  const { hourWidth, markerSize, markerGap } = TIMELINE_SCALES[scale];
  const descriptionId = useId();

  if (layout.markers.length === 0) {
    return (
      <Typography variant='body'>
        <IntlText path='timeline.empty' />
      </Typography>
    );
  }

  const from = formatMoscowDateTime(summary.firstTime ?? '') ?? '';
  const to = formatMoscowDateTime(summary.lastTime ?? '') ?? '';

  return (
    <div
      data-timeline={scale}
      className='grid min-w-0 gap-4'
    >
      <Typography
        id={descriptionId}
        variant='body'
      >
        <IntlText
          path='timeline.summary'
          values={{
            from,
            to,
            total: summary.total,
            days: summary.activeDays
          }}
        />
      </Typography>

      <div className='grid min-w-0 rounded-sm border border-border bg-raised'>
        <div className='p-4'>
          <CommitLegend items={kindCounts} />
        </div>

        <div
          data-timeline-scroll
          role='group'
          aria-label={t('timeline.scrollLabel')}
          aria-describedby={descriptionId}
          className='max-w-full min-w-0 overflow-x-auto border-t border-border'
        >
          <div
            className='relative'
            style={{ width: layout.width + SIDE_PADDING * 2 }}
          >
            <div
              className={cn('relative', HEADER_HEIGHT)}
              style={{ marginLeft: SIDE_PADDING }}
            >
              {layout.days.map((day) => {
                const date = getMoscowParts(day.time)?.date ?? '';

                return (
                  <div
                    key={day.key}
                    data-timeline-day={day.key}
                    data-timeline-count={day.count}
                    className='absolute top-0 h-full border-l border-border-strong'
                    style={{ left: day.x, width: day.width }}
                  >
                    <div
                      className='sticky left-0 grid gap-0 px-2 py-1'
                      style={{ width: 'max-content', maxWidth: day.width }}
                    >
                      <Typography
                        as='span'
                        variant='caption'
                        className='tabular-nums'
                      >
                        {date}
                      </Typography>

                      <Typography
                        as='span'
                        variant='label'
                        className='tabular-nums'
                      >
                        <IntlText
                          path='timeline.dayCount'
                          values={{ count: day.count }}
                        />
                      </Typography>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              aria-hidden='true'
              className={cn(
                'relative border-y border-border-strong',
                AXIS_HEIGHT
              )}
              style={{ marginLeft: SIDE_PADDING, width: layout.width }}
            >
              {layout.days.flatMap((day) =>
                Array.from({ length: HOURS_IN_DAY }, (_, hour) => {
                  const isLabeled = AXIS_LABEL_HOURS.some(
                    (value) => value === hour
                  );

                  return (
                    <span
                      key={`${day.key}-${hour}`}
                      className={cn(
                        'absolute top-0 border-l border-border-strong',
                        isLabeled ? 'h-full' : 'h-2'
                      )}
                      style={{ left: day.x + hour * hourWidth }}
                    >
                      {isLabeled ? (
                        <span className='absolute top-2 left-1 text-caption text-muted tabular-nums'>
                          {hourLabel(day.key, hour)}
                        </span>
                      ) : null}
                    </span>
                  );
                })
              )}
            </div>

            <ul
              aria-label={t('timeline.markersLabel')}
              className='relative m-0 list-none p-0'
              style={{
                marginLeft: SIDE_PADDING,
                width: layout.width,
                height: layout.height + markerGap * 2,
                paddingTop: markerGap
              }}
            >
              {layout.markers.map((marker, index) => {
                const text = describe(marker.commit);

                return (
                  <li
                    key={marker.commit.hash}
                    className='absolute m-0'
                    style={{
                      left: marker.x,
                      top: markerGap + marker.row * (markerSize + markerGap),
                      width: markerSize,
                      height: markerSize
                    }}
                  >
                    <button
                      ref={(element) => {
                        buttons.current[index] = element;
                      }}
                      type='button'
                      data-commit={marker.commit.hash}
                      data-kind={marker.kind}
                      aria-label={text.label}
                      tabIndex={index === tabIndexAt ? 0 : -1}
                      className={cn(
                        'relative block size-full cursor-pointer after:absolute after:content-[""]',
                        scale === 'full'
                          ? 'after:-inset-1'
                          : 'after:-inset-1.5',
                        'rounded-sm p-0 motion-safe:transition-transform motion-safe:duration-(--duration-fast) motion-safe:ease-base motion-safe:hover:scale-125'
                      )}
                      onMouseEnter={() => onHover(marker.commit.hash)}
                      onMouseLeave={() => onHover(null)}
                      onFocus={() => onFocusMarker(marker.commit.hash, index)}
                      onBlur={onBlurMarker}
                      onKeyDown={(event) => onKeyDown(event, index)}
                    >
                      <CommitMarker kind={marker.kind} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <CommitDetails
          kind={shown?.kind ?? null}
          text={shown ? describe(shown.commit) : null}
        />
      </div>

      {withTable ? (
        <Accordion>
          <AccordionItem
            summary={
              <Typography
                as='span'
                variant='label'
              >
                <IntlText path='timeline.table.show' />
              </Typography>
            }
          >
            <div className='border-t border-border p-4'>
              <CommitTable commits={commits} />
            </div>
          </AccordionItem>
        </Accordion>
      ) : null}
    </div>
  );
};
