import { randomUUID } from 'node:crypto';
import { runSql } from './database';

/** An exception seeded in the local database that sells one catalog perfume below its cost. */
export interface SeededLoss {
  readonly ruleId: string;
  readonly productId: string;
}

const lossPrice = 1;

/**
 * Seeds an exception that sells the first catalog perfume without its own exception at $1, so the summary lists it as a
 * loss and Alertas as low profit. Remove it with {@link removeSeededLoss}.
 */
export function seedLoss(): SeededLoss {
  const productId = runSql(
    `SELECT p.id FROM products p WHERE NOT p.is_discontinued AND NOT EXISTS (SELECT 1 FROM pricing_rules r WHERE r.product_id = p.id) ORDER BY p.name LIMIT 1;`,
  );
  if (!productId) {
    throw new Error('La base local no tiene perfumes: corre un sync antes de las pruebas.');
  }
  const ruleId = randomUUID();
  runSql(`
    INSERT INTO pricing_rules (id, scope, brand_id, product_id, action, value, starts_at, ends_at, is_active, created_at, show_as_offer)
    VALUES ('${ruleId}', 'Product', NULL, '${productId}', 'FixedPrice', ${lossPrice}, NULL, NULL, true, now(), false);
  `);
  return { ruleId, productId };
}

/** Deletes the seeded exception and any review of its perfume, leaving prices and alerts as they were. */
export function removeSeededLoss(seeded: SeededLoss): void {
  runSql(`
    DELETE FROM alert_reviews WHERE product_id = '${seeded.productId}';
    DELETE FROM pricing_rules WHERE id = '${seeded.ruleId}';
  `);
}

/** Identifiers of the alert reviews saved now, to delete the ones a test adds. */
export function alertReviewIds(): string[] {
  return runSql('SELECT id FROM alert_reviews;').split('\n').filter(Boolean);
}

/** Deletes the alert reviews saved after the given snapshot. */
export function removeAlertReviewsAddedSince(existingIds: readonly string[]): void {
  const kept = existingIds.map((id) => `'${id}'`).join(', ');
  runSql(
    kept ? `DELETE FROM alert_reviews WHERE id NOT IN (${kept});` : 'DELETE FROM alert_reviews;',
  );
}
