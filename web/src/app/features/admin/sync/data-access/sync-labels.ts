import { SyncRun, SyncStage, SyncTrigger } from '../../../../core/api/api-models';
import { explainSyncFailure, syncFailureLines } from '../../../../core/errors/sync-error-messages';
import {
  syncRunOutcome,
  SyncRunOutcome,
  syncRunOutcomeLabels,
} from '../../../../core/sync-outcome/sync-run-outcome';
import { ToastTone } from '../../../../shared/ui/toast/toast';
import { formatCount } from '../../../../shared/util/count-text';
import { momentText } from '../../../../shared/util/panel-dates';

/** Names of the steps of a sync. */
export const syncStageLabels: Readonly<Record<NonNullable<SyncStage>, string>> = {
  ReadingSitemap: 'Leyendo la lista de productos',
  DownloadingProducts: 'Descargando productos',
  ApplyingChanges: 'Guardando cambios',
};

/** Names of what started a sync. */
export const syncTriggerLabels: Readonly<Record<SyncTrigger, string>> = {
  Scheduled: 'Programado',
  Manual: 'A mano',
};

const secondsPerMinute = 60;

/** Time left in words: "menos de un minuto" or "unos 4 min". */
export function describeRemainingTime(seconds: number): string {
  if (seconds < secondsPerMinute) {
    return 'menos de un minuto';
  }
  return `unos ${Math.round(seconds / secondsPerMinute)} min`;
}

/** A moment of the history, as every date of the panel: "7 dic, 1:51 a.m.". */
export function formatSyncDate(isoDate: string): string {
  return momentText(new Date(isoDate));
}

/** Texts of the toasts that follow a sync started from the panel. */
export const syncToastLabels = {
  queued: 'La actualización está en cola.',
  ended: 'La actualización ya no está en curso. Mira cómo quedó en el historial.',
  showDetail: 'Ver detalle',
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

/** One thing a sync changed, with how many perfumes: 12 "con otro costo". */
export interface SyncRunCount {
  /** How many perfumes. */
  readonly count: number;
  /** What happened to them. */
  readonly label: string;
}

/** What a sync of the history changed, leaving out every count that is zero. */
export function syncRunCounts(run: SyncRun): SyncRunCount[] {
  const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);
  return [
    { count: run.createdCount, label: plural(run.createdCount, 'nuevo', 'nuevos') },
    { count: run.priceChangedCount, label: 'con otro costo' },
    {
      count: run.discontinuedCount,
      label: plural(run.discontinuedCount, 'descontinuado', 'descontinuados'),
    },
    { count: run.errorCount, label: plural(run.errorCount, 'error', 'errores') },
  ].filter(({ count }) => count > 0);
}

/** What the history says of a sync with nothing to count: that it goes on, why it stopped, or that nothing changed. */
export function syncRunNotes(run: SyncRun): readonly string[] {
  if (run.status === 'Running') {
    return ['Sigue en curso'];
  }
  if (run.status === 'Failed') {
    return syncFailureLines(run);
  }
  return syncRunCounts(run).length === 0 ? ['Sin cambios'] : [];
}

/** Texts of the perfume errors of one sync. */
export const syncRunErrorLabels = {
  heading: 'Errores',
  newPerfume: 'Perfume que todavía no está en el catálogo:',
  openPerfume: 'Ver en productos:',
} as const;

const endedTones: Readonly<Record<SyncRunOutcome, ToastTone>> = {
  Running: 'info',
  Finished: 'success',
  FinishedWithErrors: 'info',
  Interrupted: 'error',
  Cancelled: 'info',
  Failed: 'error',
};

/** What the panel announces when the sync it was following ends. */
export interface SyncEndedNotice {
  /** How it ended and what it did, in the words of its detail. */
  readonly message: string;
  /** Meaning of the notice. */
  readonly tone: ToastTone;
}

/**
 * Announces how a sync ended with the names and the explanation of its detail, so one that failed, was interrupted or
 * was cancelled never reads as finished: "Actualización interrumpida. Revisó 275 de 973 perfumes. No cambió…".
 */
export function syncEndedNotice(run: SyncRun): SyncEndedNotice {
  const outcome = syncRunOutcome(run);
  const changes = syncRunCounts(run).map(({ count, label }) => `${formatCount(count)} ${label}`);
  const explanation =
    run.status === 'Failed'
      ? explainSyncFailure(run).summary
      : `${changes.join(', ') || 'Sin cambios'}.`;
  return {
    message: `Actualización ${syncRunOutcomeLabels[outcome].toLowerCase()}. ${explanation}`,
    tone: endedTones[outcome],
  };
}
