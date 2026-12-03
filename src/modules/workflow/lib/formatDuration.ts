const MINUTES_IN_HOUR = 60;

export interface IDuration {
  hours: number;
  minutes: number;
}

export function splitDuration(totalMinutes: number): IDuration {
  const safe = Math.max(0, Math.round(totalMinutes));

  return {
    hours: Math.floor(safe / MINUTES_IN_HOUR),
    minutes: safe % MINUTES_IN_HOUR
  };
}
