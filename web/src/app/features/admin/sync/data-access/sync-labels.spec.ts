import { syncRun } from '../../../../../testing/sync';
import { describeRemainingTime, syncRunCounts, syncRunNotes } from './sync-labels';

describe('sync labels', () => {
  it('counts what a finished sync changed, each count with its name', () => {
    const run = syncRun({
      createdCount: 1,
      priceChangedCount: 2,
      discontinuedCount: 1,
      errorCount: 1,
    });

    expect(syncRunCounts(run)).toEqual([
      { count: 1, label: 'nuevo' },
      { count: 2, label: 'con otro costo' },
      { count: 1, label: 'descontinuado' },
      { count: 1, label: 'error' },
    ]);
    expect(syncRunNotes(run)).toEqual([]);
  });

  it('leaves out the counts that are zero, and says so when nothing changed', () => {
    const quiet = {
      createdCount: 0,
      priceChangedCount: 0,
      discontinuedCount: 0,
      errorCount: 0,
    };

    expect(syncRunCounts(syncRun({ ...quiet, createdCount: 3 }))).toEqual([
      { count: 3, label: 'nuevos' },
    ]);
    expect(syncRunNotes(syncRun(quiet))).toEqual(['Sin cambios']);
  });

  it('says how far a failed sync got', () => {
    const run = syncRun({
      status: 'Failed',
      failureReason: 'Interrupted',
      processedProductCount: 275,
      totalProductCount: 973,
    });

    expect(syncRunNotes(run)).toEqual(['Revisó 275 de 973 perfumes']);
  });

  it('says the time left in words', () => {
    expect(describeRemainingTime(30)).toBe('menos de un minuto');
    expect(describeRemainingTime(240)).toBe('unos 4 min');
  });
});
