import { syncRun } from '../../../../../testing/sync';
import { syncRunSummary, syncRunZeroCountsText } from './sync-labels';

describe('syncRunSummary', () => {
  it('agrees each count with its noun', () => {
    const run = syncRun({
      createdCount: 1,
      priceChangedCount: 2,
      discontinuedCount: 1,
      errorCount: 1,
    });

    expect(syncRunSummary(run)).toBe('1 nuevo · 2 con otro costo · 1 descontinuado · 1 error');
  });

  it('leaves the errors out of a sync that had none', () => {
    expect(syncRunSummary(syncRun({ createdCount: 3 }))).toBe(
      '3 nuevos · 0 con otro costo · 0 descontinuados',
    );
  });

  it('says why a failed sync stopped instead of listing zero changes', () => {
    const run = syncRun({
      status: 'Failed',
      failureReason: 'Interrupted',
      processedProductCount: 275,
      errorCount: 1,
    });

    expect(syncRunSummary(run)).toBe('Se interrumpió · revisó 275 de 973 perfumes');
  });
});

describe('syncRunZeroCountsText', () => {
  it('says the counts that stayed at zero in one line, with ni before the last one', () => {
    expect(syncRunZeroCountsText(['errores'])).toBe('Sin errores.');
    expect(syncRunZeroCountsText(['nuevos', 'errores'])).toBe('Sin nuevos ni errores.');
    expect(syncRunZeroCountsText(['nuevos', 'cambios de costo', 'errores'])).toBe(
      'Sin nuevos, cambios de costo ni errores.',
    );
    expect(syncRunZeroCountsText([])).toBeNull();
  });
});
