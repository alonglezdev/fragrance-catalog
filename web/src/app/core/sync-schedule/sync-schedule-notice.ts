import { SyncSchedule } from '../api/api-models';
import { countText } from '../../shared/util/count-text';
import { calendarDay, timeText, weekdayMomentText } from '../../shared/util/panel-dates';

/** What the panel says about the daily sync: a warning when it is off, or when it runs next. */
export interface SyncScheduleNotice {
  /** Whether the catalog stops updating by itself, which the panel shows as a warning. */
  readonly isOff: boolean;
  /** What the daily sync does: when it runs next, or that it is off. */
  readonly title: string;
  /** How old the last sync is, only when the daily one is off and there is one. */
  readonly detail: string | null;
}

/** Text of the link to the settings that switch the daily sync on. */
export const turnOnDailySyncLabel = 'Encenderla en Ajustes';

const millisecondsPerHour = 3_600_000;
const hoursPerDay = 24;

const addDays = (date: Date, days: number): Date =>
  new Date(date.getTime() + days * hoursPerDay * millisecondsPerHour);

const nextRunText = (nextRunAt: Date, now: Date): string => {
  if (calendarDay(nextRunAt) === calendarDay(now)) {
    return `Próxima actualización: hoy ${timeText(nextRunAt)}`;
  }
  if (calendarDay(nextRunAt) === calendarDay(addDays(now, 1))) {
    return `Próxima actualización: mañana ${timeText(nextRunAt)}`;
  }
  return `Próxima actualización: ${weekdayMomentText(nextRunAt, now)}`;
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
 * The daily sync in words. Off, it warns that the catalog no longer updates by itself and says how old the last sync
 * is, when there is one; on, it says when the next one runs, in Mexico City time like the setting.
 */
export function syncScheduleNotice(
  schedule: SyncSchedule,
  lastRunAt: string | null,
  now: Date,
): SyncScheduleNotice {
  if (schedule.isDailySyncOn && schedule.nextRunAt) {
    return {
      isOff: false,
      title: nextRunText(new Date(schedule.nextRunAt), now),
      detail: null,
    };
  }
  return {
    isOff: true,
    title: 'Actualización diaria apagada',
    detail: lastRunAt ? lastSyncAgoText(lastRunAt, now) : null,
  };
}
