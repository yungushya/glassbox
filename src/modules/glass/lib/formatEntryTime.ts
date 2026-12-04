import { getMoscowParts, toDate } from '@/lib/formatDateTime';

export interface IEntryTime {
  date: string;
  startTime: string;
  endTime: string;
  endDate: string | null;
  minutes: number;
}

const MS_IN_MINUTE = 60000;

export function getEntryTime(
  startedAt: string,
  endedAt: string
): IEntryTime | null {
  const start = getMoscowParts(startedAt);
  const end = getMoscowParts(endedAt);
  const startMs = toDate(startedAt)?.getTime() ?? Number.NaN;
  const endMs = toDate(endedAt)?.getTime() ?? Number.NaN;

  if (!start || !end || Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return null;
  }

  return {
    date: start.date,
    startTime: start.time,
    endTime: end.time,
    endDate: end.date === start.date ? null : end.date,
    minutes: Math.round((endMs - startMs) / MS_IN_MINUTE)
  };
}
