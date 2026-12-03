import { SyncStage, SyncStatus, SyncTrigger } from '../../../../core/api/api-models';
import { BadgeTone } from '../../../../shared/ui/badge/badge.component';

/** Names of the steps of a sync. */
export const syncStageLabels: Readonly<Record<NonNullable<SyncStage>, string>> = {
  ReadingSitemap: 'Leyendo la lista de productos',
  DownloadingProducts: 'Descargando productos',
  ApplyingChanges: 'Guardando cambios',
};

/** Names and colors of the outcomes of a sync. */
export const syncStatusLabels: Readonly<
  Record<SyncStatus, { readonly label: string; readonly tone: BadgeTone }>
> = {
  Running: { label: 'En curso', tone: 'warning' },
  Succeeded: { label: 'Terminó bien', tone: 'success' },
  Failed: { label: 'Falló', tone: 'danger' },
};

/** Names of what started a sync. */
export const syncTriggerLabels: Readonly<Record<SyncTrigger, string>> = {
  Scheduled: 'Programado',
  Manual: 'A mano',
};

const secondsPerMinute = 60;
const dateTimeFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** Time left in words: "menos de un minuto" or "unos 4 min". */
export function describeRemainingTime(seconds: number): string {
  if (seconds < secondsPerMinute) {
    return 'menos de un minuto';
  }
  return `unos ${Math.round(seconds / secondsPerMinute)} min`;
}

/** A moment of the history in local time. */
export function formatSyncDate(isoDate: string): string {
  return dateTimeFormat.format(new Date(isoDate));
}
