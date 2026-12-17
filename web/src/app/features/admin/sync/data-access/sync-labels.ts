import { SyncRun, SyncStage, SyncStatus, SyncTrigger } from '../../../../core/api/api-models';
import { syncFailureHeadline } from '../../../../core/errors/sync-error-messages';
import { countText } from '../../../../shared/util/count-text';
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

/** How each count of a sync is named when it is zero, to say them all in one line. */
export const syncRunZeroCountNames = {
  created: 'nuevos',
  priceChanged: 'cambios de costo',
  discontinued: 'descontinuados',
  reactivated: 'perfumes que volvieron',
  errors: 'errores',
} as const;

/**
 * The counts of a sync that stayed at zero, in one line instead of one box each: "Sin nuevos, cambios de costo ni
 * errores". Null when none is zero.
 */
export function syncRunZeroCountsText(names: readonly string[]): string | null {
  if (names.length === 0) {
    return null;
  }
  const last = names[names.length - 1];
  const rest = names.slice(0, -1);
  return rest.length === 0 ? `Sin ${last}.` : `Sin ${rest.join(', ')} ni ${last}.`;
}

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
