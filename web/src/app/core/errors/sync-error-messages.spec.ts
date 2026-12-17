import { SyncErrorKind, SyncFailureReason } from '../api/api-models';
import { syncRun } from '../../../testing/sync';
import { explainSyncFailure, syncErrorMessages, syncFailureHeadline } from './sync-error-messages';

const errorKinds: readonly SyncErrorKind[] = [
  'Unknown',
  'SitemapUnreadable',
  'CatalogEmpty',
  'ProductPageUnavailable',
  'ProductPageUnreadable',
  'ProductRejected',
  'Interrupted',
  'Cancelled',
  'Unexpected',
];

const failureReasons: readonly SyncFailureReason[] = [
  'Unknown',
  'SitemapUnreadable',
  'CatalogEmpty',
  'TooManyFailedPages',
  'Interrupted',
  'Cancelled',
  'Unexpected',
];

const failedRun = (
  failureReason: SyncFailureReason | null,
  processed = 275,
  total: number | null = 973,
) =>
  syncRun({
    status: 'Failed',
    failureReason,
    processedProductCount: processed,
    totalProductCount: total,
    errorCount: 1,
  });

describe('sync error messages', () => {
  it('explains every kind of error in Spanish, without the technical message', () => {
    for (const kind of errorKinds) {
      expect(syncErrorMessages[kind]).toMatch(/[a-záéíóúñ]/);
      expect(syncErrorMessages[kind]).not.toMatch(/\bsync\b|The |could not/i);
    }
  });

  it('says how far an interrupted sync got, that nothing changed, and to try again', () => {
    expect(explainSyncFailure(failedRun('Interrupted'))).toEqual({
      summary: 'Se interrumpió: revisó 275 de 973 perfumes. No cambió ningún precio ni perfume.',
      nextStep: 'Vuelve a intentarlo con “Actualizar ahora”.',
    });
  });

  it('counts the failed perfumes when too many failed', () => {
    const run = { ...failedRun('TooManyFailedPages', 973, 973), errorCount: 210 };

    expect(explainSyncFailure(run).summary).toBe(
      'Se detuvo porque fallaron 210 de 973 perfumes, más de lo permitido. No cambió ningún precio ni perfume.',
    );
  });

  it('says the sync stopped before listing the perfumes when it never read the list', () => {
    expect(syncFailureHeadline(failedRun('Unexpected', 0, null))).toBe(
      'Error inesperado · antes de leer la lista de perfumes',
    );
  });

  it('treats a failure recorded before reasons existed as unknown', () => {
    expect(syncFailureHeadline(failedRun(null))).toBe('Falló · revisó 275 de 973 perfumes');
  });

  it('has a summary, a next step and a headline for every reason', () => {
    for (const reason of failureReasons) {
      const explanation = explainSyncFailure(failedRun(reason));
      expect(explanation.summary).toContain('No cambió ningún precio ni perfume.');
      expect(explanation.nextStep).toContain('Actualizar ahora');
      expect(syncFailureHeadline(failedRun(reason))).not.toBe('');
    }
  });
});
