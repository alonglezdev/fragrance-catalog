import { SyncRun, SyncStage, SyncTrigger } from '../../../../core/api/api-models';
import { syncFailureHeadline } from '../../../../core/errors/sync-error-messages';
import {
  syncRunOutcome,
  SyncRunOutcome,
  syncRunOutcomeLabels,
} from '../../../../core/sync-outcome/sync-run-outcome';
import { countText } from '../../../../shared/util/count-text';
import { BadgeTone } from '../../../../shared/ui/badge/badge.component';

/** Names of the steps of a sync. */
export const syncStageLabels: Readonly<Record<NonNullable<SyncStage>, string>> = {
  ReadingSitemap: 'Leyendo la lista de productos',
  DownloadingProducts: 'Descargando productos',
  ApplyingChanges: 'Guardando cambios',
};

const outcomeTones: Readonly<Record<SyncRunOutcome, BadgeTone>> = {
  Running: 'warning',
  Finished: 'success',
  FinishedWithErrors: 'warning',
  Interrupted: 'danger',
  Cancelled: 'neutral',
  Failed: 'danger',
};

/**
 * Name and color of how an update ended. A cancelled one is gray because someone stopped it on purpose; an interrupted
 * or failed one is danger, and one that finished with some perfumes failing is a warning.
 */
export function syncRunStatus(run: SyncRun): { readonly label: string; readonly tone: BadgeTone } {
  const outcome = syncRunOutcome(run);
  return { label: syncRunOutcomeLabels[outcome], tone: outcomeTones[outcome] };
}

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

/** What a sync of the history did, in one line: its changes when it finished, or why it stopped when it failed. */
export function syncRunSummary(run: SyncRun): string {
  if (run.status === 'Running') {
    return 'Sigue en curso';
  }
  if (run.status === 'Failed') {
    return syncFailureHeadline(run);
  }
  const changes = [
    countText(run.createdCount, 'nuevo', 'nuevos'),
    countText(run.priceChangedCount, 'con otro costo', 'con otro costo'),
    countText(run.discontinuedCount, 'descontinuado', 'descontinuados'),
  ];
  const errors = run.errorCount > 0 ? [countText(run.errorCount, 'error', 'errores')] : [];
  return [...changes, ...errors].join(' · ');
}

/** Texts of the perfume errors of one sync. */
export const syncRunErrorLabels = {
  heading: (count: number) => `Errores (${count})`,
  newPerfume: 'Perfume que todavía no está en el catálogo:',
  openPerfume: (name: string) => `Ver ${name} en productos`,
} as const;
