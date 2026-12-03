const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const twoDigits = (value: number): string => String(value).padStart(2, '0');
const dayFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });

/** Midnight of a calendar day written as a date field gives it (2026-12-24), in the browser's time zone; null if invalid. */
export function startOfDay(dateText: string): Date | null {
  const match = datePattern.exec(dateText);
  if (!match) {
    return null;
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** The instant a rule starts on that day: its first minute. */
export function startsAtOf(dateText: string): string | null {
  return startOfDay(dateText)?.toISOString() ?? null;
}

/** The instant a rule stops after that day: midnight of the next day, so the whole last day is included. */
export function endsAtOf(dateText: string): string | null {
  const day = startOfDay(dateText);
  if (!day) {
    return null;
  }
  day.setDate(day.getDate() + 1);
  return day.toISOString();
}

const dateFieldValue = (date: Date): string =>
  `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;

/** The day a rule starts, as a date field shows it. */
export function startDateText(startsAt: string | null): string {
  return startsAt ? dateFieldValue(new Date(startsAt)) : '';
}

const lastDayOf = (endsAt: string): Date => new Date(new Date(endsAt).getTime() - 1);

/** The last day a rule applies, as a date field shows it. */
export function endDateText(endsAt: string | null): string {
  return endsAt ? dateFieldValue(lastDayOf(endsAt)) : '';
}

/** When a rule applies, in words: "Siempre", "Desde 1 dic 2026", "Hasta 31 dic 2026" or "Del ... al ...". */
export function describePeriod(startsAt: string | null, endsAt: string | null): string {
  const from = startsAt ? dayFormat.format(new Date(startsAt)) : null;
  const until = endsAt ? dayFormat.format(lastDayOf(endsAt)) : null;
  if (from && until) {
    return `Del ${from} al ${until}`;
  }
  if (from) {
    return `Desde ${from}`;
  }
  return until ? `Hasta ${until}` : 'Siempre';
}
