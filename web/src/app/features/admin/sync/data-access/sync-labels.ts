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

/** Texts of the toasts that follow a sync started from the panel. */
export const syncToastLabels = {
  queued: 'La actualización está en cola.',
  finished: 'La actualización terminó.',
} as const;

/** Heading of the page of one sync: its start date, or a generic name while it loads. */
export function syncRunTitle(startedAt: string | null): string {
  return startedAt ? `Actualización del ${formatSyncDate(startedAt)}` : 'Actualización';
}

/** Names of the facts listed on the page of one sync, and the texts of its missing values. */
export const syncRunFactLabels = {
  startedAt: 'Inicio',
  finishedAt: 'Fin',
  stillRunning: 'Sigue en curso',
  trigger: 'Origen',
  stage: 'Último paso',
  notStarted: 'Sin empezar',
  processed: 'Productos revisados',
  processedOf: (processed: number, total: number | null) => `${processed} de ${total ?? '—'}`,
  created: 'Nuevos',
  priceChanged: 'Con otro costo',
  discontinued: 'Descontinuados',
  reactivated: 'Volvieron',
  errors: 'Errores',
} as const;
