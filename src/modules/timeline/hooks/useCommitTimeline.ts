import { type KeyboardEvent, useRef, useState } from 'react';

import { useIntl } from '@/contexts/intl';

import { formatMoscowDateTime } from '@/lib/formatDateTime';

import type { TTimelineScale } from '../constants/timeline';
import {
  LEGEND_KINDS,
  TIMELINE_SCALES,
  TYPE_LABELS
} from '../constants/timeline';
import { layoutTimeline } from '../lib/layoutTimeline';
import { summarizeCommits } from '../lib/summarizeCommits';
import type {
  ICommit,
  ITimelineMarker,
  TCommitKind
} from '../types/timeline.types';

export interface ICommitText {
  time: string;
  type: string;
  scope: string | null;
  subject: string | null;
  label: string;
}

export const useCommitTimeline = (
  commits: readonly ICommit[],
  scale: TTimelineScale
) => {
  const { t } = useIntl();
  const layout = layoutTimeline(commits, TIMELINE_SCALES[scale]);
  const summary = summarizeCommits(commits);

  const [hoveredHash, setHoveredHash] = useState<string | null>(null);
  const [focusedHash, setFocusedHash] = useState<string | null>(null);
  const [tabIndexAt, setTabIndexAt] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const describe = (commit: ICommit): ICommitText => {
    const time = formatMoscowDateTime(commit.time) ?? '';
    const type = t(TYPE_LABELS[commit.type]);
    const scope = commit.scope ?? null;
    const subject = commit.subject ?? null;

    const parts = [
      t('timeline.marker', { time, type }),
      scope ? t('timeline.markerScope', { scope }) : null,
      subject ? t('timeline.markerSubject', { subject }) : null
    ];

    return {
      time,
      type,
      scope,
      subject,
      label: parts.filter(Boolean).join(', ')
    };
  };

  const kindCounts = LEGEND_KINDS.map((kind: TCommitKind) => ({
    kind,
    count: layout.markers.filter((marker) => marker.kind === kind).length
  }));

  const shownHash = hoveredHash ?? focusedHash;
  const shown: ITimelineMarker | null =
    layout.markers.find((marker) => marker.commit.hash === shownHash) ?? null;

  const focusAt = (index: number) => {
    const last = layout.markers.length - 1;
    const next = Math.min(Math.max(index, 0), last);

    setTabIndexAt(next);
    buttons.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const steps: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: layout.markers.length - 1
    };
    const target = steps[event.key];

    if (target === undefined) return;

    event.preventDefault();
    focusAt(target);
  };

  return {
    layout,
    summary,
    kindCounts,
    shown,
    tabIndexAt,
    buttons,
    describe,
    onKeyDown,
    onHover: setHoveredHash,
    onFocusMarker: (hash: string, index: number) => {
      setFocusedHash(hash);
      setTabIndexAt(index);
    },
    onBlurMarker: () => setFocusedHash(null)
  };
};
