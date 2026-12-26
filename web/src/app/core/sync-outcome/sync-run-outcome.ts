import { BadgeTone } from '../../shared/ui/badge/badge.component';
import { SyncRun } from '../api/api-models';

/** How an update ended, as the panel tells it apart: a failure on purpose reads differently from a broken one. */
export type SyncRunOutcome =
  'Running' | 'Finished' | 'FinishedWithErrors' | 'Interrupted' | 'Cancelled' | 'Failed';

/** Short name of each outcome, in feminine because each one is an "actualización". */
export const syncRunOutcomeLabels: Readonly<Record<SyncRunOutcome, string>> = {
  Running: 'En curso',
  Finished: 'Finalizada',
  FinishedWithErrors: 'Finalizada con errores',
  Interrupted: 'Interrumpida',
  Cancelled: 'Cancelada',
  Failed: 'Fallida',
};

/**
 * The outcome of an update: still running; finished, with or without perfumes that failed; or stopped, by an
 * interruption, on purpose, or by any other failure.
 */
export function syncRunOutcome(
  run: Pick<SyncRun, 'status' | 'failureReason' | 'errorCount'>,
): SyncRunOutcome {
  switch (run.status) {
    case 'Running':
      return 'Running';
    case 'Succeeded':
      return run.errorCount > 0 ? 'FinishedWithErrors' : 'Finished';
    default:
      return failedOutcome(run.failureReason);
  }
}

function failedOutcome(reason: SyncRun['failureReason']): SyncRunOutcome {
  if (reason === 'Interrupted') {
    return 'Interrupted';
  }
  return reason === 'Cancelled' ? 'Cancelled' : 'Failed';
}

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
export function syncRunStatus(run: Pick<SyncRun, 'status' | 'failureReason' | 'errorCount'>): {
  readonly label: string;
  readonly tone: BadgeTone;
} {
  const outcome = syncRunOutcome(run);
  return { label: syncRunOutcomeLabels[outcome], tone: outcomeTones[outcome] };
}
