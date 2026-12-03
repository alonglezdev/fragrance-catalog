import { SyncStatus } from '../../../../core/api/api-models';

const dateTimeFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const syncOutcomeLabels: Readonly<Record<SyncStatus, string>> = {
  Running: 'En curso',
  Succeeded: 'Terminó bien',
  Failed: 'Falló',
};

/** The last sync in words: its outcome and when it started, in local time. */
export function latestSyncLabel(status: SyncStatus, startedAt: string): string {
  return `${syncOutcomeLabels[status]} · ${dateTimeFormat.format(new Date(startedAt))}`;
}

/** The sync waiting in the queue, or the progress of the one running. */
export function currentSyncLabel(isQueued: boolean, percent: number): string {
  return isQueued ? 'Hay una actualización en cola.' : `Actualizando: ${percent} %`;
}

/** How many perfumes need attention, in words. */
export function alertSummaryLabel(count: number): string {
  if (count === 0) {
    return 'No hay alertas.';
  }
  return count === 1 ? '1 perfume necesita atención.' : `${count} perfumes necesitan atención.`;
}
