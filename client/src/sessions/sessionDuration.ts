const minutesPerUnit = {
  minutes: 1,
  hours: 60,
  days: 24 * 60,
} as const;

export type DurationUnit = keyof typeof minutesPerUnit;

const maxDurationMinutes = 2_147_483_647;

export function getMaxDuration(unit: DurationUnit) {
  return Math.floor(maxDurationMinutes / minutesPerUnit[unit]);
}

export function parseDuration(value: string, unit: DurationUnit) {
  const amount = Number(value);
  if (!Number.isInteger(amount) || amount < 1 || amount > getMaxDuration(unit)) {
    return null;
  }

  return amount * minutesPerUnit[unit];
}

export function formatDuration(totalMinutes: number) {
  const days = Math.floor(totalMinutes / minutesPerUnit.days);
  const hours = Math.floor((totalMinutes % minutesPerUnit.days) / minutesPerUnit.hours);
  const minutes = totalMinutes % minutesPerUnit.hours;

  return [
    days ? `${days} ${days === 1 ? 'day' : 'days'}` : '',
    hours ? `${hours} h` : '',
    minutes ? `${minutes} min` : '',
  ].filter(Boolean).join(' ') || '0 min';
}
