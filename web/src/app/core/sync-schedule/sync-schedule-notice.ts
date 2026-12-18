import { SyncSchedule } from '../api/api-models';
import { countText } from '../../shared/util/count-text';

/** What the panel says about the daily sync: a warning when it is off, or when it runs next. */
export interface SyncScheduleNotice {
  /** Whether the catalog stops updating by itself, which the panel shows as a warning. */
  readonly isOff: boolean;
  /** The line to show. */
  readonly text: string;
}

/** Text of the link to the settings that switch the daily sync on. */
export const turnOnDailySyncLabel = 'Encenderla en Ajustes';

const storeTimeZone = 'America/Mexico_City';
const millisecondsPerHour = 3_600_000;
const hoursPerDay = 24;

const timeFormat = new Intl.DateTimeFormat('es-MX', {
  timeZone: storeTimeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const dayFormat = new Intl.DateTimeFormat('es-MX', {
  timeZone: storeTimeZone,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const dayKeyFormat = new Intl.DateTimeFormat('en-CA', { timeZone: storeTimeZone });

const addDays = (date: Date, days: number): Date =>
  new Date(date.getTime() + days * hoursPerDay * millisecondsPerHour);

const dayInStoreOf = (date: Date): string => dayKeyFormat.format(date);

const nextRunText = (nextRunAt: Date, now: Date): string => {
  const time = timeFormat.format(nextRunAt);
  if (dayInStoreOf(nextRunAt) === dayInStoreOf(now)) {
    return `Próxima actualización: hoy ${time}`;
  }
  if (dayInStoreOf(nextRunAt) === dayInStoreOf(addDays(now, 1))) {
    return `Próxima actualización: mañana ${time}`;
  }
  return `Próxima actualización: ${dayFormat.format(nextRunAt)}, ${time}`;
};

const sinceText = (lastRunAt: Date, now: Date): string => {
  const hours = Math.floor((now.getTime() - lastRunAt.getTime()) / millisecondsPerHour);
  if (hours < 1) {
    return 'hace menos de una hora';
  }
  if (hours < hoursPerDay) {
    return `hace ${countText(hours, 'hora', 'horas')}`;
  }
  return `hace ${countText(Math.floor(hours / hoursPerDay), 'día', 'días')}`;
};

/** How long ago the last update ran, as the summary says it: "Última hace 10 días". */
export function lastSyncAgoText(lastRunAt: string, now: Date): string {
  return `Última ${sinceText(new Date(lastRunAt), now)}`;
}

/**
 * The daily sync in one line. Off, it warns that the catalog no longer updates by itself and says how old the last sync
 * is, when there is one; on, it says when the next one runs, in Mexico City time like the setting.
 */
export function syncScheduleNotice(
  schedule: SyncSchedule,
  lastRunAt: string | null,
  now: Date,
): SyncScheduleNotice {
  if (schedule.isDailySyncOn && schedule.nextRunAt) {
    return { isOff: false, text: nextRunText(new Date(schedule.nextRunAt), now) };
  }
  const offText = 'Actualización diaria apagada';
  if (!lastRunAt) {
    return { isOff: true, text: offText };
  }
  return { isOff: true, text: `${offText} · Última ${sinceText(new Date(lastRunAt), now)}` };
}
