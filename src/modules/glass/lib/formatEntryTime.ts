export interface IEntryTime {
  date: string;
  startTime: string;
  endTime: string;
  endDate: string | null;
  minutes: number;
}

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;

const MS_IN_MINUTE = 60000;

const split = (value: string) => {
  const match = ISO_PATTERN.exec(value);

  if (!match) return null;

  return {
    date: `${match[3]}.${match[2]}.${match[1]}`,
    time: `${match[4]}:${match[5]}`
  };
};

export function getEntryTime(
  startedAt: string,
  endedAt: string
): IEntryTime | null {
  const start = split(startedAt);
  const end = split(endedAt);
  const startMs = Date.parse(startedAt);
  const endMs = Date.parse(endedAt);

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
