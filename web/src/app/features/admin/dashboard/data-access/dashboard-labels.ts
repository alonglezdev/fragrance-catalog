import { SyncRun } from '../../../../core/api/api-models';
import {
  syncRunOutcome,
  syncRunOutcomeLabels,
} from '../../../../core/sync-outcome/sync-run-outcome';

const dateTimeFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** The last update in words: how it ended and when it started, in local time. */
export function latestSyncLabel(run: SyncRun): string {
  return `${syncRunOutcomeLabels[syncRunOutcome(run)]} · ${dateTimeFormat.format(new Date(run.startedAt))}`;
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
