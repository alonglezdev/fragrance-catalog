import { randomUUID } from 'node:crypto';
import { runSql } from './database';

/** A failed sync seeded in the local database, with the perfume one of its errors belongs to. */
export interface SeededFailedSync {
  readonly runId: string;
  readonly perfumeName: string;
  readonly perfumeBrand: string;
}

const processedCount = 275;
const totalCount = 973;

const firstCatalogPerfume = (): { sourceUrl: string; name: string; brand: string } => {
  const row = runSql(
    `SELECT p.source_url || '|' || p.name || '|' || b.name FROM products p JOIN brands b ON b.id = p.brand_id WHERE NOT p.is_discontinued ORDER BY p.name LIMIT 1;`,
  );
  const [sourceUrl, name, brand] = row.split('|');
  if (!sourceUrl || !name || !brand) {
    throw new Error('La base local no tiene perfumes: corre un sync antes de las pruebas.');
  }
  return { sourceUrl, name, brand };
};

/**
 * Seeds a sync that was interrupted after reviewing 275 of 973 perfumes, with one page of a catalog perfume that did not
 * answer. It starts now, so it is the latest sync of the history; remove it with {@link removeSeededSync}.
 */
export function seedInterruptedSync(): SeededFailedSync {
  const perfume = firstCatalogPerfume();
  const runId = randomUUID();
  const sourceUrl = perfume.sourceUrl.replaceAll("'", "''");
  runSql(`
    INSERT INTO sync_runs (id, started_at, finished_at, trigger, status, created_count, price_changed_count,
      discontinued_count, reactivated_count, error_count, download_started_at, last_progress_at,
      processed_product_count, stage, total_product_count, failure_reason)
    VALUES ('${runId}', now() - interval '20 minutes', now() - interval '5 minutes', 'Manual', 'Failed', 0, 0, 0, 0, 2,
      now() - interval '19 minutes', now() - interval '6 minutes', ${processedCount}, 'DownloadingProducts', ${totalCount},
      'Interrupted');
    INSERT INTO sync_run_errors (id, sync_run_id, url, message, kind) VALUES
      ('${randomUUID()}', '${runId}', '${sourceUrl}', 'Could not download the page: 503 (Service Unavailable).', 'ProductPageUnavailable'),
      ('${randomUUID()}', '${runId}', 'sync', 'The sync was interrupted before it finished.', 'Interrupted');
  `);
  return { runId, perfumeName: perfume.name, perfumeBrand: perfume.brand };
}

/** Deletes a seeded sync and its errors, leaving the history as it was. */
export function removeSeededSync(runId: string): void {
  runSql(`DELETE FROM sync_runs WHERE id = '${runId}';`);
}
