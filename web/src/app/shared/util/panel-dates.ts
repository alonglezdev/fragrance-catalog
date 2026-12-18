/** Time zone of the store: every date of the panel reads in Mexico City time, like the daily update setting. */
export const storeTimeZone = 'America/Mexico_City';

const partsFormat = new Intl.DateTimeFormat('es-MX', {
  timeZone: storeTimeZone,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});
const calendarDayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: storeTimeZone });

interface DateParts {
  readonly weekday: string;
  readonly day: string;
  readonly month: string;
  readonly year: string;
  readonly time: string;
}

const withoutDots = (text: string): string => text.replaceAll('.', '');

const partsOf = (instant: Date): DateParts => {
  const parts = new Map(partsFormat.formatToParts(instant).map((part) => [part.type, part.value]));
  const dayPeriod = (parts.get('dayPeriod') ?? '').replace(/\s/g, '');
  return {
    weekday: withoutDots(parts.get('weekday') ?? ''),
    day: parts.get('day') ?? '',
    month: withoutDots(parts.get('month') ?? ''),
    year: parts.get('year') ?? '',
    time: `${parts.get('hour') ?? ''}:${parts.get('minute') ?? ''} ${dayPeriod}`,
  };
};

const dayOf = (parts: DateParts, now: Date): string =>
  parts.year === partsOf(now).year
    ? `${parts.day} ${parts.month}`
    : `${parts.day} ${parts.month} ${parts.year}`;

/** A day of the panel: "7 dic" in the current year, "7 dic 2025" in another one. */
export function dayText(instant: Date, now: Date = new Date()): string {
  return dayOf(partsOf(instant), now);
}

/** A moment of the panel: "7 dic, 1:51 a.m." in the current year, "7 dic 2025, 1:51 a.m." in another one. */
export function momentText(instant: Date, now: Date = new Date()): string {
  const parts = partsOf(instant);
  return `${dayOf(parts, now)}, ${parts.time}`;
}

/** A moment with its day of the week, only for the next update: "sáb 19 dic, 4:00 a.m.". */
export function weekdayMomentText(instant: Date, now: Date = new Date()): string {
  const parts = partsOf(instant);
  return `${parts.weekday} ${dayOf(parts, now)}, ${parts.time}`;
}

/** The time of a moment: "4:00 a.m.". */
export function timeText(instant: Date): string {
  return partsOf(instant).time;
}

/** The calendar day of a moment in the store, such as "2026-12-19", to tell today and tomorrow apart. */
export function calendarDay(instant: Date): string {
  return calendarDayFormat.format(instant);
}
