const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const twoDigits = (value: number): string => String(value).padStart(2, '0');
const dayAndMonth = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long' });
const dayMonthAndYear = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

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

/** The last day a rule applies: the instant it stops is the midnight after it. */
export function lastDayOf(endsAt: string): Date {
  return new Date(new Date(endsAt).getTime() - 1);
}

/** The last day a rule applies, as a date field shows it. */
export function endDateText(endsAt: string | null): string {
  return endsAt ? dateFieldValue(lastDayOf(endsAt)) : '';
}

/** A day in words, "31 de diciembre", with the year only when it is not the current one. */
export function dayText(day: Date, now: Date): string {
  return day.getFullYear() === now.getFullYear()
    ? dayAndMonth.format(day)
    : dayMonthAndYear.format(day);
}
